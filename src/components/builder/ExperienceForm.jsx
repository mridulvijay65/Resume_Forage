import { useState } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { Plus, Trash2, GripVertical, ChevronDown, ChevronUp, Lightbulb } from 'lucide-react';
import Input, { Textarea } from '../ui/Input';
import { MonthYearPicker, EndDatePicker } from '../ui/DatePicker';
import Button from '../ui/Button';
import { useResumeStore } from '../../store/useResumeStore';
import toast from 'react-hot-toast';

const BULLET_SUGGESTIONS = [
  'Developed and maintained RESTful APIs serving 100K+ daily requests',
  'Reduced page load time by 40% through lazy loading and code splitting',
  'Led a team of 5 engineers, conducting code reviews and sprint planning',
  'Implemented CI/CD pipeline reducing deployment time from 2 hours to 10 minutes',
  'Built responsive UI components used across 3 product lines',
  'Collaborated with cross-functional teams to deliver features on schedule',
  'Optimized database queries resulting in 60% improvement in response time',
  'Mentored 2 junior developers, improving team productivity by 25%',
];

function ExperienceItem({ exp, onUpdate, onRemove, onAddBullet }) {
  const [expanded, setExpanded] = useState(true);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const field = (key) => ({
    value: exp[key] || '',
    onChange: (e) => onUpdate(exp.id, key, e.target.value),
  });

  return (
    <Reorder.Item
      value={exp}
      id={exp.id}
      dragListener={false}
      className="card p-0 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center gap-2 p-3 border-b border-surface-100 dark:border-surface-800">
        <Reorder.Item
          value={exp}
          dragListener={true}
          className="cursor-grab active:cursor-grabbing text-surface-300 hover:text-surface-500 dark:hover:text-surface-400 p-0.5"
        >
          <GripVertical className="w-4 h-4" />
        </Reorder.Item>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-surface-900 dark:text-surface-100 truncate">
            {exp.role || 'New Position'}
          </p>
          <p className="text-xs text-surface-400 truncate">
            {exp.company || 'Company'}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setExpanded(e => !e)}
            className="p-1 rounded hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors text-surface-400"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => { onRemove(exp.id); toast('Experience removed', { icon: '🗑️' }); }}
            className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/30 text-surface-400 hover:text-red-500 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Fields */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Input label="Job Title / Role" placeholder="Software Engineer" {...field('role')} />
                <Input label="Company Name"     placeholder="Google"            {...field('company')} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <MonthYearPicker
                  label="Start Date"
                  value={exp.startDate || ''}
                  onChange={(val) => onUpdate(exp.id, 'startDate', val)}
                />
                <div className="flex flex-col gap-1">
                  <EndDatePicker
                    label="End Date"
                    value={exp.endDate || ''}
                    isCurrent={exp.current || false}
                    onChange={(val) => onUpdate(exp.id, 'endDate', val)}
                  />
                  <label className="flex items-center gap-2 cursor-pointer mt-1">
                    <input
                      type="checkbox"
                      checked={exp.current || false}
                      onChange={(e) => {
                        onUpdate(exp.id, 'current', e.target.checked);
                        if (e.target.checked) onUpdate(exp.id, 'endDate', 'Present');
                        else if (exp.endDate === 'Present') onUpdate(exp.id, 'endDate', '');
                      }}
                      className="w-3.5 h-3.5 rounded accent-brand-600"
                    />
                    <span className="text-xs text-surface-600 dark:text-surface-400">Currently here</span>
                  </label>
                </div>
              </div>

              <Textarea
                label="Description"
                placeholder="Describe your responsibilities, impact, and achievements..."
                rows={3}
                showCount
                maxLength={500}
                {...field('description')}
              />

              {/* Bullet suggestions */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowSuggestions(s => !s)}
                  className="flex items-center gap-1.5 text-xs text-brand-600 dark:text-brand-400 hover:text-brand-700 transition-colors"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {showSuggestions ? 'Hide' : 'Show'} bullet suggestions
                </button>

                <AnimatePresence>
                  {showSuggestions && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-2 space-y-1.5"
                    >
                      {BULLET_SUGGESTIONS.map((s, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            onUpdate(exp.id, 'description', (exp.description ? exp.description + '\n' : '') + '• ' + s);
                            setShowSuggestions(false);
                          }}
                          className="w-full text-left text-xs p-2 rounded-lg bg-surface-50 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-brand-50 dark:hover:bg-brand-950/30 hover:text-brand-700 dark:hover:text-brand-400 transition-colors"
                        >
                          • {s}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Reorder.Item>
  );
}

export default function ExperienceForm() {
  const { getActiveData, addExperience, updateExperience, removeExperience, reorderExperience } = useResumeStore();
  const data = getActiveData();

  return (
    <div className="space-y-3">
      <Reorder.Group
        axis="y"
        values={data.experience}
        onReorder={reorderExperience}
        className="space-y-3"
      >
        <AnimatePresence>
          {data.experience.map((exp) => (
            <ExperienceItem
              key={exp.id}
              exp={exp}
              onUpdate={updateExperience}
              onRemove={removeExperience}
            />
          ))}
        </AnimatePresence>
      </Reorder.Group>

      {data.experience.length === 0 && (
        <div className="text-center py-8 text-surface-400">
          <p className="text-sm">No experience added yet</p>
          <p className="text-xs mt-1">Add your work history below</p>
        </div>
      )}

      <Button
        variant="outline"
        size="sm"
        leftIcon={<Plus className="w-3.5 h-3.5" />}
        onClick={() => { addExperience(); toast.success('Experience added!'); }}
        className="w-full border-dashed"
      >
        Add Work Experience
      </Button>
    </div>
  );
}
