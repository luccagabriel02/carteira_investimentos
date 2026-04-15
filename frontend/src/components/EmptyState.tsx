import { Button } from './Button';
import './EmptyState.css';

interface EmptyStateProps {
  onAddAsset: () => void;
}

export const EmptyState = ({ onAddAsset }: EmptyStateProps) => {
  return (
    <div className="empty-state">
      <div className="empty-illustration">
        <svg viewBox="0 0 120 120" fill="none" className="empty-icon">
          <circle cx="60" cy="60" r="50" fill="var(--bg-secondary)" />
          <path d="M40 70 L55 50 L70 58 L85 35" stroke="var(--accent-blue)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="85" cy="35" r="5" fill="var(--accent-green)" />
          <rect x="35" y="80" width="50" height="8" rx="4" fill="var(--border)" />
        </svg>
      </div>
      <h3 className="empty-title">Sua carteira está vazia</h3>
      <p className="empty-description">
        Comece adicionando seus primeiros ativos para acompanhar seus investimentos.
      </p>
      <Button variant="primary" onClick={onAddAsset}>
        + Adicionar Primeiro Ativo
      </Button>
    </div>
  );
};
