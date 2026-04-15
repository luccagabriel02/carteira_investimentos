import { useState, useEffect, useCallback } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { useAssets } from './hooks/useAssets';
import { Header } from './components/Header';
import { SummaryCard } from './components/SummaryCard';
import { FilterPills } from './components/FilterPills';
import { CategoryCard } from './components/CategoryCard';
import { AssetModal } from './components/AssetModal';
import { ConfirmModal } from './components/ConfirmModal';
import { EmptyState } from './components/EmptyState';
import { ToastContainer } from './components/Toast';
import { AssetWithCalculations, CreateAssetDTO, AssetCategory, CATEGORY_LABELS } from './types';
import { formatCurrency, formatPercentage } from './utils/formatters';
import './App.css';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning';
}

function App() {
  const {
    assets,
    summary,
    loading,
    refreshing,
    error,
    refreshError,
    fetchAssets,
    refreshQuotes,
    createAsset,
    updateAsset,
    deleteAsset,
    clearError,
  } = useAssets();

  const [filter, setFilter] = useState<AssetCategory | 'all'>('all');
  const [isAssetModalOpen, setIsAssetModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<AssetWithCalculations | null>(null);
  const [deletingAsset, setDeletingAsset] = useState<AssetWithCalculations | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  useEffect(() => {
    if (error) {
      addToast(error, 'error');
      clearError();
    }
  }, [error, clearError]);

  useEffect(() => {
    if (refreshError) {
      addToast(refreshError, 'warning');
      clearError();
    }
  }, [refreshError, clearError]);

  const addToast = useCallback((message: string, type: Toast['type']) => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleSaveAsset = async (data: CreateAssetDTO) => {
    try {
      if (editingAsset) {
        await updateAsset(editingAsset.id, data);
        addToast('Ativo atualizado com sucesso', 'success');
      } else {
        await createAsset(data);
        addToast('Ativo adicionado com sucesso', 'success');
      }
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Erro ao salvar ativo', 'error');
      throw err;
    }
  };

  const handleDeleteAsset = async () => {
    if (!deletingAsset) return;
    setDeleting(true);
    try {
      await deleteAsset(deletingAsset.id);
      addToast('Ativo removido com sucesso', 'success');
      setDeletingAsset(null);
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Erro ao remover ativo', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const counts: Record<AssetCategory | 'all', number> = {
    all: assets.length,
    stocks: assets.filter((a) => a.category === 'stocks').length,
    fiis: assets.filter((a) => a.category === 'fiis').length,
    fixed_income: assets.filter((a) => a.category === 'fixed_income').length,
    crypto: assets.filter((a) => a.category === 'crypto').length,
  };

  const filteredAssets = filter === 'all' ? assets : assets.filter((a) => a.category === filter);

  const assetsByCategory = Object.keys(CATEGORY_LABELS) as AssetCategory[];

  return (
    <ThemeProvider>
      <div className="app">
        <Header
          onRefresh={refreshQuotes}
          refreshing={refreshing}
          onAddAsset={() => {
            setEditingAsset(null);
            setIsAssetModalOpen(true);
          }}
        />

        <main className="main">
          {loading ? (
            <div className="loading-grid">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="skeleton summary-skeleton" />
              ))}
            </div>
          ) : assets.length === 0 ? (
            <EmptyState onAddAsset={() => setIsAssetModalOpen(true)} />
          ) : (
            <>
              <section className="summary-section">
                <div className="summary-grid">
                  <SummaryCard
                    title="Total Investido"
                    value={formatCurrency(summary?.totalInvested || 0)}
                    loading={loading}
                  />
                  <SummaryCard
                    title="Valor Atual"
                    value={formatCurrency(summary?.totalCurrent || 0)}
                    trend={summary && summary.totalCurrent >= summary.totalInvested ? 'up' : 'down'}
                    loading={loading}
                  />
                  <SummaryCard
                    title="Ganho/Perda"
                    value={formatCurrency(summary?.totalGainLoss || 0)}
                    trend={summary && summary.totalGainLoss >= 0 ? 'up' : 'down'}
                    loading={loading}
                  />
                  <SummaryCard
                    title="Rentabilidade"
                    value={formatPercentage(summary?.returnPercentage || 0)}
                    trend={summary && summary.returnPercentage >= 0 ? 'up' : 'down'}
                    loading={loading}
                  />
                </div>
              </section>

              <section className="filter-section">
                <FilterPills active={filter} onChange={setFilter} counts={counts} />
              </section>

              <section className="categories-section">
                {assetsByCategory
                  .filter((cat) => filter === 'all' || filter === cat)
                  .map((category) => {
                    const catAssets = filteredAssets.filter((a) => a.category === category);
                    const catSummary = summary?.categories.find((c) => c.category === category);
                    if (catAssets.length === 0 && filter !== 'all') return null;
                    return (
                      <CategoryCard
                        key={category}
                        category={category}
                        assets={catAssets}
                        summary={
                          catSummary || {
                            category,
                            totalInvested: 0,
                            totalCurrent: 0,
                            totalDividends: 0,
                            totalGainLoss: 0,
                            totalReturn: 0,
                            returnPercentage: 0,
                            assetCount: 0,
                          }
                        }
                        onEdit={(asset) => {
                          setEditingAsset(asset);
                          setIsAssetModalOpen(true);
                        }}
                        onDelete={setDeletingAsset}
                      />
                    );
                  })}
              </section>
            </>
          )}
        </main>

        <AssetModal
          isOpen={isAssetModalOpen}
          onClose={() => {
            setIsAssetModalOpen(false);
            setEditingAsset(null);
          }}
          onSave={handleSaveAsset}
          asset={editingAsset}
        />

        <ConfirmModal
          isOpen={!!deletingAsset}
          onClose={() => setDeletingAsset(null)}
          onConfirm={handleDeleteAsset}
          title="Confirmar Exclusão"
          message={`Tem certeza que deseja remover o ativo ${deletingAsset?.ticker} - ${deletingAsset?.name}? Esta ação não pode ser desfeita.`}
          confirmText="Excluir"
          loading={deleting}
        />

        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </div>
    </ThemeProvider>
  );
}

export default App;
