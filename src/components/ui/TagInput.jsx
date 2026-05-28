import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export default function TagInput({
  tags = [],
  onAdd,
  onRemove,
  placeholder = 'Add tag...',
  maxTags,
  suggestions = [],
  className = '',
}) {
  const [inputValue, setInputValue] = useState('');
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);

  const filteredSuggestions = suggestions
    .filter(s => s.toLowerCase().includes(inputValue.toLowerCase()) && !tags.some(t => t.name === s || t === s))
    .slice(0, 6);

  const handleKeyDown = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && inputValue.trim()) {
      e.preventDefault();
      addTag(inputValue.trim());
    }
    if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
      const lastTag = tags[tags.length - 1];
      onRemove(typeof lastTag === 'object' ? lastTag.id || lastTag.name : lastTag);
    }
  };

  const addTag = (value) => {
    if (!value) return;
    if (maxTags && tags.length >= maxTags) return;
    const alreadyExists = tags.some(t => (typeof t === 'object' ? t.name : t).toLowerCase() === value.toLowerCase());
    if (!alreadyExists) {
      onAdd(value);
    }
    setInputValue('');
  };

  return (
    <div
      className={`
        relative flex flex-wrap gap-1.5 p-2 rounded-xl border cursor-text
        bg-white dark:bg-surface-900
        transition-all duration-200
        ${focused
          ? 'border-brand-400 dark:border-brand-500 ring-2 ring-brand-400/20'
          : 'border-surface-200 dark:border-surface-700'
        }
        ${className}
      `}
      onClick={() => inputRef.current?.focus()}
    >
      <AnimatePresence>
        {tags.map((tag) => {
          const key   = typeof tag === 'object' ? (tag.id || tag.name) : tag;
          const label = typeof tag === 'object' ? tag.name : tag;
          return (
            <motion.span
              key={key}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              className="tag"
            >
              {label}
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onRemove(key); }}
                className="ml-0.5 text-brand-500 hover:text-brand-700 dark:hover:text-brand-200 transition-colors"
                aria-label={`Remove ${label}`}
              >
                <X className="w-3 h-3" />
              </button>
            </motion.span>
          );
        })}
      </AnimatePresence>

      <input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => { setFocused(false); }}
        placeholder={tags.length === 0 ? placeholder : ''}
        className="flex-1 min-w-[120px] bg-transparent text-sm text-surface-900 dark:text-surface-100 placeholder-surface-400 outline-none py-0.5 px-1"
        disabled={maxTags && tags.length >= maxTags}
      />

      {/* Autocomplete dropdown */}
      <AnimatePresence>
        {focused && inputValue && filteredSuggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute top-full left-0 right-0 mt-1 z-50 bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 rounded-xl shadow-lg overflow-hidden"
          >
            {filteredSuggestions.map((s) => (
              <button
                key={s}
                type="button"
                onMouseDown={(e) => { e.preventDefault(); addTag(s); }}
                className="w-full text-left px-4 py-2 text-sm text-surface-700 dark:text-surface-300 hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors"
              >
                {s}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
