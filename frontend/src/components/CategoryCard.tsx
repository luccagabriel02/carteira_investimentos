import { useState } from 'react';
import { AssetWithCalculations, CategorySummary, CATEGORY_LABELS, CATEGORY_COLORS, AssetCategory } from '../types';
import { formatCurrency, formatPercentage } from '../utils/formatters';
import { AssetRow } from './AssetRow';
import './CategoryCard.css';

interface CategoryCardProps {
  category: AssetCategory;
  assets: AssetWithCalculations[];
  summary: CategorySummary;
  onEdit: (asset: AssetWithCalculations) => void;
  onDelete: (asset: AssetWithCalculations) => void;
}

export const CategoryCard = ({ category, assets, summary, onEdit, onDelete }: CategoryCardProps) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const color = CATEGORY_COLORS[category];
  const label = CATEGORY_LABELS[category];

  return (
    <div className="category-card">
      <div className="category-header" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="category-title-row">
          <span className="category-badge" style={{ backgroundColor: color }}>{label}</span>
          <span className="category-count">{assets.length} ativo{assets.length !== 1 ? 's' : ''}</span>
        </div>

        <div className="category-totals">
          <div className="category-total">
            <span className="total-label">Investido</span>
            <span className="total-value mono">{formatCurrency(summary.totalInvested)}</span>
          </div>
          <div className="category-total">
            <span className="total-label">Atual</span>
            <span className="total-value mono">{formatCurrency(summary.totalCurrent)}</span>
          </div>
          <div className={`category-total ${summary.totalGainLoss >= 0 ? 'positive' : 'negative'}`}>
            <span className="total-label">Ganho/Perda</span>
            <span className="total-value mono">{formatCurrency(summary.totalGainLoss)}</span>
          </div>
          <div className={`category-total ${summary.returnPercentage >= 0 ? 'positive' : 'negative'}`}>
            <span className="total-label">Rentab.</span>
            <span className="total-value mono">{formatPercentage(summary.returnPercentage)}</span>
          </div>
        </div>

        <button className="category-toggle" aria-label={isExpanded ? 'Recolher' : 'Expandir'}>
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            className={`toggle-icon ${isExpanded ? 'expanded' : ''}`}
          >
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>

      {isExpanded && (
        <div className="category-body">
          {assets.length === 0 ? (
            <p className="category-empty">Nenhum ativo nesta categoria</p>
          ) : (
            assets.map((asset) => (
              <AssetRow
                key={asset.id}
                asset={asset}
                onEdit={() => onEdit(asset)}
                onDelete={() => onDelete(asset)}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
};
