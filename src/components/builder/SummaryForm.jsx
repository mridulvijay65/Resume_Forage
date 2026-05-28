import { useRef, useEffect, useState } from 'react';
import { useResumeStore } from '../../store/useResumeStore';

const MAX_CHARS = 600;

export default function SummaryForm() {
  const { getActiveData, updateSummary } = useResumeStore();
  const data = getActiveData();
  const editorRef = useRef(null);

  const [activeFormats, setActiveFormats] = useState({
    bold: false,
    italic: false,
    underline: false,
  });

  const updateFormats = () => {
    // document.queryCommandState is the native way to check if a format is applied at the current cursor position
    setActiveFormats({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
    });
  };

  const sanitizeRichText = (htmlString) => {
    if (!htmlString) return '';
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlString;
    const allEls = tempDiv.getElementsByTagName('*');
    for (let el of allEls) {
      el.style.fontSize = '';
      el.style.fontFamily = '';
      el.style.color = '';
      el.style.backgroundColor = '';
      el.style.lineHeight = '';
      el.style.margin = '';
      el.style.padding = '';
      if (el.getAttribute('style') === '') el.removeAttribute('style');
      el.removeAttribute('class');
      el.removeAttribute('id');
    }
    return tempDiv.innerHTML;
  };

  // Sync content when switching resumes
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== data.summary) {
      const cleanHtml = sanitizeRichText(data.summary || '');
      editorRef.current.innerHTML = cleanHtml;
      if (cleanHtml !== data.summary) {
        updateSummary(cleanHtml);
      }
    }
  }, [data.summary, updateSummary]);

  const execCmd = (cmd, value = null) => {
    document.execCommand(cmd, false, value);
    editorRef.current?.focus();
    handleChange();
    updateFormats();
  };

  const handleChange = () => {
    const rawHtml = editorRef.current?.innerHTML || '';
    const cleanHtml = sanitizeRichText(rawHtml);
    const text = editorRef.current?.innerText || '';
    if (text.length <= MAX_CHARS) {
      updateSummary(cleanHtml);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      execCmd('insertText', '  ');
    }
    // Some formats change implicitly on certain keystrokes (like enter/backspace)
    setTimeout(updateFormats, 10);
  };

  const handleKeyUp = () => {
    updateFormats();
  };

  const handleMouseUp = () => {
    updateFormats();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    // Get plain text from clipboard, stripping all messy HTML styles (colors, fonts, etc.)
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
  };

  const wordCount = (data.summary || '').replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length;
  const charCount = (data.summary || '').replace(/<[^>]*>/g, '').length;

  const ToolbarBtn = ({ cmd, value, label, active }) => (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); execCmd(cmd, value); }}
      className={`
        w-7 h-7 rounded flex items-center justify-center text-sm font-medium transition-all
        ${active
          ? 'bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300'
          : 'hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-600 dark:text-surface-400'
        }
      `}
      title={label}
    >
      {label}
    </button>
  );

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex items-center gap-1 p-1.5 bg-surface-50 dark:bg-surface-800 rounded-xl border border-surface-200 dark:border-surface-700">
        <ToolbarBtn cmd="bold"          label="B" active={activeFormats.bold} />
        <ToolbarBtn cmd="italic"        label="I" active={activeFormats.italic} />
        <ToolbarBtn cmd="underline"     label="U" active={activeFormats.underline} />
      </div>

      {/* Editor */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleChange}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onMouseUp={handleMouseUp}
        onPaste={handlePaste}
        data-placeholder="Write a compelling professional summary that highlights your key skills, years of experience, and what makes you unique as a candidate..."
        className={`
          min-h-[140px] p-4 rounded-xl border text-sm leading-relaxed
          bg-white dark:bg-surface-900
          text-surface-900 dark:text-surface-100
          border-surface-200 dark:border-surface-700
          focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-400/20
          [&[data-placeholder]:empty::before]:content-[attr(data-placeholder)]
          [&[data-placeholder]:empty::before]:text-surface-400
          [&[data-placeholder]:empty::before]:pointer-events-none
          transition-all duration-200
        `}
        style={{ wordBreak: 'break-word' }}
      />

      {/* Stats */}
      <div className="flex items-center justify-between text-xs text-surface-400">
        <span>
          {wordCount < 30 && <span className="text-orange-500">✗ Too short — aim for 50+ words</span>}
          {wordCount >= 30 && wordCount < 50 && <span className="text-yellow-500">⚠ Almost there — add more detail</span>}
          {wordCount >= 50 && <span className="text-green-500">✓ Great length!</span>}
        </span>
        <span className={charCount > MAX_CHARS * 0.9 ? 'text-red-500' : ''}>
          {wordCount} words · {charCount}/{MAX_CHARS} chars
        </span>
      </div>

      {/* Tips */}
      <div className="bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-900 rounded-xl p-3">
        <p className="text-xs font-semibold text-brand-700 dark:text-brand-400 mb-1.5">💡 Writing Tips</p>
        <ul className="text-xs text-brand-600 dark:text-brand-500 space-y-1 list-disc list-inside">
          <li>Start with your years of experience and core expertise</li>
          <li>Mention 2-3 key technical skills relevant to your target role</li>
          <li>Include a quantified achievement (e.g., "built apps used by 10K+ users")</li>
          <li>End with what you're looking for / what you bring to the team</li>
        </ul>
      </div>
    </div>
  );
}
