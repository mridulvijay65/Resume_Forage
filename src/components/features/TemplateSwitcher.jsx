import { motion, AnimatePresence } from 'framer-motion';
import { useResumeStore } from '../../store/useResumeStore';
import { useUIStore } from '../../store/useUIStore';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Check, Moon, Sun } from 'lucide-react';

const TEMPLATES = [
  {
    id: 'modern',
    name: 'Modern',
    description: 'Two-column with sidebar, skill bars, photo',
    tags: ['Colorful', 'Creative', 'Photo'],
    preview: { bg: '#5c7cfa', accent: '#fff', style: 'sidebar' },
  },
  {
    id: 'executive',
    name: 'Executive',
    description: 'Classic ATS-friendly, clean serif headings',
    tags: ['ATS-Safe', 'Classic', 'B&W'],
    preview: { bg: '#1e293b', accent: '#fff', style: 'classic' },
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Ultra-clean whitespace, elegant typography',
    tags: ['Clean', 'Simple', 'Elegant'],
    preview: { bg: '#334155', accent: '#fff', style: 'minimal' },
  },
];

const COLOR_THEMES = [
  '#5c7cfa', '#4263eb', '#7950f2', '#ae3ec9', '#e64980',
  '#f03e3e', '#e8590c', '#f59f00', '#2f9e44', '#0ca678',
  '#1098ad', '#1971c2', '#1e293b', '#334155', '#374151',
];

function TemplatePreviewCard({ template, isSelected, onSelect, colorTheme }) {
  const previewBg = template.preview.style === 'classic' ? '#fff' : (isSelected ? colorTheme : '#f8fafc');

  return (
    <motion.button
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      className={`
        relative w-full text-left rounded-2xl overflow-hidden border-2 transition-all duration-200
        ${isSelected
          ? 'border-brand-500 shadow-glow-sm'
          : 'border-surface-200 dark:border-surface-700 hover:border-surface-300 dark:hover:border-surface-600'
        }
      `}
    >
      {/* Mini preview */}
      <div className="h-32 relative overflow-hidden" style={{ backgroundColor: previewBg }}>
        {template.preview.style === 'sidebar' && (
          <div className="absolute left-0 top-0 bottom-0 w-10" style={{ backgroundColor: isSelected ? colorTheme : '#5c7cfa' }} />
        )}
        {/* Fake lines */}
        <div className="absolute inset-0 p-2 pl-12">
          <div className="h-2 w-16 rounded bg-black/10 mb-1.5" />
          <div className="h-1.5 w-10 rounded bg-black/8 mb-3" />
          <div className="h-1 w-full rounded bg-black/6 mb-1" />
          <div className="h-1 w-5/6 rounded bg-black/6 mb-1" />
          <div className="h-1 w-4/6 rounded bg-black/6 mb-2" />
          <div className="h-1.5 w-12 rounded bg-black/10 mb-1" />
          <div className="h-1 w-full rounded bg-black/5 mb-1" />
          <div className="h-1 w-3/4 rounded bg-black/5" />
        </div>
        {template.preview.style === 'sidebar' && (
          <div className="absolute left-1.5 top-2 space-y-1">
            <div className="w-7 h-7 rounded-full bg-white/30 mx-auto" />
            <div className="h-1 w-6 rounded bg-white/40 mx-auto" />
            <div className="h-0.5 w-5 rounded bg-white/30 mx-auto" />
          </div>
        )}
        {isSelected && (
          <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-brand-500 flex items-center justify-center">
            <Check className="w-3 h-3 text-white" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 bg-white dark:bg-surface-900">
        <p className="text-sm font-semibold text-surface-900 dark:text-surface-100">{template.name}</p>
        <p className="text-xs text-surface-400 mt-0.5">{template.description}</p>
        <div className="flex flex-wrap gap-1 mt-2">
          {template.tags.map(t => (
            <span key={t} className="text-[10px] px-1.5 py-0.5 rounded-full bg-surface-100 dark:bg-surface-800 text-surface-500 dark:text-surface-400">{t}</span>
          ))}
        </div>
      </div>
    </motion.button>
  );
}

export default function TemplateSwitcher({ isOpen, onClose }) {
  const { getActiveConfig, setTemplate, setColorTheme, setDarkVariant } = useResumeStore();
  const config = getActiveConfig();

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Choose Template" size="lg">
      <div className="p-6 space-y-6">
        {/* Templates */}
        <div>
          <p className="label mb-3">Template Style</p>
          <div className="grid grid-cols-3 gap-3">
            {TEMPLATES.map(t => (
              <TemplatePreviewCard
                key={t.id}
                template={t}
                isSelected={config.template === t.id}
                onSelect={() => setTemplate(t.id)}
                colorTheme={config.colorTheme}
              />
            ))}
          </div>
        </div>

        {/* Color Theme */}
        <div>
          <p className="label mb-3">Color Theme</p>
          <div className="flex flex-wrap gap-2">
            {COLOR_THEMES.map(c => (
              <button
                key={c}
                onClick={() => setColorTheme(c)}
                className="relative w-8 h-8 rounded-full border-2 transition-all duration-150 hover-lift"
                style={{
                  backgroundColor: c,
                  borderColor: config.colorTheme === c ? '#fff' : 'transparent',
                  boxShadow: config.colorTheme === c ? `0 0 0 2px ${c}` : 'none',
                }}
                title={c}
              >
                {config.colorTheme === c && (
                  <Check className="w-3.5 h-3.5 text-white absolute inset-0 m-auto" />
                )}
              </button>
            ))}
          </div>

          {/* Custom color */}
          <div className="flex items-center gap-3 mt-3">
            <label className="text-xs text-surface-500 dark:text-surface-400">Custom:</label>
            <input
              type="color"
              value={config.colorTheme}
              onChange={(e) => setColorTheme(e.target.value)}
              className="w-10 h-7 rounded-lg cursor-pointer border border-surface-200 dark:border-surface-700 bg-transparent"
            />
            <span className="text-xs font-mono text-surface-400">{config.colorTheme}</span>
          </div>
        </div>

        {/* Dark Variant */}
        <div>
          <p className="label mb-3">Background Style</p>
          <div className="flex gap-2">
            <button
              onClick={() => setDarkVariant(false)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm border-2 transition-all ${
                !config.darkVariant
                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30 text-brand-700 dark:text-brand-400'
                  : 'border-surface-200 dark:border-surface-700 text-surface-600 dark:text-surface-400'
              }`}
            >
              <Sun className="w-4 h-4" /> Light
            </button>
            <button
              onClick={() => setDarkVariant(true)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm border-2 transition-all ${
                config.darkVariant
                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30 text-brand-700 dark:text-brand-400'
                  : 'border-surface-200 dark:border-surface-700 text-surface-600 dark:text-surface-400'
              }`}
            >
              <Moon className="w-4 h-4" /> Dark Resume
            </button>
          </div>
          {config.darkVariant && (
            <p className="text-xs text-surface-400 mt-2">✨ Dark resumes are unique! Most builders don't offer this.</p>
          )}
        </div>

        <Button variant="primary" className="w-full" onClick={onClose}>
          Apply & Close
        </Button>
      </div>
    </Modal>
  );
}
