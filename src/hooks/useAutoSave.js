import { useEffect, useRef } from 'react';
import { useResumeStore } from '../store/useResumeStore';
import { useHistoryStore } from '../store/useHistoryStore';

const AUTO_SAVE_INTERVAL = 30_000; // 30 seconds

/**
 * Auto-save hook — saves a version snapshot every 30 seconds.
 * Attach in the builder page.
 */
export function useAutoSave() {
  const { getActiveResume, activeResumeId, syncToCloud } = useResumeStore();
  const { saveVersion } = useHistoryStore();
  const lastSaveRef = useRef(null);

  useEffect(() => {
    if (!activeResumeId) return;

    const interval = setInterval(() => {
      const resume = getActiveResume();
      if (!resume) return;

      const currentData = JSON.stringify(resume.data);
      if (currentData === lastSaveRef.current) return; // no changes

      saveVersion(activeResumeId, resume.data);
      syncToCloud(activeResumeId);
      lastSaveRef.current = currentData;
    }, AUTO_SAVE_INTERVAL);

    return () => clearInterval(interval);
  }, [activeResumeId, getActiveResume, saveVersion, syncToCloud]);
}
