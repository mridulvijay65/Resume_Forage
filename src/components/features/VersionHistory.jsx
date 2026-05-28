import { motion, AnimatePresence } from 'framer-motion';
import { History, X, RotateCcw, Clock } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import Button from '../ui/Button';
import { useHistoryStore } from '../../store/useHistoryStore';
import { useResumeStore } from '../../store/useResumeStore';
import toast from 'react-hot-toast';

export default function VersionHistory({ isOpen, onClose }) {
  const { getActiveResume, activeResumeId, _updateActive } = useResumeStore();
  const { getVersions, saveVersion } = useHistoryStore();

  const resume = getActiveResume();
  const versions = activeResumeId ? getVersions(activeResumeId) : [];

  const handleRestore = (version) => {
    // Save current state before restoring
    if (resume) {
      saveVersion(activeResumeId, resume.data, 'Before restore');
    }
    // Restore the selected version
    _updateActive(() => ({ data: version.data }));
    toast.success(`Restored version from ${format(parseISO(version.timestamp), 'h:mm a')}`);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 40 }}
          className="fixed right-0 top-14 bottom-0 w-full sm:w-80 z-30 glass border-l border-surface-200 dark:border-surface-800 overflow-y-auto"
        >
          <div className="p-5 space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-purple-100 dark:bg-purple-900/30">
                  <History className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-surface-900 dark:text-surface-100">Version History</h2>
                  <p className="text-xs text-surface-400">Last {versions.length} auto-saves</p>
                </div>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-400 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Current */}
            <div className="card p-3 border-brand-200 dark:border-brand-800 bg-brand-50 dark:bg-brand-950/20">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse-soft" />
                <p className="text-xs font-medium text-surface-700 dark:text-surface-300">Current version</p>
                <span className="ml-auto text-xs text-surface-400">Live</span>
              </div>
            </div>

            {/* Versions */}
            {versions.length === 0 ? (
              <div className="text-center py-10 text-surface-400">
                <Clock className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">No auto-saves yet</p>
                <p className="text-xs mt-1">Resume auto-saves every 30 seconds</p>
              </div>
            ) : (
              <div className="space-y-2">
                {versions.map((v, i) => (
                  <motion.div
                    key={v.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="card p-3 hover:border-brand-200 dark:hover:border-brand-800 transition-colors group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-surface-700 dark:text-surface-300">{v.label}</p>
                        <p className="text-xs text-surface-400">
                          {format(parseISO(v.timestamp), 'MMM d, yyyy · h:mm a')}
                        </p>
                      </div>
                      <button
                        onClick={() => handleRestore(v)}
                        className="flex-shrink-0 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 bg-brand-50 dark:bg-brand-950/30 text-brand-600 dark:text-brand-400 hover:bg-brand-100 dark:hover:bg-brand-900/50 transition-all"
                        title="Restore this version"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            <p className="text-xs text-surface-400 text-center">
              Saves up to 5 recent versions per resume
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
