import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useUIStore = create(
  persist(
    (set, get) => ({
      // ── Dark Mode ────────────────────────────────────────────────
      darkMode: false,
      toggleDarkMode: () => {
        const next = !get().darkMode;
        set({ darkMode: next });
        if (next) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      },
      initDarkMode: () => {
        if (get().darkMode) {
          document.documentElement.classList.add('dark');
        }
      },

      // ── Active Section in Builder ─────────────────────────────────
      activeSection: 'personal',
      setActiveSection: (section) => set({ activeSection: section }),

      // ── Preview Mode ──────────────────────────────────────────────
      previewMode: false,
      togglePreviewMode: () => set(s => ({ previewMode: !s.previewMode })),

      // ── Sidebar ───────────────────────────────────────────────────
      sidebarOpen: false,
      toggleSidebar: () => set(s => ({ sidebarOpen: !s.sidebarOpen })),
      closeSidebar: () => set({ sidebarOpen: false }),

      // ── ATS Checker panel ─────────────────────────────────────────
      atsOpen: false,
      toggleATS: () => set(s => ({ atsOpen: !s.atsOpen })),
      closeATS: () => set({ atsOpen: false }),

      // ── Version History panel ─────────────────────────────────────
      versionHistoryOpen: false,
      toggleVersionHistory: () => set(s => ({ versionHistoryOpen: !s.versionHistoryOpen })),

      // ── Share Modal ───────────────────────────────────────────────
      shareModalOpen: false,
      toggleShareModal: () => set(s => ({ shareModalOpen: !s.shareModalOpen })),

      // ── Template Switcher ─────────────────────────────────────────
      templateSwitcherOpen: false,
      toggleTemplateSwitcher: () => set(s => ({ templateSwitcherOpen: !s.templateSwitcherOpen })),

      // ── Mobile bottom tab ─────────────────────────────────────────
      mobileTab: 'form',   // 'form' | 'preview' | 'ats' | 'settings'
      setMobileTab: (tab) => set({ mobileTab: tab }),

      // ── PDF Export State ──────────────────────────────────────────
      isExporting: false,
      setIsExporting: (v) => set({ isExporting: v }),

      // ── Undo Stack ────────────────────────────────────────────────
      undoStack: [],
      pushUndo: (snapshot) => set(s => ({
        undoStack: [...s.undoStack.slice(-19), snapshot],
      })),
      popUndo: () => {
        const { undoStack } = get();
        if (undoStack.length === 0) return null;
        const snapshot = undoStack[undoStack.length - 1];
        set({ undoStack: undoStack.slice(0, -1) });
        return snapshot;
      },
    }),
    {
      name: 'resume-forge-ui',
      partialize: (s) => ({ darkMode: s.darkMode }),
    }
  )
);
