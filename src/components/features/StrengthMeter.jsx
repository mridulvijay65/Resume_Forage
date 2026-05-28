import { motion } from 'framer-motion';
import { TrendingUp, CheckCircle, AlertCircle } from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { calculateStrength, getStrengthLabel } from '../../utils/strengthMeter';

const colorMap = {
  red:    { bar: '#ef4444', bg: 'bg-red-500',    text: 'text-red-600 dark:text-red-400',    light: 'bg-red-50 dark:bg-red-950/20' },
  orange: { bar: '#f97316', bg: 'bg-orange-500', text: 'text-orange-600 dark:text-orange-400', light: 'bg-orange-50 dark:bg-orange-950/20' },
  yellow: { bar: '#eab308', bg: 'bg-yellow-500', text: 'text-yellow-600 dark:text-yellow-400', light: 'bg-yellow-50 dark:bg-yellow-950/20' },
  green:  { bar: '#22c55e', bg: 'bg-green-500',  text: 'text-green-600 dark:text-green-400',  light: 'bg-green-50 dark:bg-green-950/20' },
};

export default function StrengthMeter() {
  const { getActiveData } = useResumeStore();
  const data = getActiveData();
  const { score, tips, color } = calculateStrength(data);
  const label = getStrengthLabel(score);
  const colors = colorMap[color] || colorMap.red;

  return (
    <div className="card p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className={`w-4 h-4 ${colors.text}`} />
          <p className="text-sm font-semibold text-surface-900 dark:text-surface-100">Resume Strength</p>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`text-sm font-bold ${colors.text}`}>{score}%</span>
          <span className={`text-xs ${colors.text} opacity-70`}>{label}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2.5 bg-surface-100 dark:bg-surface-800 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${colors.bg}`}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>

      {/* Tips */}
      {tips.length > 0 && (
        <div className={`rounded-xl p-3 space-y-1.5 ${colors.light}`}>
          <p className={`text-xs font-semibold ${colors.text} mb-2`}>Next steps to improve:</p>
          {tips.map((tip, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-start gap-1.5"
            >
              <AlertCircle className={`w-3 h-3 flex-shrink-0 mt-0.5 ${colors.text}`} />
              <p className={`text-xs ${colors.text} opacity-90`}>{tip}</p>
            </motion.div>
          ))}
        </div>
      )}

      {score >= 80 && tips.length === 0 && (
        <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
          <CheckCircle className="w-4 h-4" />
          <p className="text-xs font-medium">Excellent! Your resume is well-rounded.</p>
        </div>
      )}
    </div>
  );
}
