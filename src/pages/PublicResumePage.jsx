import { useParams, Link } from 'react-router-dom';
import { useResumeStore } from '../store/useResumeStore';
import ResumePreview from '../components/preview/ResumePreview';
import { FileText, ArrowLeft } from 'lucide-react';

export default function PublicResumePage() {
  const { shareId } = useParams();
  const { resumes } = useResumeStore();

  // Find resume by shareId from localStorage
  const resume = resumes.find(r => r.shareId === shareId);

  if (!resume) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-surface-50 dark:bg-surface-950">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #5c7cfa, #d946c0)' }}>
          <FileText className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-100">Resume Not Found</h1>
        <p className="text-surface-400 text-sm">This resume may have been deleted or the link is invalid.</p>
        <Link to="/" className="btn-primary btn text-sm px-6 py-2.5">
          <ArrowLeft className="w-4 h-4" />
          Create Your Own Resume
        </Link>
      </div>
    );
  }

  const fullName = `${resume.data?.personalInfo?.firstName || ''} ${resume.data?.personalInfo?.lastName || ''}`.trim();

  return (
    <div className="min-h-screen bg-surface-100 dark:bg-surface-950">
      {/* Banner */}
      <div className="bg-gradient-brand py-3 px-6 text-center">
        <p className="text-white text-sm font-medium">
          ✨ Made with <strong>ResumeForge</strong> — Build your free resume at{' '}
          <Link to="/" className="underline hover:opacity-80">ResumeForge</Link>
        </p>
      </div>

      {/* Header */}
      <header className="bg-white dark:bg-surface-900 border-b border-surface-200 dark:border-surface-800 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-surface-900 dark:text-surface-100">{fullName || resume.name}</h1>
            {resume.data?.personalInfo?.title && (
              <p className="text-sm text-surface-400">{resume.data.personalInfo.title}</p>
            )}
          </div>
          <Link to="/" className="btn btn-secondary btn-sm">
            Create Mine →
          </Link>
        </div>
      </header>

      {/* Resume */}
      <main className="max-w-4xl mx-auto py-8 px-4">
        <div className="shadow-2xl rounded-xl overflow-hidden">
          <ResumePreview data={resume.data} config={resume.config} scale={1} />
        </div>
      </main>
    </div>
  );
}
