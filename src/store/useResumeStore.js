import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nanoid } from 'nanoid';
import api from '../lib/api';
import { useAuthStore } from './useAuthStore';

const defaultPersonalInfo = {
  firstName: '',
  lastName: '',
  title: '',
  email: '',
  phone: '',
  location: '',
  linkedin: '',
  github: '',
  portfolio: '',
  photo: null,
};

const defaultSummary = '';

const createExperience = () => ({
  id: nanoid(),
  company: '',
  role: '',
  startDate: '',
  endDate: '',
  current: false,
  description: '',
  bullets: [],
});

const createEducation = () => ({
  id: nanoid(),
  degree: '',
  institution: '',
  startYear: '',
  endYear: '',
  cgpa: '',
  description: '',
});

const createProject = () => ({
  id: nanoid(),
  title: '',
  techStack: [],
  description: '',
  githubUrl: '',
  liveUrl: '',
  bullets: [],
});

const createSkillCategory = () => ({
  id: nanoid(),
  category: 'Languages',
  skills: [],
});

const createCertification = () => ({
  id: nanoid(),
  title: '',
  issuer: '',
  date: '',
  credentialUrl: '',
  description: '',
});

const createCustomSection = () => ({
  id: nanoid(),
  name: 'Custom Section',
  items: [],
});

const createCustomItem = () => ({
  id: nanoid(),
  title: '',
  subtitle: '',
  date: '',
  description: '',
});

const defaultResumeData = {
  personalInfo: defaultPersonalInfo,
  summary: defaultSummary,
  experience: [],
  education: [],
  projects: [],
  skillCategories: [
    { id: nanoid(), category: 'Languages', skills: [] },
    { id: nanoid(), category: 'Frameworks', skills: [] },
    { id: nanoid(), category: 'Tools', skills: [] },
  ],
  certifications: [],
  customSections: [],
  // Section ordering
  sectionOrder: ['summary', 'experience', 'education', 'projects', 'skills', 'certifications'],
};

const defaultResumeConfig = {
  template: 'modern',          // 'executive' | 'modern' | 'minimal'
  colorTheme: '#5c7cfa',
  darkVariant: false,
  fontScale: 1,
};

const createResume = (overrides = {}) => ({
  id: nanoid(),
  name: 'My Resume',
  shareId: nanoid(10),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  data: { ...defaultResumeData },
  config: { ...defaultResumeConfig },
  ...overrides,
});

