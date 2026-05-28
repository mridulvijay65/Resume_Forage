import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, FileText, Copy, Trash2, ChevronRight,
  Star, Zap, Sparkles, Clock, TrendingUp, LogIn
} from 'lucide-react';
import { useResumeStore } from '../store/useResumeStore';
import { useUIStore } from '../store/useUIStore';
import { useAuthStore } from '../store/useAuthStore';
import { calculateStrength } from '../utils/strengthMeter';
import { format, parseISO } from 'date-fns';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import UserMenu from '../components/auth/UserMenu';
import toast from 'react-hot-toast';

const TEMPLATE_COLORS = {
  modern:    { bg: '#5c7cfa', label: 'Modern' },
  executive: { bg: '#1e293b', label: 'Executive' },
  minimal:   { bg: '#334155', label: 'Minimal' },
};

function ResumeCard({ resume, onOpen, onDuplicate, onDelete, onRename }) {
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState(resume.name);
  const { score, color } = calculateStrength(resume.data);
  const tmpl = TEMPLATE_COLORS[resume.config?.template] || TEMPLATE_COLORS.modern;
  const scoreColors = {
    red: 'text-red-500 bg-red-50 dark:bg-red-950/20',
    orange: 'text-orange-500 bg-orange-50 dark:bg-orange-950/20',
    yellow: 'text-yellow-500 bg-yellow-50 dark:bg-yellow-950/20',
    green: 'text-green-500 bg-green-50 dark:bg-green-950/20',
  };

  const handleRename = () => {
    if (newName.trim()) {
      onRename(resume.id, newName.trim());
      toast.success('Renamed!');
    }
    setRenaming(false);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="card hover-lift group relative overflow-hidden"
    >
      {/* Color bar */}
      <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, ${tmpl.bg}, ${resume.config?.colorTheme || tmpl.bg})` }} />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            {renaming ? (
              <div className="flex items-center gap-2">
                <input
                  autoFocus
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleRename(); if (e.key === 'Escape') setRenaming(false); }}
                  onBlur={handleRename}
                  className="input-field text-sm py-1 px-2"
                />
              </div>
            ) : (
              <button
                onDoubleClick={() => setRenaming(true)}
                className="text-left w-full"
                title="Double-click to rename"
              >
                <h3 className="font-semibold text-surface-900 dark:text-surface-100 truncate">{resume.name}</h3>
              </button>
            )}
            <p className="text-xs text-surface-400 mt-0.5">
              {tmpl.label} template
            </p>
          </div>

          {/* Strength badge */}
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${scoreColors[color]}`}>
            {score}%
          </span>
        </div>

        {/* Last updated */}
        <div className="flex items-center gap-1.5 text-xs text-surface-400 mb-4">
          <Clock className="w-3 h-3" />
          <span>Updated {format(parseISO(resume.updatedAt), 'MMM d, h:mm a')}</span>
        </div>

        {/* Strength bar */}
        <div className="h-1 bg-surface-100 dark:bg-surface-800 rounded-full overflow-hidden mb-4">
          <div
            className={`h-full rounded-full transition-all ${
              color === 'green' ? 'bg-green-500' : color === 'yellow' ? 'bg-yellow-500' : color === 'orange' ? 'bg-orange-500' : 'bg-red-500'
            }`}
            style={{ width: `${score}%` }}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
            onClick={() => onOpen(resume.id)}
            className="flex-1"
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDuplicate(resume.id)}
            title="Duplicate"
          >
            <Copy className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(resume.id)}
            title="Delete"
            className="hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

