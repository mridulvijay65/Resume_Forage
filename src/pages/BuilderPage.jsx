import { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, FileText, Briefcase, GraduationCap, FolderOpen,
  Code2, Award, Layout, Layers, ChevronLeft, ChevronRight,
  Download, Palette, ZoomIn, ZoomOut, Maximize2, Monitor
} from 'lucide-react';

import Navbar from '../components/layout/Navbar';
import ResumePreview from '../components/preview/ResumePreview';
import StrengthMeter from '../components/features/StrengthMeter';
import ATSChecker from '../components/features/ATSChecker';
import VersionHistory from '../components/features/VersionHistory';
import ShareModal from '../components/features/ShareModal';
import TemplateSwitcher from '../components/features/TemplateSwitcher';

import PersonalInfoForm   from '../components/builder/PersonalInfoForm';
import SummaryForm        from '../components/builder/SummaryForm';
import ExperienceForm     from '../components/builder/ExperienceForm';
import EducationForm      from '../components/builder/EducationForm';
import ProjectsForm       from '../components/builder/ProjectsForm';
import SkillsForm         from '../components/builder/SkillsForm';
import CertificationsForm from '../components/builder/CertificationsForm';
import CustomSectionForm  from '../components/builder/CustomSectionForm';

import { useResumeStore } from '../store/useResumeStore';
import { useUIStore } from '../store/useUIStore';
import { useAuthStore } from '../store/useAuthStore';
import { useAutoSave } from '../hooks/useAutoSave';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';

import Button from '../components/ui/Button';
import GuestBanner from '../components/auth/GuestBanner';
import toast from 'react-hot-toast';

// ── Sidebar nav items ──────────────────────────────────────────────
const NAV_SECTIONS = [
  { id: 'personal',       label: 'Personal Info',    icon: User,         component: PersonalInfoForm },
  { id: 'summary',        label: 'Summary',          icon: FileText,     component: SummaryForm },
  { id: 'experience',     label: 'Experience',       icon: Briefcase,    component: ExperienceForm },
  { id: 'education',      label: 'Education',        icon: GraduationCap, component: EducationForm },
  { id: 'projects',       label: 'Projects',         icon: FolderOpen,   component: ProjectsForm },
  { id: 'skills',         label: 'Skills',           icon: Code2,        component: SkillsForm },
  { id: 'certifications', label: 'Certifications',   icon: Award,        component: CertificationsForm },
  { id: 'custom',         label: 'Custom Section',   icon: Layout,       component: CustomSectionForm },
];

// ── Preview scale ─────────────────────────────────────────────────
const SCALES = [0.4, 0.5, 0.6, 0.7, 0.8, 1.0];

