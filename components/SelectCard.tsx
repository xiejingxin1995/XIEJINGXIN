import React from 'react';

interface SelectCardProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
  description?: string;
}

export const SelectCard: React.FC<SelectCardProps> = ({
  label,
  value,
  onChange,
  options,
  description
}) => {
  return (
    <div className="flex flex-col space-y-1">
      <label className="text-sm font-medium text-slate-600 flex justify-between">
        {label}
        {description && <span className="text-xs text-slate-400 font-normal ml-2">{description}</span>}
      </label>
      <div className="relative rounded-md shadow-sm">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="block w-full rounded-md border-slate-300 py-2 pl-3 pr-10 text-slate-900 ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
