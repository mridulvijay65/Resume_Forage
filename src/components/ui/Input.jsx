import { forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle } from 'lucide-react';

const Input = forwardRef(function Input(
  {
    label,
    error,
    hint,
    leftIcon,
    rightIcon,
    className = '',
    containerClassName = '',
    maxLength,
    showCount = false,
    value,
    ...props
  },
  ref
) {
  const charCount = typeof value === 'string' ? value.length : 0;

  return (
    <div className={`flex flex-col gap-1 ${containerClassName}`}>
      {label && (
        <label className="label">
          {label}
          {maxLength && showCount && (
            <span className={`ml-auto font-normal normal-case tracking-normal text-xs ${
              charCount > maxLength * 0.9 ? 'text-red-500' : 'text-surface-400'
            }`}>
              {charCount}/{maxLength}
            </span>
          )}
        </label>
      )}

      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400 pointer-events-none">
            {leftIcon}
          </div>
        )}

        <input
          ref={ref}
          value={value}
          maxLength={maxLength}
          className={`
            input-field
            ${leftIcon  ? 'pl-9'  : ''}
            ${rightIcon ? 'pr-9'  : ''}
            ${error     ? 'error' : ''}
            ${className}
          `}
          {...props}
        />

        {rightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400">
            {rightIcon}
          </div>
        )}
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex items-center gap-1 text-xs text-red-500"
          >
            <AlertCircle className="w-3 h-3 flex-shrink-0" />
            {error}
          </motion.p>
        )}
        {!error && hint && (
          <p className="text-xs text-surface-400">{hint}</p>
        )}
      </AnimatePresence>
    </div>
  );
});

export default Input;


export function Textarea({ label, error, hint, maxLength, showCount = false, value, className = '', containerClassName = '', ...props }) {
  const charCount = typeof value === 'string' ? value.length : 0;
  const wordCount = typeof value === 'string' ? value.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length : 0;

  return (
    <div className={`flex flex-col gap-1 ${containerClassName}`}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="label">{label}</label>
          {showCount && (
            <span className={`text-xs ${
              maxLength && charCount > maxLength * 0.9 ? 'text-red-500' : 'text-surface-400'
            }`}>
              {wordCount} words{maxLength ? ` · ${charCount}/${maxLength}` : ''}
            </span>
          )}
        </div>
      )}

      <textarea
        value={value}
        maxLength={maxLength}
        className={`
          input-field resize-none
          ${error ? 'error' : ''}
          ${className}
        `}
        {...props}
      />

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex items-center gap-1 text-xs text-red-500"
          >
            <AlertCircle className="w-3 h-3 flex-shrink-0" />
            {error}
          </motion.p>
        )}
        {!error && hint && (
          <p className="text-xs text-surface-400">{hint}</p>
        )}
      </AnimatePresence>
    </div>
  );
}
