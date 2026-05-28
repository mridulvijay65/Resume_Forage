import { forwardRef } from 'react';
import { Mail, Phone, MapPin, Globe, ExternalLink } from 'lucide-react';
import { LinkedinIcon, GithubIcon } from '../ui/BrandIcons';

/**
 * Modern Template — Two-column layout with colorful sidebar, profile photo,
 * skill progress bars. Uses Poppins headings.
 */
const ModernTemplate = forwardRef(function ModernTemplate({ data, config }, ref) {
  const { personalInfo: pi, summary, experience, education, projects, skillCategories, certifications, customSections, sectionOrder } = data;
  const color = config?.colorTheme || '#5c7cfa';
  const isDark = config?.darkVariant || false;

  const fullName = `${pi?.firstName || ''} ${pi?.lastName || ''}`.trim();

  const bgMain = isDark ? '#1e293b' : '#ffffff';
  const bgSidebar = color;
  const textMain = isDark ? '#f1f5f9' : '#1a1a1a';
  const textSub = isDark ? '#94a3b8' : '#555555';

  return (
    <div
      ref={ref}
      data-resume-preview
      style={{
        fontFamily: "'Poppins', sans-serif",
        fontSize: '10.5px',
        display: 'flex',
        minHeight: '297mm',
        width: '210mm',
        backgroundColor: bgMain,
        color: textMain,
        boxSizing: 'border-box',
      }}
    >
      {/* ── Sidebar ──────────────────────────────────────────────── */}
      <div style={{
        width: '68mm',
        backgroundColor: bgSidebar,
        padding: '18px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        flexShrink: 0,
      }}>
        {/* Photo */}
        {pi?.photo ? (
          <div style={{ textAlign: 'center' }}>
            <img
              src={pi.photo}
              alt={fullName}
              style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '3px solid rgba(255,255,255,0.4)', margin: '0 auto', display: 'block' }}
            />
          </div>
        ) : (
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '28px' }}>👤</span>
          </div>
        )}

        {/* Name & Title */}
        <div style={{ textAlign: 'center', color: '#fff' }}>
          <h1 style={{ fontWeight: '700', fontSize: '16px', lineHeight: '1.2', marginBottom: '4px' }}>{fullName || 'Your Name'}</h1>
          {pi?.title && <p style={{ fontSize: '10px', opacity: 0.85, fontWeight: '500' }}>{pi.title}</p>}
        </div>

        {/* Contact */}
        <SidebarSection title="Contact" color={color}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {pi?.email    && <SidebarContactItem icon={<Mail size={11} />} text={pi.email} link={`mailto:${pi.email}`} />}
            {pi?.phone    && <SidebarContactItem icon={<Phone size={11} />} text={pi.phone} />}
            {pi?.location && <SidebarContactItem icon={<MapPin size={11} />} text={pi.location} />}
            {pi?.linkedin && <SidebarContactItem icon={<LinkedinIcon size={11} />} text={pi.linkedin} link={pi.linkedin.startsWith('http') ? pi.linkedin : `https://${pi.linkedin}`} />}
            {pi?.github   && <SidebarContactItem icon={<GithubIcon size={11} />} text={pi.github} link={pi.github.startsWith('http') ? pi.github : `https://${pi.github}`} />}
            {pi?.portfolio && <SidebarContactItem icon={<Globe size={11} />} text={pi.portfolio} link={pi.portfolio.startsWith('http') ? pi.portfolio : `https://${pi.portfolio}`} />}
          </div>
        </SidebarSection>

        {/* Skills */}
        {skillCategories?.some(c => c.skills?.length > 0) && (
          <SidebarSection title="Skills" color={color}>
            {skillCategories.filter(c => c.skills?.length > 0).map(cat => (
              <div key={cat.id} style={{ marginBottom: '8px' }}>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '9px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>
                  {cat.category}
                </p>
                {cat.skills.map(skill => (
                  <div key={skill.id} style={{ marginBottom: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5px' }}>
                      <p style={{ color: '#fff', fontSize: '10px' }}>{skill.name}</p>
                    </div>
                    <div style={{ height: '3px', background: 'rgba(255,255,255,0.2)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${skill.level || 80}%`, background: 'rgba(255,255,255,0.85)', borderRadius: '2px' }} />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </SidebarSection>
        )}

        {/* Certifications */}
        {certifications?.length > 0 && (
          <SidebarSection title="Certifications" color={color}>
            {certifications.map(cert => (
              <div key={cert.id} style={{ marginBottom: '8px' }}>
                {cert.credentialUrl ? (
                  <a href={cert.credentialUrl.startsWith('http') ? cert.credentialUrl : `https://${cert.credentialUrl}`} target="_blank" rel="noreferrer" style={{ color: '#fff', fontSize: '10px', fontWeight: '600', lineHeight: '1.2', marginBottom: '2px', textDecoration: 'none', display: 'block' }}>
                    {cert.title}
                  </a>
                ) : (
                  <p style={{ color: '#fff', fontSize: '10px', fontWeight: '600', lineHeight: '1.2', marginBottom: '2px' }}>{cert.title}</p>
                )}
                {cert.issuer && <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '9px', marginBottom: '1px' }}>{cert.issuer}</p>}
                {cert.date   && <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '9px', marginBottom: '2px' }}>{cert.date}</p>}
                {cert.description && <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '8.5px', lineHeight: '1.4', marginTop: '2px' }}>{cert.description}</p>}
              </div>
            ))}
          </SidebarSection>
        )}
      </div>

      {/* ── Main Content ──────────────────────────────────────────── */}
      <div style={{ flex: 1, padding: '18px 16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Summary */}
        {summary && (
          <MainSection title="Profile" color={color} textMain={textMain} textSub={textSub} isDark={isDark}>
            <p style={{ color: textSub, lineHeight: '1.6', fontSize: '11px' }} dangerouslySetInnerHTML={{ __html: summary }} />
          </MainSection>
        )}

        {/* Experience */}
        {experience?.length > 0 && (
          <MainSection title="Experience" color={color} textMain={textMain} textSub={textSub} isDark={isDark}>
            {experience.map(exp => (
              <div key={exp.id} style={{ marginBottom: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <p style={{ fontWeight: '600', fontSize: '11px', color: textMain }}>{exp.role}</p>
                    <p style={{ color: color, fontSize: '10px', fontWeight: '600' }}>{exp.company}</p>
                  </div>
                  <p style={{ color: textSub, fontSize: '9.5px', whiteSpace: 'nowrap' }}>
                    {exp.startDate}{exp.startDate && (exp.endDate || exp.current) ? ' – ' : ''}{exp.current ? 'Present' : exp.endDate}
                  </p>
                </div>
                {exp.description && (
                  <div style={{ marginTop: '3px', color: textSub, lineHeight: '1.5' }} dangerouslySetInnerHTML={{ __html: exp.description.replace(/\n/g, '<br/>') }} />
                )}
              </div>
            ))}
          </MainSection>
        )}

        {/* Education */}
        {education?.length > 0 && (
          <MainSection title="Education" color={color} textMain={textMain} textSub={textSub} isDark={isDark}>
            {education.map(edu => (
              <div key={edu.id} style={{ marginBottom: '7px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <p style={{ fontWeight: '600', fontSize: '11px', color: textMain }}>{edu.degree}</p>
                    <p style={{ color: textSub, fontSize: '10px' }}>{edu.institution}{edu.cgpa ? ` · ${edu.cgpa}` : ''}</p>
                  </div>
                  <p style={{ color: textSub, fontSize: '9.5px' }}>{edu.startYear}{edu.startYear && edu.endYear ? '–' : ''}{edu.endYear}</p>
                </div>
              </div>
            ))}
          </MainSection>
        )}

        {/* Projects */}
        {projects?.length > 0 && (
          <MainSection title="Projects" color={color} textMain={textMain} textSub={textSub} isDark={isDark}>
            {projects.map(proj => (
              <div key={proj.id} style={{ marginBottom: '9px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <p style={{ fontWeight: '600', fontSize: '11px', color: textMain }}>{proj.title}</p>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {proj.githubUrl && (
                    <a href={proj.githubUrl.startsWith('http') ? proj.githubUrl : `https://${proj.githubUrl}`} target="_blank" rel="noreferrer" style={{ color: textSub, display: 'flex', alignItems: 'center', textDecoration: 'none', opacity: 0.8 }} title="GitHub Repository">
                      <GithubIcon size={10} style={{ marginTop: '1.5px' }} />
                    </a>
                  )}
                  {proj.liveUrl && (
                    <a href={proj.liveUrl.startsWith('http') ? proj.liveUrl : `https://${proj.liveUrl}`} target="_blank" rel="noreferrer" style={{ color: textSub, display: 'flex', alignItems: 'center', textDecoration: 'none', opacity: 0.8 }} title="Live Project">
                      <ExternalLink size={10} style={{ marginTop: '1.5px' }} />
                    </a>
                  )}
                </div>
              </div>
                {proj.techStack?.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px', margin: '3px 0' }}>
                    {proj.techStack.map(t => (
                      <span key={t} style={{ padding: '1px 6px', borderRadius: '20px', background: `${color}22`, color: color, fontSize: '9px', fontWeight: '500' }}>{t}</span>
                    ))}
                  </div>
                )}
                {proj.description && <p style={{ color: textSub, lineHeight: '1.5', fontSize: '10px' }}>{proj.description}</p>}
              </div>
            ))}
          </MainSection>
        )}

        {/* Custom Sections */}
        {(customSections || []).filter(s => s.items?.length > 0).map(section => (
          <MainSection key={section.id} title={section.name} color={color} textMain={textMain} textSub={textSub} isDark={isDark}>
            {section.items.map(item => (
              <div key={item.id} style={{ marginBottom: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <p style={{ fontWeight: '600', fontSize: '11px', color: textMain }}>{item.title}</p>
                  {item.date && <p style={{ color: textSub, fontSize: '9.5px' }}>{item.date}</p>}
                </div>
                {item.subtitle && <p style={{ color: textSub, fontSize: '10px' }}>{item.subtitle}</p>}
                {item.description && <p style={{ color: textSub, lineHeight: '1.5', marginTop: '2px' }}>{item.description}</p>}
              </div>
            ))}
          </MainSection>
        ))}
      </div>
    </div>
  );
});

function SidebarSection({ title, children }) {
  return (
    <div>
      <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '9px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: '3px' }}>
        {title}
      </p>
      {children}
    </div>
  );
}

function SidebarContactItem({ icon, text, link }) {
  const content = link ? (
    <a href={link} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>{text}</a>
  ) : text;
  
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '5px' }}>
      <span style={{ color: 'rgba(255,255,255,0.6)', flexShrink: 0, fontSize: '9px', marginTop: '1px' }}>{icon}</span>
      <span style={{ color: '#fff', fontSize: '9.5px', wordBreak: 'break-all', lineHeight: '1.4' }}>{content}</span>
    </div>
  );
}

function MainSection({ title, color, textMain, textSub, isDark, children }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <div style={{ width: '3px', height: '14px', backgroundColor: color, borderRadius: '2px' }} />
        <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: '700', fontSize: '12px', color: textMain, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}

export default ModernTemplate;
