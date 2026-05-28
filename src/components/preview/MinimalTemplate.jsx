import { forwardRef } from 'react';
import { ExternalLink } from 'lucide-react';
import { GithubIcon } from '../ui/BrandIcons';

/**
 * Minimal Template — Ultra-clean, lots of whitespace, Inter/light weight.
 * Accent line under name, subtle section dividers.
 */
const MinimalTemplate = forwardRef(function MinimalTemplate({ data, config }, ref) {
  const { personalInfo: pi, summary, experience, education, projects, skillCategories, certifications, customSections, sectionOrder } = data;
  const color = config?.colorTheme || '#334155';
  const isDark = config?.darkVariant || false;

  const fullName = `${pi?.firstName || ''} ${pi?.lastName || ''}`.trim();
  const bg      = isDark ? '#0f172a' : '#ffffff';
  const textPrimary = isDark ? '#f1f5f9' : '#111827';
  const textSecondary = isDark ? '#94a3b8' : '#6b7280';
  const dividerColor = isDark ? '#1e293b' : '#e5e7eb';

  return (
    <div
      ref={ref}
      data-resume-preview
      style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: '10.5px',
        minHeight: '297mm',
        width: '210mm',
        padding: '18mm 22mm',
        backgroundColor: bg,
        color: textPrimary,
        boxSizing: 'border-box',
        lineHeight: '1.6',
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{
          fontFamily: "'Inter', sans-serif",
          fontWeight: '700',
          fontSize: '28px',
          letterSpacing: '-0.8px',
          color: textPrimary,
          marginBottom: '3px',
          lineHeight: '1.1',
        }}>
          {fullName || 'Your Name'}
        </h1>
        {pi?.title && (
          <p style={{ fontSize: '13px', color: color, fontWeight: '500', marginBottom: '10px' }}>
            {pi.title}
          </p>
        )}
        {/* Accent line */}
        <div style={{ height: '2px', width: '40px', backgroundColor: color, borderRadius: '1px', marginBottom: '10px' }} />
        <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: '16px', rowGap: '2px', fontSize: '10px', color: textSecondary }}>
          {pi?.email    && <a href={`mailto:${pi.email}`} style={{ color: 'inherit', textDecoration: 'none' }}>{pi.email}</a>}
          {pi?.phone    && <span>{pi.phone}</span>}
          {pi?.location && <span>{pi.location}</span>}
          {pi?.linkedin && <a href={pi.linkedin.startsWith('http') ? pi.linkedin : `https://${pi.linkedin}`} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>{pi.linkedin}</a>}
          {pi?.github   && <a href={pi.github.startsWith('http') ? pi.github : `https://${pi.github}`} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>{pi.github}</a>}
          {pi?.portfolio && <a href={pi.portfolio.startsWith('http') ? pi.portfolio : `https://${pi.portfolio}`} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>{pi.portfolio}</a>}
        </div>
      </div>

      {/* Summary */}
      {summary && (
        <>
          <MinSection color={dividerColor} />
          <div style={{ marginBottom: '16px' }}>
            <p style={{ color: textSecondary, lineHeight: '1.7', fontWeight: '300', fontSize: '11px' }} dangerouslySetInnerHTML={{ __html: summary }} />
          </div>
        </>
      )}

      {/* Experience */}
      {experience?.length > 0 && (
        <>
          <MinSection color={dividerColor} />
          <MinSectionHeader title="Experience" color={color} />
          {experience.map(exp => (
            <div key={exp.id} style={{ marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <p style={{ fontWeight: '600', fontSize: '11px', color: textPrimary }}>{exp.role}</p>
                <p style={{ color: textSecondary, fontSize: '9.5px' }}>
                  {exp.startDate}{exp.startDate && (exp.endDate || exp.current) ? ' – ' : ''}{exp.current ? 'Present' : exp.endDate}
                </p>
              </div>
              <p style={{ color: color, fontSize: '10px', fontWeight: '500', marginBottom: '3px' }}>{exp.company}</p>
              {exp.description && <div style={{ color: textSecondary, lineHeight: '1.6', fontWeight: '300' }} dangerouslySetInnerHTML={{ __html: exp.description.replace(/\n/g, '<br/>') }} />}
            </div>
          ))}
        </>
      )}

      {/* Education */}
      {education?.length > 0 && (
        <>
          <MinSection color={dividerColor} />
          <MinSectionHeader title="Education" color={color} />
          {education.map(edu => (
            <div key={edu.id} style={{ marginBottom: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <p style={{ fontWeight: '600', fontSize: '11px' }}>{edu.degree}</p>
                <p style={{ color: textSecondary, fontSize: '9.5px' }}>{edu.startYear}{edu.startYear && edu.endYear ? '–' : ''}{edu.endYear}</p>
              </div>
              <p style={{ color: textSecondary, fontSize: '10px' }}>{edu.institution}{edu.cgpa ? ` · GPA ${edu.cgpa}` : ''}</p>
            </div>
          ))}
        </>
      )}

      {/* Projects */}
      {projects?.length > 0 && (
        <>
          <MinSection color={dividerColor} />
          <MinSectionHeader title="Projects" color={color} />
          {projects.map(proj => (
            <div key={proj.id} style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <p style={{ fontWeight: '600', fontSize: '11px' }}>{proj.title}</p>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {proj.githubUrl && (
                      <a href={proj.githubUrl.startsWith('http') ? proj.githubUrl : `https://${proj.githubUrl}`} target="_blank" rel="noreferrer" style={{ color: color, display: 'flex', alignItems: 'center', textDecoration: 'none', opacity: 0.8 }} title="GitHub Repository">
                        <GithubIcon size={10} style={{ marginTop: '1.5px' }} />
                      </a>
                    )}
                    {proj.liveUrl && (
                      <a href={proj.liveUrl.startsWith('http') ? proj.liveUrl : `https://${proj.liveUrl}`} target="_blank" rel="noreferrer" style={{ color: color, display: 'flex', alignItems: 'center', textDecoration: 'none', opacity: 0.8 }} title="Live Project">
                        <ExternalLink size={10} style={{ marginTop: '1.5px' }} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
              {proj.techStack?.length > 0 && (
                <p style={{ color: textSecondary, fontSize: '9.5px', fontStyle: 'italic', marginBottom: '2px' }}>{proj.techStack.join(' · ')}</p>
              )}
              {proj.description && <p style={{ color: textSecondary, lineHeight: '1.6', fontWeight: '300' }}>{proj.description}</p>}
            </div>
          ))}
        </>
      )}

      {/* Skills */}
      {skillCategories?.some(c => c.skills?.length > 0) && (
        <>
          <MinSection color={dividerColor} />
          <MinSectionHeader title="Skills" color={color} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            {skillCategories.filter(c => c.skills?.length > 0).map(cat => (
              <div key={cat.id} style={{ display: 'flex', gap: '6px' }}>
                <p style={{ fontWeight: '500', color: textPrimary, minWidth: '80px', fontSize: '10.5px' }}>{cat.category}</p>
                <p style={{ color: textSecondary, fontWeight: '300' }}>{cat.skills.map(s => s.name).join(', ')}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Certifications */}
      {certifications?.length > 0 && (
        <>
          <MinSection color={dividerColor} />
          <MinSectionHeader title="Certifications" color={color} />
          {certifications.map(cert => (
            <div key={cert.id} style={{ marginBottom: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                <div>
                  {cert.credentialUrl ? (
                    <a href={cert.credentialUrl.startsWith('http') ? cert.credentialUrl : `https://${cert.credentialUrl}`} target="_blank" rel="noreferrer" style={{ fontWeight: '500', fontSize: '10.5px', color: textPrimary, textDecoration: 'none' }}>
                      {cert.title}
                    </a>
                  ) : (
                    <span style={{ fontWeight: '500', fontSize: '10.5px' }}>{cert.title}</span>
                  )}
                  {cert.issuer && <span style={{ color: textSecondary }}> · {cert.issuer}</span>}
                </div>
                {cert.date && <span style={{ color: textSecondary, fontSize: '9.5px' }}>{cert.date}</span>}
              </div>
              {cert.description && (
                <p style={{ color: textSecondary, lineHeight: '1.6', fontWeight: '300', marginTop: '2px' }}>{cert.description}</p>
              )}
            </div>
          ))}
        </>
      )}

      {/* Custom Sections */}
      {(customSections || []).filter(s => s.items?.length > 0).map(section => (
        <div key={section.id}>
          <MinSection color={dividerColor} />
          <MinSectionHeader title={section.name} color={color} />
          {section.items.map(item => (
            <div key={item.id} style={{ marginBottom: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <p style={{ fontWeight: '500', fontSize: '10.5px' }}>{item.title}</p>
                {item.date && <p style={{ color: textSecondary, fontSize: '9.5px' }}>{item.date}</p>}
              </div>
              {item.subtitle && <p style={{ color: textSecondary, fontSize: '10px' }}>{item.subtitle}</p>}
              {item.description && <p style={{ color: textSecondary, lineHeight: '1.6', fontWeight: '300', marginTop: '2px' }}>{item.description}</p>}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
});

function MinSection({ color }) {
  return <div style={{ height: '1px', backgroundColor: color, margin: '12px 0' }} />;
}

function MinSectionHeader({ title, color }) {
  return (
    <p style={{
      fontWeight: '700',
      fontSize: '10px',
      textTransform: 'uppercase',
      letterSpacing: '1.5px',
      color: color,
      marginBottom: '8px',
    }}>
      {title}
    </p>
  );
}

export default MinimalTemplate;
