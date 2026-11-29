"use client";

const selectClass = `
  px-3 py-2 rounded-2xl text-sm outline-none
  border border-gray-200 dark:border-gray-100/[0.08]
  bg-gray-100 dark:bg-[#0f172a]
  text-gray-700 dark:text-gray-200
`;

const FilterSelect = ({ value, onChange, options, label }) => (
  <select
    aria-label={label}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className={selectClass}
  >
    {options.map((opt) => (
      <option
        key={opt.value}
        value={opt.value}
        className="bg-gray-100 dark:bg-[#0f172a] text-gray-800 dark:text-gray-200"
      >
        {opt.label}
      </option>
    ))}
  </select>
);

export default FilterSelect;