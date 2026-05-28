import { useState } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { Plus, Trash2, GripVertical, ChevronDown, ChevronUp } from 'lucide-react';
import Input, { Textarea } from '../ui/Input';
import { YearPicker } from '../ui/DatePicker';
import Button from '../ui/Button';
import { useResumeStore } from '../../store/useResumeStore';
import toast from 'react-hot-toast';

function EducationItem({ edu, onUpdate, onRemove }) {
  const [expanded, setExpanded] = useState(true);

  const field = (key) => ({
    value: edu[key] || '',
    onChange: (e) => onUpdate(edu.id, key, e.target.value),
  });

  return (
    <Reorder.Item value={edu} id={edu.id} dragListener={false} className="card p-0 overflow-hidden">
      <div className="flex items-center gap-2 p-3 border-b border-surface-100 dark:border-surface-800">
        <Reorder.Item value={edu} dragListener={true} className="cursor-grab active:cursor-grabbing text-surface-300 hover:text-surface-500 p-0.5">
          <GripVertical className="w-4 h-4" />
        </Reorder.Item>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-surface-900 dark:text-surface-100 truncate">{edu.degree || 'New Degree'}</p>
          <p className="text-xs text-surface-400 truncate">{edu.institution || 'Institution'}</p>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setExpanded(e => !e)} className="p-1 rounded hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-400">
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          <button type="button" onClick={() => { onRemove(edu.id); toast('Education removed', { icon: '🗑️' }); }} className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/30 text-surface-400 hover:text-red-500">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="p-4 space-y-3">
              <Input label="Degree / Certificate" placeholder="B.Tech in Computer Science" {...field('degree')} />
              <Input label="Institution / University" placeholder="MIT" {...field('institution')} />
              <div className="grid grid-cols-3 gap-3">
                <YearPicker
                  label="Start Year"
                  value={edu.startYear || ''}
                  onChange={(val) => onUpdate(edu.id, 'startYear', val)}
                  useEduYears
                />
                <YearPicker
                  label="End Year"
                  value={edu.endYear || ''}
                  onChange={(val) => onUpdate(edu.id, 'endYear', val)}
                  useEduYears
                />
                <Input label="CGPA / Grade" placeholder="8.5 / 10" {...field('cgpa')} />
              </div>
              <Textarea label="Additional Info (optional)" placeholder="Relevant coursework, honors, thesis..." rows={2} {...field('description')} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Reorder.Item>
  );
}

export default function EducationForm() {
  const { getActiveData, addEducation, updateEducation, removeEducation, reorderEducation } = useResumeStore();
  const data = getActiveData();

  return (
    <div className="space-y-3">
      <Reorder.Group axis="y" values={data.education} onReorder={reorderEducation} className="space-y-3">
        <AnimatePresence>
          {data.education.map((edu) => (
            <EducationItem key={edu.id} edu={edu} onUpdate={updateEducation} onRemove={removeEducation} />
          ))}
        </AnimatePresence>
      </Reorder.Group>
      {data.education.length === 0 && (
        <div className="text-center py-8 text-surface-400">
          <p className="text-sm">No education added yet</p>
        </div>
      )}
      <Button variant="outline" size="sm" leftIcon={<Plus className="w-3.5 h-3.5" />} onClick={() => { addEducation(); toast.success('Education added!'); }} className="w-full border-dashed">
        Add Education
      </Button>
    </div>
  );
}