export const useResumeStore = create(
  persist(
    (set, get) => ({
      // ── Resume List ──────────────────────────────────────────────
      resumes: [],
      activeResumeId: null,

      // ── Getters ──────────────────────────────────────────────────
      getActiveResume: () => {
        const { resumes, activeResumeId } = get();
        return resumes.find(r => r.id === activeResumeId) || null;
      },

      getActiveData: () => {
        const resume = get().getActiveResume();
        return resume?.data || defaultResumeData;
      },

      getActiveConfig: () => {
        const resume = get().getActiveResume();
        return resume?.config || defaultResumeConfig;
      },

      // ── Cloud Sync ───────────────────────────────────────────────
      fetchFromCloud: async () => {
        try {
          const { data } = await api.get('/resumes');
          // Update local state with cloud data
          if (data.resumes) {
            set({ resumes: data.resumes });
            const { activeResumeId } = get();
            if (!data.resumes.find(r => r.id === activeResumeId)) {
              set({ activeResumeId: data.resumes[0]?.id || null });
            }
          }
        } catch (err) {
          console.error('Failed to fetch resumes from cloud:', err);
        }
      },

      syncToCloud: async (resumeId) => {
        const token = useAuthStore.getState().token;
        if (!token) return; // Guest mode, don't sync

        const resume = get().resumes.find(r => r.id === resumeId);
        if (!resume) return;

        try {
          // If resume doesn't exist in cloud, we might need to POST, but let's assume POST happens on creation.
          // For now, let's try PUT, if 404, we POST.
          await api.put(`/resumes/${resume.id}`, {
            title: resume.name,
            data: resume.data,
            template: resume.config.template,
            color: resume.config.colorTheme,
          });
        } catch (err) {
          if (err.response?.status === 404) {
             // Create it instead
             try {
                await api.post('/resumes', {
                  title: resume.name,
                  data: resume.data,
                  template: resume.config.template,
                  color: resume.config.colorTheme,
                });
             } catch (e) {
                console.error('Failed to create resume in cloud:', e);
             }
          } else {
            console.error('Failed to sync resume to cloud:', err);
          }
        }
      },

      // ── Resume Management ────────────────────────────────────────
      createResume: async (name = 'My Resume') => {
        const { resumes, syncToCloud } = get();
        if (resumes.length >= 5) return null;
        const newResume = createResume({ name });
        set({ resumes: [...resumes, newResume], activeResumeId: newResume.id });
        await syncToCloud(newResume.id);
        return newResume.id;
      },

      duplicateResume: async (id) => {
        const { resumes, syncToCloud } = get();
        if (resumes.length >= 5) return null;
        const source = resumes.find(r => r.id === id);
        if (!source) return null;
        const dup = {
          ...source,
          id: nanoid(),
          shareId: nanoid(10),
          name: `${source.name} (Copy)`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set({ resumes: [...resumes, dup], activeResumeId: dup.id });
        await syncToCloud(dup.id);
        return dup.id;
      },

      deleteResume: async (id) => {
        const { resumes, activeResumeId } = get();
        const filtered = resumes.filter(r => r.id !== id);
        const newActive = activeResumeId === id
          ? (filtered[0]?.id || null)
          : activeResumeId;
        set({ resumes: filtered, activeResumeId: newActive });
        
        const token = useAuthStore.getState().token;
        if (token) {
          try {
            await api.delete(`/resumes/${id}`);
          } catch (err) {
            console.error('Failed to delete resume from cloud:', err);
          }
        }
      },

      renameResume: (id, name) => {
        set(state => ({
          resumes: state.resumes.map(r =>
            r.id === id ? { ...r, name, updatedAt: new Date().toISOString() } : r
          ),
        }));
      },

      setActiveResume: (id) => set({ activeResumeId: id }),

      // ── Data Updaters ────────────────────────────────────────────
      _updateActive: (updater) => {
        set(state => ({
          resumes: state.resumes.map(r => {
            if (r.id !== state.activeResumeId) return r;
            return {
              ...r,
              ...updater(r),
              updatedAt: new Date().toISOString(),
            };
          }),
        }));
      },

      updatePersonalInfo: (field, value) => {
        get()._updateActive(r => ({
          data: { ...r.data, personalInfo: { ...r.data.personalInfo, [field]: value } },
        }));
      },

      setPersonalInfo: (info) => {
        get()._updateActive(r => ({
          data: { ...r.data, personalInfo: { ...r.data.personalInfo, ...info } },
        }));
      },

      updateSummary: (value) => {
        get()._updateActive(r => ({ data: { ...r.data, summary: value } }));
      },

      // Experience
      addExperience: () => {
        const exp = createExperience();
        get()._updateActive(r => ({
          data: { ...r.data, experience: [...r.data.experience, exp] },
        }));
        return exp.id;
      },

      updateExperience: (id, field, value) => {
        get()._updateActive(r => ({
          data: {
            ...r.data,
            experience: r.data.experience.map(e =>
              e.id === id ? { ...e, [field]: value } : e
            ),
          },
        }));
      },

      removeExperience: (id) => {
        get()._updateActive(r => ({
          data: { ...r.data, experience: r.data.experience.filter(e => e.id !== id) },
        }));
      },

      reorderExperience: (items) => {
        get()._updateActive(r => ({ data: { ...r.data, experience: items } }));
      },

      // Education
      addEducation: () => {
        const edu = createEducation();
        get()._updateActive(r => ({
          data: { ...r.data, education: [...r.data.education, edu] },
        }));
        return edu.id;
      },

      updateEducation: (id, field, value) => {
        get()._updateActive(r => ({
          data: {
            ...r.data,
            education: r.data.education.map(e =>
              e.id === id ? { ...e, [field]: value } : e
            ),
          },
        }));
      },

      removeEducation: (id) => {
        get()._updateActive(r => ({
          data: { ...r.data, education: r.data.education.filter(e => e.id !== id) },
        }));
      },

      reorderEducation: (items) => {
        get()._updateActive(r => ({ data: { ...r.data, education: items } }));
      },

      // Projects
      addProject: () => {
        const proj = createProject();
        get()._updateActive(r => ({
          data: { ...r.data, projects: [...r.data.projects, proj] },
        }));
        return proj.id;
      },

      updateProject: (id, field, value) => {
        get()._updateActive(r => ({
          data: {
            ...r.data,
            projects: r.data.projects.map(p =>
              p.id === id ? { ...p, [field]: value } : p
            ),
          },
        }));
      },

      removeProject: (id) => {
        get()._updateActive(r => ({
          data: { ...r.data, projects: r.data.projects.filter(p => p.id !== id) },
        }));
      },

      reorderProjects: (items) => {
        get()._updateActive(r => ({ data: { ...r.data, projects: items } }));
      },

      // Skills
      addSkillCategory: () => {
        const cat = createSkillCategory();
        get()._updateActive(r => ({
          data: { ...r.data, skillCategories: [...r.data.skillCategories, cat] },
        }));
        return cat.id;
      },

      updateSkillCategory: (id, field, value) => {
        get()._updateActive(r => ({
          data: {
            ...r.data,
            skillCategories: r.data.skillCategories.map(c =>
              c.id === id ? { ...c, [field]: value } : c
            ),
          },
        }));
      },

      removeSkillCategory: (id) => {
        get()._updateActive(r => ({
          data: { ...r.data, skillCategories: r.data.skillCategories.filter(c => c.id !== id) },
        }));
      },

      addSkill: (categoryId, skill) => {
        get()._updateActive(r => ({
          data: {
            ...r.data,
            skillCategories: r.data.skillCategories.map(c =>
              c.id === categoryId
                ? { ...c, skills: [...c.skills, { id: nanoid(), name: skill, level: 80 }] }
                : c
            ),
          },
        }));
      },

      updateSkill: (categoryId, skillId, field, value) => {
        get()._updateActive(r => ({
          data: {
            ...r.data,
            skillCategories: r.data.skillCategories.map(c =>
              c.id === categoryId
                ? {
                    ...c,
                    skills: c.skills.map(s =>
                      s.id === skillId ? { ...s, [field]: value } : s
                    ),
                  }
                : c
            ),
          },
        }));
      },

      removeSkill: (categoryId, skillId) => {
        get()._updateActive(r => ({
          data: {
            ...r.data,
            skillCategories: r.data.skillCategories.map(c =>
              c.id === categoryId
                ? { ...c, skills: c.skills.filter(s => s.id !== skillId) }
                : c
            ),
          },
        }));
      },

      // Certifications
      addCertification: () => {
        const cert = createCertification();
        get()._updateActive(r => ({
          data: { ...r.data, certifications: [...r.data.certifications, cert] },
        }));
        return cert.id;
      },

      updateCertification: (id, field, value) => {
        get()._updateActive(r => ({
          data: {
            ...r.data,
            certifications: r.data.certifications.map(c =>
              c.id === id ? { ...c, [field]: value } : c
            ),
          },
        }));
      },

      removeCertification: (id) => {
        get()._updateActive(r => ({
          data: { ...r.data, certifications: r.data.certifications.filter(c => c.id !== id) },
        }));
      },

      // Custom Sections
      addCustomSection: () => {
        const sec = createCustomSection();
        get()._updateActive(r => ({
          data: { ...r.data, customSections: [...r.data.customSections, sec] },
        }));
        return sec.id;
      },

      updateCustomSection: (id, field, value) => {
        get()._updateActive(r => ({
          data: {
            ...r.data,
            customSections: r.data.customSections.map(s =>
              s.id === id ? { ...s, [field]: value } : s
            ),
          },
        }));
      },

      removeCustomSection: (id) => {
        get()._updateActive(r => ({
          data: { ...r.data, customSections: r.data.customSections.filter(s => s.id !== id) },
        }));
      },

      addCustomItem: (sectionId) => {
        const item = createCustomItem();
        get()._updateActive(r => ({
          data: {
            ...r.data,
            customSections: r.data.customSections.map(s =>
              s.id === sectionId ? { ...s, items: [...s.items, item] } : s
            ),
          },
        }));
        return item.id;
      },

      updateCustomItem: (sectionId, itemId, field, value) => {
        get()._updateActive(r => ({
          data: {
            ...r.data,
            customSections: r.data.customSections.map(s =>
              s.id === sectionId
                ? { ...s, items: s.items.map(i => i.id === itemId ? { ...i, [field]: value } : i) }
                : s
            ),
          },
        }));
      },

      removeCustomItem: (sectionId, itemId) => {
        get()._updateActive(r => ({
          data: {
            ...r.data,
            customSections: r.data.customSections.map(s =>
              s.id === sectionId
                ? { ...s, items: s.items.filter(i => i.id !== itemId) }
                : s
            ),
          },
        }));
      },

      // Section order
      setSectionOrder: (order) => {
        get()._updateActive(r => ({ data: { ...r.data, sectionOrder: order } }));
      },

      // Config
      setTemplate: (template) => {
        get()._updateActive(r => ({ config: { ...r.config, template } }));
      },

      setColorTheme: (colorTheme) => {
        get()._updateActive(r => ({ config: { ...r.config, colorTheme } }));
      },

      setDarkVariant: (darkVariant) => {
        get()._updateActive(r => ({ config: { ...r.config, darkVariant } }));
      },

      setFontScale: (fontScale) => {
        get()._updateActive(r => ({ config: { ...r.config, fontScale } }));
      },

      setResumeName: (name) => {
        const { activeResumeId } = get();
        if (activeResumeId) get().renameResume(activeResumeId, name);
      },
    }),
    {
      name: 'resume-forge-resumes',
      version: 1,
    }
  )
);
