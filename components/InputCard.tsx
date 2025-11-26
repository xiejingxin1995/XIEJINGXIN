import React from 'react';

interface InputCardProps {
  label: string;
  value: number | string;
  onChange: (val: any) => void;
  type?: 'number' | 'text';
  prefix?: string;
  suffix?: string;
  step?: number;
  description?: string;
}

export const InputCard: React.FC<InputCardProps> = ({
  label,
  value,
  onChange,
  type = 'number',
  prefix,
  suffix,
  step = 1,
  description
}) => {
  return (
    <div className="flex flex-col space-y-1">
      <label className="text-sm font-medium text-slate-600 flex justify-between">
        {label}
        {description && <span className="text-xs text-slate-400 font-normal ml-2">{description}</span>}
      </label>
      <div className="relative rounded-md shadow-sm">
        {prefix && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <span className="text-slate-500 sm:text-sm">{prefix}</span>
          </div>
        )}
        <input
          type={type}
          step={type === 'number' ? step : undefined}
          value={value}
          onChange={(e) => onChange(type === 'number' ? Number(e.target.value) : e.target.value)}
          className={`block w-full rounded-md border-slate-300 py-2 text-slate-900 ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6 ${prefix ? 'pl-7' : 'pl-3'} ${suffix ? 'pr-12' : 'pr-3'}`}
        />
        {suffix && (
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
            <span className="text-slate-500 sm:text-sm">{suffix}</span>
          </div>
        )}
      </div>
    </div>
  );
};
