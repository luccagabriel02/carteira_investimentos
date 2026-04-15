import './SummaryCard.css';

interface SummaryCardProps {
  title: string;
  value: string;
  trend?: 'up' | 'down' | 'neutral';
  subtitle?: string;
  loading?: boolean;
}

export const SummaryCard = ({ title, value, trend = 'neutral', subtitle, loading }: SummaryCardProps) => {
  return (
    <div className="summary-card">
      <span className="summary-card-title">{title}</span>
      {loading ? (
        <div className="skeleton skeleton-value" />
      ) : (
        <>
          <span className={`summary-card-value mono ${trend !== 'neutral' ? `trend-${trend}` : ''}`}>
            {value}
          </span>
          {subtitle && <span className="summary-card-subtitle">{subtitle}</span>}
        </>
      )}
    </div>
  );
};
