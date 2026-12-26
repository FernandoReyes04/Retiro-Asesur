import React, { useEffect, useState } from 'react';

interface NumericInputProps {
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  allowDecimal?: boolean;
  className?: string;
  placeholder?: string;
  ariaLabel?: string;
}

export const NumericInput: React.FC<NumericInputProps> = ({
  value,
  onChange,
  min,
  max,
  allowDecimal = false,
  className = '',
  placeholder,
  ariaLabel,
}) => {
  const [draft, setDraft] = useState<string>(String(value));
  const [focused, setFocused] = useState(false);

  // Sync external updates (e.g. preset buttons or transfer from Ley 97) when not actively editing
  useEffect(() => {
    if (!focused) {
      setDraft(String(value));
    }
  }, [value, focused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    // Allow empty string or valid numeric pattern while typing
    const pattern = allowDecimal ? /^\d*\.?\d*$/ : /^\d*$/;
    if (!pattern.test(raw)) return;

    setDraft(raw);

    if (raw === '' || raw === '.') {
      // Allow user to clear field freely without snapping back; treat as 0 for live preview if min is 0
      if (min === undefined || min === 0) {
        onChange(0);
      }
      return;
    }

    const parsed = allowDecimal ? parseFloat(raw) : parseInt(raw, 10);
    if (Number.isFinite(parsed)) {
      const hardMax = max !== undefined ? max : 100_000_000;
      const next = parsed > hardMax ? hardMax : parsed;
      onChange(next);
    }
  };

  const handleBlur = () => {
    setFocused(false);
    const parsed = allowDecimal ? parseFloat(draft) : parseInt(draft, 10);
    if (!Number.isFinite(parsed)) {
      const fallback = min !== undefined ? min : 0;
      onChange(fallback);
      setDraft(String(fallback));
      return;
    }
    const hardMax = max !== undefined ? max : 100_000_000;
    let clamped = parsed;
    if (min !== undefined && clamped < min) clamped = min;
    if (clamped > hardMax) clamped = hardMax;
    onChange(clamped);
    setDraft(String(clamped));
  };

  return (
    <input
      type="text"
      inputMode={allowDecimal ? 'decimal' : 'numeric'}
      maxLength={12}
      autoComplete="off"
      value={draft}
      onFocus={(e) => {
        setFocused(true);
        e.currentTarget.select();
      }}
      onChange={handleChange}
      onBlur={handleBlur}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className={className}
    />
  );
};
