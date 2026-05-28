import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Pencil, GripVertical } from 'lucide-react';
import Input, { Textarea } from '../ui/Input';
import Button from '../ui/Button';
import { useResumeStore } from '../../store/useResumeStore';
import toast from 'react-hot-toast';

export default function CustomSectionForm() {
  const { getActiveData, addCustomSection, updateCustomSection, removeCustomSection, addCustomItem, updateCustomItem, removeCustomItem } = useResumeStore();
  const data = getActiveData();

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {data.customSections.map((section) => (
          <motion.div key={section.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="card p-4 space-y-3">
            {/* Section Name */}
            <div className="flex items-center gap-2">
              <Pencil className="w-4 h-4 text-brand-500 flex-shrink-0" />
              <input
                value={section.name}
                onChange={(e) => updateCustomSection(section.id, 'name', e.target.value)}
                placeholder="Section Name"
                className="flex-1 text-sm font-semibold bg-transparent border-b border-dashed border-surface-300 dark:border-surface-600 focus:outline-none focus:border-brand-400 text-surface-900 dark:text-surface-100 pb-0.5"
              />
              <button onClick={() => { removeCustomSection(section.id); toast('Section removed', { icon: '🗑️' }); }} className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/30 text-surface-400 hover:text-red-500 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Items */}
            <div className="space-y-3 pl-2 border-l-2 border-surface-100 dark:border-surface-800">
              <AnimatePresence>
                {(section.items || []).map((item) => (
                  <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Input placeholder="Title" value={item.title || ''} onChange={(e) => updateCustomItem(section.id, item.id, 'title', e.target.value)} className="flex-1" containerClassName="flex-1" />
                      <Input placeholder="Date / Period" value={item.date || ''} onChange={(e) => updateCustomItem(section.id, item.id, 'date', e.target.value)} className="w-28" containerClassName="w-28" />
                      <button onClick={() => removeCustomItem(section.id, item.id)} className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/30 text-surface-400 hover:text-red-500 mt-0.5 flex-shrink-0 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <Input placeholder="Subtitle / Organization" value={item.subtitle || ''} onChange={(e) => updateCustomItem(section.id, item.id, 'subtitle', e.target.value)} />
                    <Textarea placeholder="Description..." rows={2} value={item.description || ''} onChange={(e) => updateCustomItem(section.id, item.id, 'description', e.target.value)} />
                  </motion.div>
                ))}
              </AnimatePresence>

              <button onClick={() => addCustomItem(section.id)} className="flex items-center gap-1.5 text-xs text-brand-600 dark:text-brand-400 hover:text-brand-700 transition-colors">
                <Plus className="w-3.5 h-3.5" /> Add Item
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {data.customSections.length === 0 && (
        <div className="text-center py-8 text-surface-400">
          <p className="text-sm">Create a custom section for anything</p>
          <p className="text-xs mt-1">Publications, Languages, Volunteer work, etc.</p>
        </div>
      )}

      <Button variant="outline" size="sm" leftIcon={<Plus className="w-3.5 h-3.5" />} onClick={() => { addCustomSection(); toast.success('Custom section added!'); }} className="w-full border-dashed">
        Add Custom Section
      </Button>
    </div>
  );
}
