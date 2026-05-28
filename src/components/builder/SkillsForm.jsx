import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, X } from 'lucide-react';
import TagInput from '../ui/TagInput';
import Button from '../ui/Button';
import { useResumeStore } from '../../store/useResumeStore';
import toast from 'react-hot-toast';

const SKILL_CATEGORIES = ['Languages', 'Frameworks', 'Tools', 'Databases', 'Cloud', 'Design', 'Soft Skills', 'Other'];

const SKILL_SUGGESTIONS = {
  Languages: ['JavaScript','TypeScript','Python','Java','C++','C#','Go','Rust','Swift','Kotlin','PHP','Ruby','Scala','R','MATLAB'],
  Frameworks: ['React','Next.js','Vue','Angular','Svelte','Node.js','Express','FastAPI','Django','Flask','Spring Boot','Laravel','Rails','Flutter','React Native'],
  Tools: ['Git','GitHub','Docker','Kubernetes','Jenkins','Webpack','Vite','Figma','Postman','VS Code','Linux','Bash','npm','Jest','Cypress'],
  Databases: ['MongoDB','PostgreSQL','MySQL','Redis','SQLite','Firebase','Supabase','DynamoDB','Cassandra','Elasticsearch'],
  Cloud: ['AWS','GCP','Azure','Vercel','Netlify','Heroku','DigitalOcean','Cloudflare','Terraform','Ansible'],
  Design: ['Figma','Sketch','Adobe XD','Photoshop','Illustrator','InVision','Tailwind CSS','SASS','Bootstrap','Material UI'],
  'Soft Skills': ['Leadership','Communication','Problem Solving','Teamwork','Agile','Scrum','Project Management','Mentoring'],
  Other: [],
};

function SkillCategory({ category, onUpdateCategory, onRemoveCategory, onAddSkill, onRemoveSkill }) {
  const suggestions = SKILL_SUGGESTIONS[category.category] || [];

  return (
    <motion.div layout className="card p-4 space-y-3">
      <div className="flex items-center gap-2">
        <select
          value={category.category}
          onChange={(e) => onUpdateCategory(category.id, 'category', e.target.value)}
          className="input-field flex-1 py-1.5 text-sm"
        >
          {SKILL_CATEGORIES.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => { onRemoveCategory(category.id); toast('Category removed', { icon: '🗑️' }); }}
          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-surface-400 hover:text-red-500 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <TagInput
        tags={category.skills || []}
        onAdd={(skill) => onAddSkill(category.id, skill)}
        onRemove={(skillId) => onRemoveSkill(category.id, skillId)}
        placeholder="Add skill..."
        suggestions={suggestions}
      />

      {/* Skill level sliders */}
      <AnimatePresence>
        {(category.skills || []).length > 0 && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-2">
            {(category.skills || []).map((skill) => (
              <div key={skill.id} className="flex items-center gap-2">
                <span className="text-xs text-surface-600 dark:text-surface-400 w-20 truncate flex-shrink-0">{skill.name}</span>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={10}
                  value={skill.level || 80}
                  onChange={(e) => {
                    // Update skill level — we need a store action for this
                    const update = useResumeStore.getState().updateSkill;
                    update(category.id, skill.id, 'level', parseInt(e.target.value));
                  }}
                  className="flex-1 h-1.5 rounded-full appearance-none cursor-pointer accent-brand-600"
                />
                <span className="text-xs text-surface-400 w-8 text-right">{skill.level || 80}%</span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function SkillsForm() {
  const { getActiveData, addSkillCategory, updateSkillCategory, removeSkillCategory, addSkill, updateSkill, removeSkill } = useResumeStore();
  const data = getActiveData();

  return (
    <div className="space-y-3">
      <AnimatePresence>
        {data.skillCategories.map((cat) => (
          <SkillCategory
            key={cat.id}
            category={cat}
            onUpdateCategory={updateSkillCategory}
            onRemoveCategory={removeSkillCategory}
            onAddSkill={addSkill}
            onRemoveSkill={removeSkill}
          />
        ))}
      </AnimatePresence>

      {data.skillCategories.length === 0 && (
        <div className="text-center py-8 text-surface-400">
          <p className="text-sm">No skill categories added</p>
        </div>
      )}

      <Button
        variant="outline"
        size="sm"
        leftIcon={<Plus className="w-3.5 h-3.5" />}
        onClick={() => { addSkillCategory(); toast.success('Category added!'); }}
        className="w-full border-dashed"
      >
        Add Skill Category
      </Button>

      <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 rounded-xl p-3">
        <p className="text-xs text-amber-700 dark:text-amber-400">
          <strong>💡 Tip:</strong> Skill level sliders affect Modern template's progress bars but are hidden in ATS-friendly templates to avoid bias.
        </p>
      </div>
    </div>
  );
}
