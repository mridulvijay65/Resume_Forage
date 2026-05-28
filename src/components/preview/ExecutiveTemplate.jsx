import { forwardRef } from 'react';
import { Mail, Phone, MapPin, Globe, ExternalLink } from 'lucide-react';
import { LinkedinIcon, GithubIcon } from '../ui/BrandIcons';

/**
 * Executive Template — ATS-friendly, classic black & white, serif headings.
 * Uses Playfair Display for headings, Inter for body.
 */
const ExecutiveTemplate = forwardRef(function ExecutiveTemplate({ data, config }, ref) {
  const { personalInfo: pi, summary, experience, education, projects, skillCategories, certifications, customSections, sectionOrder } = data;
  const color = config?.colorTheme || '#1e293b';
  const fullName = `${pi?.firstName || ''} ${pi?.lastName || ''}`.trim();

  const sectionComponents = {
    summary:        <SummarySection key="summary" summary={summary} color={color} />,
    experience:     experience?.length > 0 && <ExperienceSection key="experience" items={experience} color={color} />,
    education:      education?.length > 0 && <EducationSection key="education" items={education} color={color} />,
    projects:       projects?.length > 0 && <ProjectsSection key="projects" items={projects} color={color} />,
    skills:         skillCategories?.some(c => c.skills?.length > 0) && <SkillsSection key="skills" categories={skillCategories} color={color} />,
    certifications: certifications?.length > 0 && <CertsSection key="certifications" items={certifications} color={color} />,
  };

  const orderedSections = (sectionOrder || Object.keys(sectionComponents))
    .map(k => sectionComponents[k])
    .filter(Boolean);

  const customSectionComponents = (customSections || []).map(s => (
    s.items?.length > 0 && <CustomSection key={s.id} section={s} color={color} />
  )).filter(Boolean);

  return (
    <div
      ref={ref}
      data-resume-preview
      className="bg-white text-gray-900 font-sans"
      style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: '11px',
        lineHeight: '1.5',
        minHeight: '297mm',
        width: '210mm',
        padding: '15mm 18mm',
        boxSizing: 'border-box',
        color: '#1a1a1a',
      }}
    >
      {/* Header */}
      <div style={{ borderBottom: `3px solid ${color}`, paddingBottom: '10px', marginBottom: '14px', textAlign: 'center' }}>
        <h1 style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: '26px',
          fontWeight: '700',
          letterSpacing: '-0.5px',
          color: color,
          marginBottom: '4px',
          lineHeight: '1.2',
        }}>
          {fullName || 'Your Name'}
        </h1>
        {pi?.title && (
          <p style={{ fontSize: '13px', color: '#555', fontWeight: '500', marginBottom: '6px' }}>
            {pi.title}
          </p>
        )}
        <div data-contact-row style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center', fontSize: '10px', color: '#444' }}>
          {pi?.email    && <a href={`mailto:${pi.email}`} style={{ color: 'inherit', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}><Mail size={10} style={{ marginTop: '1.5px' }} /> {pi.email}</a>}
          {pi?.phone    && <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Phone size={10} style={{ marginTop: '1.5px' }} /> {pi.phone}</span>}
          {pi?.location && <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={10} style={{ marginTop: '1.5px' }} /> {pi.location}</span>}
          {pi?.linkedin && <a href={pi.linkedin.startsWith('http') ? pi.linkedin : `https://${pi.linkedin}`} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}><LinkedinIcon size={10} style={{ marginTop: '1.5px' }} /> {pi.linkedin}</a>}
          {pi?.github   && <a href={pi.github.startsWith('http') ? pi.github : `https://${pi.github}`} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}><GithubIcon size={10} style={{ marginTop: '1.5px' }} /> {pi.github}</a>}
          {pi?.portfolio && <a href={pi.portfolio.startsWith('http') ? pi.portfolio : `https://${pi.portfolio}`} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}><Globe size={10} style={{ marginTop: '1.5px' }} /> {pi.portfolio}</a>}
        </div>
      </div>

      {/* Sections */}
      {orderedSections}
      {customSectionComponents}
    </div>
  );
});

// ── Section Header ─────────────────────────────────────────────────
function SectionHeader({ title, color }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
      <h2 style={{
        fontFamily: "'Playfair Display', serif",
        fontSize: '13px',
        fontWeight: '700',
        letterSpacing: '1px',
        textTransform: 'uppercase',
        color: color,
        whiteSpace: 'nowrap',
      }}>
        {title}
      </h2>
      <div style={{ flex: 1, height: '1.5px', background: color, opacity: 0.25 }} />
    </div>
  );
}

function SummarySection({ summary, color }) {
  if (!summary) return null;
  const text = summary.replace(/<[^>]*>/g, '');
  if (!text.trim()) return null;
  return (
    <div style={{ marginBottom: '14px' }}>
      <SectionHeader title="Professional Summary" color={color} />
      <p style={{ color: '#333', lineHeight: '1.6', fontSize: '11.5px' }} dangerouslySetInnerHTML={{ __html: summary }} />
    </div>
  );
}