export default function BuilderPage() {
  const previewRef = useRef(null);
  const { activeSection, setActiveSection, atsOpen, toggleATS, versionHistoryOpen, toggleVersionHistory, shareModalOpen, toggleShareModal, templateSwitcherOpen, toggleTemplateSwitcher, mobileTab, setMobileTab } = useUIStore();
  const { getActiveResume, getActiveData, getActiveConfig } = useResumeStore();
  const { user } = useAuthStore();

  const [scaleIdx, setScaleIdx] = useState(2); // default 0.6
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showMobilePreview, setShowMobilePreview] = useState(false);

  const resume = getActiveResume();
  const data   = getActiveData();
  const config = getActiveConfig();

  // Hooks
  useAutoSave();
  useKeyboardShortcuts(previewRef);

  // PDF export shortcut
  const handleExportPDF = async () => {
    try {
      const { exportToPDF } = await import('../utils/pdfExport');
      const name = `${data.personalInfo?.firstName || ''} ${data.personalInfo?.lastName || ''}`.trim() || 'Resume';
      toast.loading('Generating PDF...', { id: 'pdf' });
      await exportToPDF(previewRef, name);
      toast.success('PDF exported!', { id: 'pdf' });
    } catch (err) {
      toast.error('Export failed', { id: 'pdf' });
    }
  };

  const activeNavItem = NAV_SECTIONS.find(s => s.id === activeSection) || NAV_SECTIONS[0];
  const ActiveForm = activeNavItem.component;

  if (!resume) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-surface-400">No resume selected. <a href="/" className="text-brand-500 hover:underline">Go back</a></p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      <Navbar previewRef={previewRef} />
      {!user && <div className="pt-14"><GuestBanner /></div>}

      <div className={`flex ${!user ? 'h-[calc(100vh-3.5rem-2.5rem)]' : 'h-[calc(100vh-3.5rem)]'} pt-14`}>

        {/* ── LEFT: Form Panel ──────────────────────────────────── */}
        <motion.div
          animate={{ width: sidebarCollapsed ? '0px' : '360px' }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className={`
            hidden lg:flex flex-col flex-shrink-0 overflow-hidden
            border-r border-surface-200 dark:border-surface-800
            bg-white dark:bg-surface-900
          `}
        >
          {/* Section Nav */}
          <div className="flex-shrink-0 border-b border-surface-100 dark:border-surface-800">
            <div className="flex overflow-x-auto no-scrollbar gap-0.5 p-1.5">
              {NAV_SECTIONS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveSection(id)}
                  className={`
                    flex-shrink-0 flex flex-col items-center gap-0.5 px-2.5 py-2 rounded-lg
                    text-[10px] font-medium transition-all duration-150 min-w-[52px]
                    ${activeSection === id
                      ? 'bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400'
                      : 'text-surface-500 dark:text-surface-500 hover:bg-surface-50 dark:hover:bg-surface-800 hover:text-surface-700 dark:hover:text-surface-300'
                    }
                  `}
                  title={label}
                >
                  <Icon className="w-4 h-4" />
                  <span className="leading-none">{label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Section content */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-4">
              {/* Section header */}
              <div className="section-header mb-5">
                <div className="section-header-icon">
                  <activeNavItem.icon className="w-4 h-4" />
                </div>
                <h2 className="section-header-title">{activeNavItem.label}</h2>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSection}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                >
                  <ActiveForm />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Strength meter at bottom */}
          <div className="flex-shrink-0 p-3 border-t border-surface-100 dark:border-surface-800">
            <StrengthMeter />
          </div>
        </motion.div>

        {/* ── Collapse toggle ───────────────────────────────────── */}
        <button
          onClick={() => setSidebarCollapsed(c => !c)}
          className="hidden lg:flex absolute left-[360px] top-1/2 -translate-y-1/2 z-20 w-5 h-10 items-center justify-center bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 rounded-r-lg text-surface-400 hover:text-surface-600 transition-colors shadow-sm"
          style={{ left: sidebarCollapsed ? '0px' : '360px', transition: 'left 0.3s ease' }}
          title={sidebarCollapsed ? 'Expand panel' : 'Collapse panel'}
        >
          {sidebarCollapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>

        {/* ── RIGHT: Preview Panel ──────────────────────────────── */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          {/* Preview toolbar */}
          <div className="flex-shrink-0 flex items-center justify-between px-4 py-2 bg-surface-100 dark:bg-surface-900 border-b border-surface-200 dark:border-surface-800 gap-3">
            {/* Zoom controls */}
            <div className="flex items-center gap-1">
              <button onClick={() => setScaleIdx(i => Math.max(0, i - 1))} disabled={scaleIdx === 0} className="btn-ghost btn-icon text-xs disabled:opacity-30">
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs text-surface-500 dark:text-surface-400 w-10 text-center">{Math.round(SCALES[scaleIdx] * 100)}%</span>
              <button onClick={() => setScaleIdx(i => Math.min(SCALES.length - 1, i + 1))} disabled={scaleIdx === SCALES.length - 1} className="btn-ghost btn-icon text-xs disabled:opacity-30">
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-1">
              {/* Template switcher */}
              <Button variant="ghost" size="sm" leftIcon={<Palette className="w-3.5 h-3.5" />} onClick={toggleTemplateSwitcher}>
                {config.template.charAt(0).toUpperCase() + config.template.slice(1)}
              </Button>
              {/* Export */}
              <Button variant="primary" size="sm" leftIcon={<Download className="w-3.5 h-3.5" />} onClick={handleExportPDF}>
                Export PDF
              </Button>
            </div>
          </div>

          {/* Preview area */}
          <div className="flex-1 overflow-auto bg-surface-200 dark:bg-surface-950 flex justify-center py-8">
            <div style={{ width: '210mm' }}>
              <ResumePreview
                ref={previewRef}
                data={data}
                config={config}
                scale={SCALES[scaleIdx]}
              />
            </div>
          </div>
        </div>

        {/* ── Feature Panels ────────────────────────────────────── */}
        <AnimatePresence>
          {atsOpen && <ATSChecker isOpen={atsOpen} onClose={toggleATS} />}
        </AnimatePresence>

        <VersionHistory isOpen={versionHistoryOpen} onClose={toggleVersionHistory} />

        <ShareModal isOpen={shareModalOpen} onClose={toggleShareModal} />
        <TemplateSwitcher isOpen={templateSwitcherOpen} onClose={toggleTemplateSwitcher} />
      </div>

      {/* ── Mobile Bottom Nav ─────────────────────────────────────── */}
      <div className="fixed bottom-0 inset-x-0 lg:hidden z-40 glass border-t border-surface-200 dark:border-surface-800 px-2 py-1.5">
        <div className="flex items-center justify-around">
          {[
            { id: 'form',     label: 'Form',     icon: FileText },
            { id: 'preview',  label: 'Preview',  icon: Monitor },
            { id: 'ats',      label: 'ATS',      icon: Layers },
            { id: 'settings', label: 'Templates', icon: Palette },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => {
                setMobileTab(id);
                if (id === 'ats') toggleATS();
                if (id === 'settings') toggleTemplateSwitcher();
              }}
              className={`flex flex-col items-center gap-0.5 px-4 py-1 rounded-xl transition-colors ${
                mobileTab === id
                  ? 'text-brand-600 dark:text-brand-400'
                  : 'text-surface-400'
              }`}
            >
              <Icon className="w-4.5 h-4.5" />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
