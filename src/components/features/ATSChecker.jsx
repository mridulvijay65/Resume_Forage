import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, X, CheckCircle, AlertCircle, Lightbulb, Copy } from 'lucide-react';
import Button from '../ui/Button';
import { useResumeStore } from '../../store/useResumeStore';
import { calculateATSScore, resumeToText } from '../../utils/atsChecker';
import toast from 'react-hot-toast';

export default function ATSChecker({ isOpen, onClose }) {
  const [jobDescription, setJobDescription] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const { getActiveData } = useResumeStore();

  const handleAnalyze = async () => {
    if (!jobDescription.trim()) {
      toast.error('Please paste a job description first');
      return;
    }
    setLoading(true);
    // Simulate brief processing
    await new Promise(r => setTimeout(r, 800));
    const data = getActiveData();
    const resumeText = resumeToText(data);
    const score = calculateATSScore(resumeText, jobDescription);
    setResult(score);
    setLoading(false);
  };

  const scoreColor = result
    ? result.score >= 70 ? '#22c55e'
    : result.score >= 45 ? '#f59e0b'
    : '#ef4444'
    : '#5c7cfa';

  const scoreLabel = result
    ? result.score >= 70 ? 'Great Match!'
    : result.score >= 45 ? 'Moderate Match'
    : 'Low Match'
    : '';

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      className="fixed right-0 top-14 bottom-0 w-full sm:w-96 z-30 glass border-l border-surface-200 dark:border-surface-800 overflow-y-auto"
    >
      <div className="p-5 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-yellow-100 dark:bg-yellow-900/30">
              <Zap className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-surface-900 dark:text-surface-100">ATS Score Checker</h2>
              <p className="text-xs text-surface-400">Match your resume to a job posting</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-400 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Job Description Input */}
        <div>
          <label className="label">Job Description</label>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the full job description here..."
            rows={7}
            className="input-field resize-none text-xs leading-relaxed"
          />
          <p className="text-xs text-surface-400 mt-1">{jobDescription.split(/\s+/).filter(Boolean).length} words</p>
        </div>

        <Button variant="primary" loading={loading} onClick={handleAnalyze} className="w-full">
          {loading ? 'Analyzing...' : 'Analyze Match'}
        </Button>

        {/* Results */}
        <AnimatePresence>
          {result && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              {/* Score Circle */}
              <div className="flex flex-col items-center py-4">
                <div className="relative w-28 h-28">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="8" className="text-surface-200 dark:text-surface-700" />
                    <circle
                      cx="50" cy="50" r="40"
                      fill="none"
                      stroke={scoreColor}
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={`${(result.score / 100) * 251.2} 251.2`}
                      style={{ transition: 'stroke-dasharray 1s ease' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold" style={{ color: scoreColor }}>{result.score}</span>
                    <span className="text-xs text-surface-400">/ 100</span>
                  </div>
                </div>
                <p className="mt-2 text-sm font-semibold" style={{ color: scoreColor }}>{scoreLabel}</p>
              </div>

              {/* Matched Keywords */}
              {result.matched.length > 0 && (
                <div>
                  <p className="label flex items-center gap-1.5 mb-2">
                    <CheckCircle className="w-3.5 h-3.5 text-green-500" /> Matched Keywords ({result.matched.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {result.matched.map(k => (
                      <span key={k} className="badge badge-green text-xs">{k}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Missing Keywords */}
              {result.missing.length > 0 && (
                <div>
                  <p className="label flex items-center gap-1.5 mb-2">
                    <AlertCircle className="w-3.5 h-3.5 text-red-500" /> Missing Keywords ({result.missing.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {result.missing.map(k => (
                      <button
                        key={k}
                        onClick={() => { navigator.clipboard.writeText(k); toast.success(`"${k}" copied!`); }}
                        className="badge badge-red text-xs hover:opacity-80 transition-opacity cursor-pointer"
                        title="Click to copy"
                      >
                        {k}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-surface-400 mt-1.5">Click any keyword to copy it</p>
                </div>
              )}

              {/* Suggestions */}
              {result.suggestions.length > 0 && (
                <div className="bg-brand-50 dark:bg-brand-950/30 rounded-xl p-3 space-y-2">
                  <p className="text-xs font-semibold text-brand-700 dark:text-brand-400 flex items-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5" /> Suggestions to Improve Score
                  </p>
                  {result.suggestions.map((s, i) => (
                    <p key={i} className="text-xs text-brand-600 dark:text-brand-500 flex items-start gap-1.5">
                      <span className="mt-0.5 flex-shrink-0">→</span>
                      {s}
                    </p>
                  ))}
                </div>
              )}

              <Button variant="secondary" size="sm" onClick={() => setResult(null)} className="w-full">
                Clear Results
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