function ExperienceSection({ items, color }) {
  return (
    <div style={{ marginBottom: '14px' }}>
      <SectionHeader title="Work Experience" color={color} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {items.map(exp => (
          <div key={exp.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ fontWeight: '600', fontSize: '12px', color: '#111' }}>{exp.role}</p>
                <p style={{ color: '#555', fontSize: '11px' }}>{exp.company}</p>
              </div>
              <p style={{ color: '#777', fontSize: '10px', whiteSpace: 'nowrap', marginLeft: '8px' }}>
                {exp.startDate}{exp.startDate && (exp.endDate || exp.current) ? ' – ' : ''}{exp.current ? 'Present' : exp.endDate}
              </p>
            </div>
            {exp.description && (
              <div style={{ marginTop: '3px', color: '#333', lineHeight: '1.5' }} dangerouslySetInnerHTML={{ __html: exp.description.replace(/\n/g, '<br/>') }} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function EducationSection({ items, color }) {
  return (
    <div style={{ marginBottom: '14px' }}>
      <SectionHeader title="Education" color={color} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {items.map(edu => (
          <div key={edu.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <p style={{ fontWeight: '600', fontSize: '12px', color: '#111' }}>{edu.degree}</p>
                <p style={{ color: '#555', fontSize: '11px' }}>{edu.institution}{edu.cgpa ? ` · GPA: ${edu.cgpa}` : ''}</p>
              </div>
              <p style={{ color: '#777', fontSize: '10px', whiteSpace: 'nowrap' }}>
                {edu.startYear}{edu.startYear && edu.endYear ? ' – ' : ''}{edu.endYear}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProjectsSection({ items, color }) {
  return (
    <div style={{ marginBottom: '14px' }}>
      <SectionHeader title="Projects" color={color} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {items.map(proj => (
          <div key={proj.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <p style={{ fontWeight: '600', fontSize: '12px', color: '#111' }}>{proj.title}</p>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {proj.githubUrl && (
                    <a href={proj.githubUrl.startsWith('http') ? proj.githubUrl : `https://${proj.githubUrl}`} target="_blank" rel="noreferrer" style={{ color: color, display: 'flex', alignItems: 'center', textDecoration: 'none', opacity: 0.8 }} title="GitHub Repository">
                      <GithubIcon size={11} style={{ marginTop: '1.5px' }} />
                    </a>
                  )}
                  {proj.liveUrl && (
                    <a href={proj.liveUrl.startsWith('http') ? proj.liveUrl : `https://${proj.liveUrl}`} target="_blank" rel="noreferrer" style={{ color: color, display: 'flex', alignItems: 'center', textDecoration: 'none', opacity: 0.8 }} title="Live Project">
                      <ExternalLink size={11} style={{ marginTop: '1.5px' }} />
                    </a>
                  )}
                </div>
              </div>
            </div>
            {proj.techStack?.length > 0 && (
              <p style={{ color: '#666', fontSize: '10px', fontStyle: 'italic', marginBottom: '2px' }}>
                {proj.techStack.join(' · ')}
              </p>
            )}
            {proj.description && (
              <p style={{ color: '#333', lineHeight: '1.5' }}>{proj.description}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function SkillsSection({ categories, color }) {
  const filled = categories.filter(c => c.skills?.length > 0);
  if (!filled.length) return null;
  return (
    <div style={{ marginBottom: '14px' }}>
      <SectionHeader title="Skills" color={color} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {filled.map(cat => (
          <div key={cat.id} style={{ display: 'flex', gap: '6px' }}>
            <p style={{ fontWeight: '600', color: '#444', minWidth: '90px', fontSize: '11px' }}>{cat.category}:</p>
            <p style={{ color: '#333' }}>{cat.skills.map(s => s.name).join(', ')}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function CertsSection({ items, color }) {
  return (
    <div style={{ marginBottom: '14px' }}>
      <SectionHeader title="Certifications & Achievements" color={color} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {items.map(cert => (
          <div key={cert.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                {cert.credentialUrl ? (
                  <a href={cert.credentialUrl.startsWith('http') ? cert.credentialUrl : `https://${cert.credentialUrl}`} target="_blank" rel="noreferrer" style={{ fontWeight: '600', fontSize: '11px', color: '#111', textDecoration: 'none' }}>
                    {cert.title}
                  </a>
                ) : (
                  <span style={{ fontWeight: '600', fontSize: '11px', color: '#111' }}>{cert.title}</span>
                )}
                {cert.issuer && <span style={{ color: '#555' }}> · {cert.issuer}</span>}
              </div>
              {cert.date && <span style={{ color: '#777', fontSize: '10px' }}>{cert.date}</span>}
            </div>
            {cert.description && (
              <p style={{ color: '#333', lineHeight: '1.5', marginTop: '3px' }}>{cert.description}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function CustomSection({ section, color }) {
  return (
    <div style={{ marginBottom: '14px' }}>
      <SectionHeader title={section.name} color={color} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {section.items.map(item => (
          <div key={item.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <p style={{ fontWeight: '600', fontSize: '11px' }}>{item.title}</p>
              {item.date && <p style={{ color: '#777', fontSize: '10px' }}>{item.date}</p>}
            </div>
            {item.subtitle && <p style={{ color: '#666', fontSize: '10px' }}>{item.subtitle}</p>}
            {item.description && <p style={{ color: '#333', lineHeight: '1.5', marginTop: '2px' }}>{item.description}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

export default ExecutiveTemplate;
