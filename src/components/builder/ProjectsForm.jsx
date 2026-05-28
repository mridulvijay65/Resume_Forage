import { useState } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { Plus, Trash2, GripVertical, ChevronDown, ChevronUp, GitFork, ExternalLink } from 'lucide-react';
import Input, { Textarea } from '../ui/Input';
import TagInput from '../ui/TagInput';
import Button from '../ui/Button';
import { useResumeStore } from '../../store/useResumeStore';
import toast from 'react-hot-toast';

const TECH_SUGGESTIONS = [
  'React','Vue','Angular','Next.js','Svelte','TypeScript','JavaScript','Python',
  'Node.js','Express','FastAPI','Django','Flask','Java','Spring Boot','Go','Rust',
  'MongoDB','PostgreSQL','MySQL','Redis','SQLite','Firebase','Supabase',
  'Docker','Kubernetes','AWS','GCP','Azure','Vercel','Netlify',
  'GraphQL','REST','WebSockets','Tailwind CSS','SASS','Bootstrap',
  'Git','GitHub','GitLab','Jest','Cypress','Selenium','Figma',
];

function ProjectItem({ proj, onUpdate, onRemove, addTag, removeTag }) {
  const [expanded, setExpanded] = useState(true);

  const field = (key) => ({
    value: proj[key] || '',
    onChange: (e) => onUpdate(proj.id, key, e.target.value),
  });

  return (
    <Reorder.Item value={proj} id={proj.id} dragListener={false} className="card p-0 overflow-hidden">
      <div className="flex items-center gap-2 p-3 border-b border-surface-100 dark:border-surface-800">
        <Reorder.Item value={proj} dragListener={true} className="cursor-grab active:cursor-grabbing text-surface-300 hover:text-surface-500 p-0.5">
          <GripVertical className="w-4 h-4" />
        </Reorder.Item>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-surface-900 dark:text-surface-100 truncate">{proj.title || 'New Project'}</p>
          <div className="flex flex-wrap gap-1 mt-0.5">
            {(proj.techStack || []).slice(0, 3).map(t => (
              <span key={t} className="text-[10px] px-1.5 py-0.5 rounded bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400">{t}</span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setExpanded(e => !e)} className="p-1 rounded hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-400">
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          <button type="button" onClick={() => { onRemove(proj.id); toast('Project removed', { icon: '🗑️' }); }} className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/30 text-surface-400 hover:text-red-500">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="p-4 space-y-3">
              <Input label="Project Title" placeholder="ResumeForge" {...field('title')} />
              <div>
                <label className="label">Tech Stack</label>
                <TagInput
                  tags={proj.techStack || []}
                  onAdd={(skill) => addTag(proj.id, skill)}
                  onRemove={(skill) => removeTag(proj.id, skill)}
                  placeholder="React, Node.js, MongoDB..."
                  suggestions={TECH_SUGGESTIONS}
                />
                <p className="text-xs text-surface-400 mt-1">Press Enter or comma to add. Click suggestions below.</p>
              </div>
              <Textarea label="Description" placeholder="What does this project do? What problem does it solve?" rows={3} showCount maxLength={400} {...field('description')} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="GitHub URL" placeholder="github.com/you/project" leftIcon={<GitFork className="w-4 h-4" />} {...field('githubUrl')} />
                <Input label="Live URL" placeholder="yourproject.com" leftIcon={<ExternalLink className="w-4 h-4" />} {...field('liveUrl')} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Reorder.Item>
  );
}

export default function ProjectsForm() {
  const { getActiveData, addProject, updateProject, removeProject, reorderProjects } = useResumeStore();
  const data = getActiveData();

  const addTag = (projectId, skill) => {
    const proj = data.projects.find(p => p.id === projectId);
    if (!proj) return;
    updateProject(projectId, 'techStack', [...(proj.techStack || []), skill]);
  };

  const removeTag = (projectId, skill) => {
    const proj = data.projects.find(p => p.id === projectId);
    if (!proj) return;
    updateProject(projectId, 'techStack', (proj.techStack || []).filter(t => t !== skill));
  };

  return (
    <div className="space-y-3">
      <Reorder.Group axis="y" values={data.projects} onReorder={reorderProjects} className="space-y-3">
        <AnimatePresence>
          {data.projects.map((proj) => (
            <ProjectItem key={proj.id} proj={proj} onUpdate={updateProject} onRemove={removeProject} addTag={addTag} removeTag={removeTag} />
          ))}
        </AnimatePresence>
      </Reorder.Group>
      {data.projects.length === 0 && (
        <div className="text-center py-8 text-surface-400">
          <p className="text-sm">No projects added yet</p>
          <p className="text-xs mt-1">Showcase your best work</p>
        </div>
      )}
      <Button variant="outline" size="sm" leftIcon={<Plus className="w-3.5 h-3.5" />} onClick={() => { addProject(); toast.success('Project added!'); }} className="w-full border-dashed">
        Add Project
      </Button>
    </div>
  );
}
