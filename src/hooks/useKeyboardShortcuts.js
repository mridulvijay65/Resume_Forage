import { useEffect } from 'react';
import { useUIStore } from '../store/useUIStore';
import { useResumeStore } from '../store/useResumeStore';
import toast from 'react-hot-toast';

/**
 * Global keyboard shortcuts hook.
 * Attach once in the App root.
 */
export function useKeyboardShortcuts(previewRef) {
  const { popUndo } = useUIStore();
  const { getActiveResume, getActiveData } = useResumeStore();

  useEffect(() => {
    const handleKeyDown = async (e) => {
      const isMac = navigator.platform.toUpperCase().includes('MAC');
      const mod = isMac ? e.metaKey : e.ctrlKey;

      if (!mod) return;

      switch (e.key.toLowerCase()) {
        case 's': {
          e.preventDefault();
          toast.success('Resume saved!', { icon: '💾' });
          break;
        }
        case 'p': {
          e.preventDefault();
          if (!previewRef?.current) {
            toast.error('Preview not ready for export');
            return;
          }
          const resume = getActiveResume();
          const name = resume
            ? `${resume.data.personalInfo.firstName} ${resume.data.personalInfo.lastName}`.trim() || 'Resume'
            : 'Resume';
          try {
            toast.loading('Generating PDF...', { id: 'pdf-export' });
            const { exportToPDF } = await import('../utils/pdfExport');
            await exportToPDF(previewRef, name);
            toast.success('PDF exported!', { id: 'pdf-export' });
          } catch (err) {
            toast.error('PDF export failed', { id: 'pdf-export' });
          }
          break;
        }
        case 'z': {
          if (!e.shiftKey) {
            e.preventDefault();
            const snapshot = popUndo();
            if (snapshot) {
              toast.success('Undid last change', { icon: '↩️' });
            } else {
              toast('Nothing to undo', { icon: 'ℹ️' });
            }
          }
          break;
        }
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewRef, popUndo, getActiveResume, getActiveData]);
}
