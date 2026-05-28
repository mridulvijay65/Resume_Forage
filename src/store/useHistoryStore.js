import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { format } from 'date-fns';

const MAX_VERSIONS = 5;

export const useHistoryStore = create(
  persist(
    (set, get) => ({
      // Map of resumeId → version array (max 5)
      versions: {},

      saveVersion: (resumeId, resumeData, label = null) => {
        const { versions } = get();
        const existing = versions[resumeId] || [];
        const now = new Date();
        const newVersion = {
          id: `v-${Date.now()}`,
          label: label || `Auto-save at ${format(now, 'h:mm a')}`,
          timestamp: now.toISOString(),
          data: JSON.parse(JSON.stringify(resumeData)), // deep clone
        };
        const updated = [newVersion, ...existing].slice(0, MAX_VERSIONS);
        set({ versions: { ...versions, [resumeId]: updated } });
      },

      getVersions: (resumeId) => {
        return get().versions[resumeId] || [];
      },

      clearVersions: (resumeId) => {
        const { versions } = get();
        const { [resumeId]: _, ...rest } = versions;
        set({ versions: rest });
      },
    }),
    {
      name: 'resume-forge-history',
    }
  )
);