// ── Feature badges on the hero ─────────────────────────────────────
const FEATURES = [
  { icon: '⚡', text: 'Live Preview' },
  { icon: '🎯', text: 'ATS Checker' },
  { icon: '📄', text: 'PDF Export' },
  { icon: '🎨', text: '3 Templates' },
  { icon: '🔗', text: 'Share Link' },
  { icon: '⏱', text: 'Auto-Save' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { resumes, createResume, duplicateResume, deleteResume, renameResume, setActiveResume } = useResumeStore();
  const { darkMode, toggleDarkMode } = useUIStore();
  const { user } = useAuthStore();
  const [deleteId, setDeleteId] = useState(null);
  const [creating, setCreating] = useState(false);

  const handleCreate = async () => {
    setCreating(true);
    await new Promise(r => setTimeout(r, 300));
    if (resumes.length >= 5) {
      toast.error('Maximum 5 resumes. Delete one to create more.');
      setCreating(false);
      return;
    }
    const id = createResume('My Resume');
    if (id) {
      toast.success('New resume created!');
      navigate(`/builder/${id}`);
    }
    setCreating(false);
  };

  const handleOpen = (id) => {
    setActiveResume(id);
    navigate(`/builder/${id}`);
  };

  const handleDuplicate = (id) => {
    const newId = duplicateResume(id);
    if (newId) {
      toast.success('Resume duplicated!');
    } else {
      toast.error('Maximum 5 resumes reached');
    }
  };

  const handleDelete = (id) => {
    setDeleteId(id);
  };

  const confirmDelete = () => {
    if (deleteId) {
      deleteResume(deleteId);
      toast.success('Resume deleted');
      setDeleteId(null);
    }
  };

  return (
    <div className="min-h-screen bg-mesh">
      {/* Navbar (simple) */}
      <header className="fixed top-0 inset-x-0 z-40 h-14">
        <div className="h-full glass border-b border-surface-200/50 dark:border-surface-800/50 px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #5c7cfa, #d946c0)' }}>
              <FileText className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-base gradient-text">ResumeForge</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors text-surface-500"
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
            {user ? (
              <UserMenu />
            ) : (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<LogIn className="w-3.5 h-3.5" />}
                onClick={() => navigate('/auth')}
              >
                Sign In
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="pt-14">
        {/* Hero */}
        {resumes.length === 0 && (
          <section className="max-w-4xl mx-auto px-6 py-20 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* Floating icon */}
              <div className="relative w-20 h-20 mx-auto mb-6 animate-float">
                <div className="absolute inset-0 rounded-2xl" style={{ background: 'linear-gradient(135deg, #5c7cfa, #d946c0)' }} />
                <FileText className="w-10 h-10 text-white absolute inset-0 m-auto" />
              </div>

              <h1 className="text-5xl sm:text-6xl font-bold leading-tight mb-4">
                <span className="gradient-text">ResumeForge</span>
              </h1>
              <p className="text-xl text-surface-500 dark:text-surface-400 mb-3 font-light">
                Build a world-class resume in minutes.
              </p>
              <p className="text-sm text-surface-400 mb-8">
                Free forever · No login required · Exports pixel-perfect PDF
              </p>

              {/* Feature pills */}
              <div className="flex flex-wrap justify-center gap-2 mb-10">
                {FEATURES.map(f => (
                  <span key={f.text} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full glass border border-surface-200 dark:border-surface-700 text-sm text-surface-600 dark:text-surface-300">
                    <span>{f.icon}</span>
                    {f.text}
                  </span>
                ))}
              </div>

              <Button
                variant="primary"
                size="lg"
                leftIcon={<Plus className="w-5 h-5" />}
                onClick={handleCreate}
                loading={creating}
                className="text-base px-8"
              >
                Create Your Resume — It's Free
              </Button>
            </motion.div>
          </section>
        )}

        {/* Resume List */}
        {resumes.length > 0 && (
          <section className="max-w-5xl mx-auto px-6 py-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-100">My Resumes</h1>
                <p className="text-sm text-surface-400 mt-0.5">{resumes.length}/5 used · Double-click a name to rename</p>
              </div>
              <Button
                variant="primary"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={handleCreate}
                loading={creating}
                disabled={resumes.length >= 5}
              >
                New Resume
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence mode="popLayout">
                {resumes.map(resume => (
                  <ResumeCard
                    key={resume.id}
                    resume={resume}
                    onOpen={handleOpen}
                    onDuplicate={handleDuplicate}
                    onDelete={handleDelete}
                    onRename={renameResume}
                  />
                ))}

                {/* Add new card */}
                {resumes.length < 5 && (
                  <motion.button
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onClick={handleCreate}
                    className="card border-dashed border-2 border-surface-200 dark:border-surface-700 hover:border-brand-300 dark:hover:border-brand-700 flex flex-col items-center justify-center gap-3 py-10 text-surface-400 hover:text-brand-500 transition-all group"
                  >
                    <div className="w-12 h-12 rounded-2xl border-2 border-dashed border-current flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Plus className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-medium">New Resume</p>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </section>
        )}

        {/* Features section (only shown when resumes exist) */}
        {resumes.length > 0 && (
          <section className="max-w-5xl mx-auto px-6 pb-16">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { icon: <Zap className="w-4 h-4" />, title: 'ATS Score Checker', desc: 'Match your resume to any job posting in seconds' },
                { icon: <TrendingUp className="w-4 h-4" />, title: 'Strength Meter', desc: 'Live feedback on how to make your resume stronger' },
                { icon: <Sparkles className="w-4 h-4" />, title: '3 Premium Templates', desc: 'Modern, Executive, and Minimal — all customizable' },
              ].map(f => (
                <div key={f.title} className="card p-4 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-brand-500 bg-brand-50 dark:bg-brand-950/30 flex-shrink-0">{f.icon}</div>
                  <div>
                    <p className="text-sm font-semibold text-surface-800 dark:text-surface-200">{f.title}</p>
                    <p className="text-xs text-surface-400 mt-0.5">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Delete confirmation */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Resume" size="sm">
        <div className="p-6 space-y-4">
          <p className="text-sm text-surface-600 dark:text-surface-400">
            Are you sure you want to delete this resume? This action cannot be undone.
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setDeleteId(null)} className="flex-1">Cancel</Button>
            <Button variant="danger" onClick={confirmDelete} className="flex-1">Delete</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
