import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, ChevronDown, ChevronUp, Award, ExternalLink } from 'lucide-react';
import Input, { Textarea } from '../ui/Input';
import { MonthYearPicker } from '../ui/DatePicker';
import Button from '../ui/Button';
import { useResumeStore } from '../../store/useResumeStore';
import toast from 'react-hot-toast';

function CertItem({ cert, onUpdate, onRemove }) {
  const [expanded, setExpanded] = useState(true);
  const field = (key) => ({ value: cert[key] || '', onChange: (e) => onUpdate(cert.id, key, e.target.value) });

  return (
    <motion.div layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="card p-0 overflow-hidden">
      <div className="flex items-center gap-2 p-3 border-b border-surface-100 dark:border-surface-800">
        <Award className="w-4 h-4 text-brand-500 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-surface-900 dark:text-surface-100 truncate">{cert.title || 'New Certification'}</p>
          <p className="text-xs text-surface-400">{cert.issuer || 'Issuing Organization'}</p>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setExpanded(e => !e)} className="p-1 rounded hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-400">
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          <button type="button" onClick={() => { onRemove(cert.id); toast('Removed', { icon: '🗑️' }); }} className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/30 text-surface-400 hover:text-red-500">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="p-4 space-y-3">
              <Input label="Title / Name" placeholder="AWS Certified Solutions Architect" {...field('title')} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Issuing Organization" placeholder="Amazon Web Services" {...field('issuer')} />
                <MonthYearPicker label="Date" value={cert.date || ''} onChange={(val) => onUpdate(cert.id, 'date', val)} />
              </div>
              <Input label="Credential URL (optional)" placeholder="https://..." leftIcon={<ExternalLink className="w-4 h-4" />} {...field('credentialUrl')} />
              <Textarea label="Description (optional)" placeholder="Brief description or what it covers..." rows={2} {...field('description')} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function CertificationsForm() {
  const { getActiveData, addCertification, updateCertification, removeCertification } = useResumeStore();
  const data = getActiveData();

  return (
    <div className="space-y-3">
      <AnimatePresence>
        {data.certifications.map(cert => (
          <CertItem key={cert.id} cert={cert} onUpdate={updateCertification} onRemove={removeCertification} />
        ))}
      </AnimatePresence>
      {data.certifications.length === 0 && (
        <div className="text-center py-8 text-surface-400">
          <p className="text-sm">No certifications or achievements yet</p>
        </div>
      )}
      <Button variant="outline" size="sm" leftIcon={<Plus className="w-3.5 h-3.5" />} onClick={() => { addCertification(); toast.success('Certification added!'); }} className="w-full border-dashed">
        Add Certification / Achievement
      </Button>
    </div>
  );
}
