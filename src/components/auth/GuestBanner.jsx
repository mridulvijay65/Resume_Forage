import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Cloud, X, Sparkles } from 'lucide-react';

export default function GuestBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -40 }}
        transition={{ duration: 0.3 }}
        className="flex items-center justify-between gap-4 px-4 py-2.5 text-sm"
        style={{
          background: 'linear-gradient(90deg, #1e3a5f 0%, #2d6a9f 100%)',
          color: 'white',
        }}
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <Cloud size={15} style={{ flexShrink: 0, opacity: 0.8 }} />
          <span className="truncate opacity-90">
            You're in guest mode — your data is saved locally.
          </span>
          <span className="hidden sm:inline opacity-70">Sign up free to sync across devices.</span>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <Link
            to="/auth"
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all hover:scale-105"
            style={{ background: 'rgba(255,255,255,0.15)', color: 'white', backdropFilter: 'blur(4px)' }}
          >
            <Sparkles size={12} />
            Sign Up Free
          </Link>
          <button
            onClick={() => setDismissed(true)}
            className="p-1 rounded-full transition-colors opacity-60 hover:opacity-100"
          >
            <X size={14} />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
