/**
 * Reusable date/year dropdown components.
 * MonthYearPicker  — outputs "Jan 2024"  (used for Experience, Certifications)
 * YearPicker       — outputs "2024"       (used for Education start/end year)
 */

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const currentYear = new Date().getFullYear();

// Years from 1970 to currentYear + 3
const YEARS = Array.from(
  { length: currentYear - 1970 + 4 },
  (_, i) => currentYear + 3 - i
);

// Education years: 1970 to currentYear + 6
const EDU_YEARS = Array.from(
  { length: currentYear - 1970 + 7 },
  (_, i) => currentYear + 6 - i
);

const selectStyle = `
  input-field py-2 !pl-2 !pr-5 !text-xs appearance-none bg-no-repeat cursor-pointer
  bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")]
  bg-[right_4px_center]
`;

/**
 * Parses "Jan 2024" → { month: 'Jan', year: '2024' }
 * Parses "2024"     → { month: '',    year: '2024' }
 * Parses "Jan"      → { month: 'Jan', year: '' }
 * Parses ""         → { month: '',    year: ''     }
 */
function parseMonthYear(value = '') {
  const parts = value.trim().split(' ').filter(Boolean);
  if (parts.length === 2) {
    return { month: parts[0], year: parts[1] };
  }
  if (parts.length === 1) {
    if (MONTHS.includes(parts[0])) return { month: parts[0], year: '' };
    return { month: '', year: parts[0] };
  }
  return { month: '', year: '' };
}

/**
 * MonthYearPicker
 * value    — "Jan 2024" string
 * onChange — called with the new "Jan 2024" string
 * label    — optional label above the pickers
 * allowPresent — adds a "Present" option to replace month+year
 */
export function MonthYearPicker({ value = '', onChange, label, allowPresent = false, className = '' }) {
  const isPresent = value === 'Present';
  const { month, year } = isPresent ? { month: '', year: '' } : parseMonthYear(value);

  const emit = (m, y) => {
    const newVal = [m, y].filter(Boolean).join(' ');
    onChange(newVal);
  };

  if (allowPresent && isPresent) {
    return (
      <div className={`flex flex-col gap-1 ${className}`}>
        {label && <label className="label">{label}</label>}
        <select
          value="Present"
          onChange={(e) => {
            if (e.target.value !== 'Present') onChange('');
            else onChange('Present');
          }}
          className={selectStyle}
        >
          <option value="">Select date...</option>
          <option value="Present">Present</option>
        </select>
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && <label className="label">{label}</label>}
      <div className="flex gap-1.5">
        {/* Month */}
        <select
          value={month}
          onChange={(e) => emit(e.target.value, year)}
          className={`${selectStyle} flex-1`}
        >
          <option value="">Month</option>
          {MONTHS.map(m => (
            <option key={m} value={m}>{m}</option>
          ))}
          {allowPresent && <option value="__present__">Present</option>}
        </select>

        {/* Year */}
        <select
          value={year}
          onChange={(e) => emit(month, e.target.value)}
          className={`${selectStyle} flex-1`}
        >
          <option value="">Year</option>
          {YEARS.map(y => (
            <option key={y} value={String(y)}>{y}</option>
          ))}
        </select>
      </div>
    </div>
  );
}

/**
 * EndDatePicker
 * Combines a MonthYearPicker with a "Currently working here" checkbox
 * that switches the value to/from "Present".
 */
export function EndDatePicker({ value = '', onChange, isCurrent = false, onCurrentChange, label = 'End Date', className = '' }) {
  const { month, year } = parseMonthYear(value);

  const emit = (m, y) => {
    const newVal = [m, y].filter(Boolean).join(' ');
    onChange(newVal);
  };

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && <label className="label">{label}</label>}
      {isCurrent ? (
        <div className="input-field flex items-center text-surface-400 text-sm cursor-not-allowed select-none bg-surface-50 dark:bg-surface-800 h-[38px]">
          Present
        </div>
      ) : (
        <div className="flex gap-1.5">
          <select
            value={month}
            onChange={(e) => emit(e.target.value, year)}
            className={`${selectStyle} flex-1`}
          >
            <option value="">Month</option>
            {MONTHS.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) => emit(month, e.target.value)}
            className={`${selectStyle} flex-1`}
          >
            <option value="">Year</option>
            {YEARS.map(y => (
              <option key={y} value={String(y)}>{y}</option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}

/**
 * YearPicker
 * value    — "2024" string
 * onChange — called with the new "2024" string
 */
export function YearPicker({ value = '', onChange, label, placeholder = 'Year', className = '', useEduYears = false }) {
  const yearList = useEduYears ? EDU_YEARS : YEARS;
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && <label className="label">{label}</label>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={selectStyle}
      >
        <option value="">{placeholder}</option>
        {yearList.map(y => (
          <option key={y} value={String(y)}>{y}</option>
        ))}
      </select>
    </div>
  );
}
