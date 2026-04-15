import { AssetWithCalculations } from '../types';
import { formatCurrency, formatPercentage, formatNumber } from '../utils/formatters';
import './AssetRow.css';

interface AssetRowProps {
  asset: AssetWithCalculations;
  onEdit: () => void;
  onDelete: () => void;
}

export const AssetRow = ({ asset, onEdit, onDelete }: AssetRowProps) => {
  const gainLossClass = asset.gainLoss >= 0 ? 'positive' : 'negative';
  const returnClass = asset.returnPercentage >= 0 ? 'positive' : 'negative';

  return (
    <div className="asset-row">
      <div className="asset-main">
        <div className="asset-info">
          <span className="asset-ticker mono">{asset.ticker}</span>
          <span className="asset-name">{asset.name}</span>
        </div>
        <div className="asset-quantity mono">
          <span className="asset-label">Qtd</span>
          <span>{formatNumber(asset.quantity, 0)}</span>
        </div>
      </div>

      <div className="asset-prices">
        <div className="asset-price">
          <span className="asset-label">PM</span>
          <span className="mono">{formatCurrency(asset.averagePrice)}</span>
        </div>
        <div className="asset-price">
          <span className="asset-label">Atual</span>
          <span className="mono">{asset.currentPrice ? formatCurrency(asset.currentPrice) : '—'}</span>
        </div>
      </div>

      <div className="asset-values">
        <div className="asset-value">
          <span className="asset-label">Investido</span>
          <span className="mono">{formatCurrency(asset.investedBalance)}</span>
        </div>
        <div className="asset-value">
          <span className="asset-label">Atual</span>
          <span className="mono">{formatCurrency(asset.currentBalance)}</span>
        </div>
        <div className={`asset-value ${gainLossClass}`}>
          <span className="asset-label">Ganho</span>
          <span className="mono">{formatCurrency(asset.gainLoss)}</span>
        </div>
        <div className={`asset-value ${returnClass}`}>
          <span className="asset-label">Rentab.</span>
          <span className="mono">{formatPercentage(asset.returnPercentage)}</span>
        </div>
      </div>

      <div className="asset-actions">
        <button className="asset-action-btn" onClick={onEdit} title="Editar">
          <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
          </svg>
        </button>
        <button className="asset-action-btn danger" onClick={onDelete} title="Excluir">
          <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  );
};
