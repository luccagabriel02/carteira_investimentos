import { AssetCategory } from '../types';
import './FilterPills.css';

interface FilterPillsProps {
  active: AssetCategory | 'all';
  onChange: (category: AssetCategory | 'all') => void;
  counts: Record<AssetCategory | 'all', number>;
}

export const FilterPills = ({ active, onChange, counts }: FilterPillsProps) => {
  const options: { value: AssetCategory | 'all'; label: string }[] = [
    { value: 'all', label: 'Todos' },
    { value: 'stocks', label: 'Ações' },
    { value: 'fiis', label: 'FIIs' },
    { value: 'fixed_income', label: 'Renda Fixa' },
    { value: 'crypto', label: 'Cripto' },
  ];

  return (
    <div className="filter-pills">
      {options.map((opt) => (
        <button
          key={opt.value}
          className={`filter-pill ${active === opt.value ? 'active' : ''}`}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
          {counts[opt.value] > 0 && <span className="filter-count">{counts[opt.value]}</span>}
        </button>
      ))}
    </div>
  );
};
