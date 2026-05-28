import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sun, Moon, FileText, Plus, Download, Share2,
  History, Zap, Menu, X, Keyboard, LogIn
} from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useResumeStore } from '../../store/useResumeStore';
import { useAuthStore } from '../../store/useAuthStore';
import Button from '../ui/Button';
import UserMenu from '../auth/UserMenu';
import toast from 'react-hot-toast';

export default function Navbar({ previewRef }) {
  const { darkMode, toggleDarkMode, toggleVersionHistory, toggleShareModal, toggleATS, sidebarOpen, toggleSidebar } = useUIStore();
  const { getActiveResume, getActiveData, setIsExporting } = useResumeStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const resume = getActiveResume();
  const name = resume
    ? `${resume.data?.personalInfo?.firstName || ''} ${resume.data?.personalInfo?.lastName || ''}`.trim() || 'Resume'
    : 'Resume';

  const handleExport = async () => {
    if (!previewRef?.current) {
      toast.error('Preview not available');
      return;
    }
    try {
      const { exportToPDF } = await import('../../utils/pdfExport');
      toast.loading('Generating PDF...', { id: 'export' });
      await exportToPDF(previewRef, name);
      toast.success(`${name}_Resume.pdf downloaded!`, { id: 'export' });
    } catch (err) {
      toast.error('Export failed. Try again.', { id: 'export' });
    }
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 h-14">
      <div className="h-full glass border-b border-surface-200/50 dark:border-surface-800/50 px-4 flex items-center justify-between gap-4">

        {/* Left — Logo + mobile menu */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleSidebar}
            className="lg:hidden p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
            aria-label="Toggle menu"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2 select-none">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #5c7cfa, #d946c0)' }}>
              <FileText className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-base gradient-text hidden sm:block">ResumeForge</span>
          </Link>
        </div>

        {/* Center — Resume name (desktop) */}
        {resume && (
          <div className="hidden md:flex items-center gap-2 text-sm text-surface-500 dark:text-surface-400">
            <span className="font-medium text-surface-700 dark:text-surface-300">{resume.name}</span>
            <span>·</span>
            <span className="text-xs">Auto-saved</span>
          </div>
        )}

        {/* Right — Actions */}
        <div className="flex items-center gap-1.5">
          {/* ATS Checker */}
          {resume && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<Zap className="w-3.5 h-3.5 text-yellow-500" />}
              onClick={toggleATS}
              className="hidden sm:flex"
            >
              ATS Score
            </Button>
          )}

          {/* Version History */}
          {resume && (
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleVersionHistory}
              title="Version History"
            >
              <History className="w-4 h-4" />
            </Button>
          )}

          {/* Share */}
          {resume && (
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleShareModal}
              title="Share Resume"
            >
              <Share2 className="w-4 h-4" />
            </Button>
          )}

          {/* Export PDF */}
          {resume && (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Download className="w-3.5 h-3.5" />}
              onClick={handleExport}
              className="hidden sm:flex"
            >
              Export PDF
            </Button>
          )}

          {/* Keyboard shortcuts hint */}
          <Button
            variant="ghost"
            size="icon"
            title="Keyboard shortcuts: Ctrl+S Save, Ctrl+P Export, Ctrl+Z Undo"
            className="hidden lg:flex"
          >
            <Keyboard className="w-4 h-4 text-surface-400" />
          </Button>

          {/* Dark mode toggle */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={toggleDarkMode}
            className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
            aria-label="Toggle dark mode"
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <motion.div
              animate={{ rotate: darkMode ? 180 : 0 }}
              transition={{ duration: 0.3, type: 'spring', stiffness: 300 }}
            >
              {darkMode
                ? <Sun  className="w-4 h-4 text-yellow-400" />
                : <Moon className="w-4 h-4 text-surface-500" />
              }
            </motion.div>
          </motion.button>

          {/* Auth — UserMenu or Login button */}
          {user ? (
            <UserMenu />
          ) : (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<LogIn className="w-3.5 h-3.5" />}
              onClick={() => navigate('/auth')}
              className="hidden sm:flex"
            >
              Sign In
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
