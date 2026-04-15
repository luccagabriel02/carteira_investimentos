import { useState, useEffect } from 'react';
import { AssetWithCalculations, CreateAssetDTO, AssetCategory, CATEGORY_LABELS } from '../types';
import { Modal } from './Modal';
import { Input } from './Input';
import { Select } from './Select';
import { Button } from './Button';
import './AssetModal.css';

interface AssetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: CreateAssetDTO) => Promise<void>;
  asset?: AssetWithCalculations | null;
}

interface FormData {
  ticker: string;
  name: string;
  quantity: string;
  averagePrice: string;
  dividends: string;
  category: AssetCategory;
}

interface FormErrors {
  ticker?: string;
  name?: string;
  quantity?: string;
  averagePrice?: string;
}

const categoryOptions = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export const AssetModal = ({ isOpen, onClose, onSave, asset }: AssetModalProps) => {
  const [formData, setFormData] = useState<FormData>({
    ticker: '',
    name: '',
    quantity: '',
    averagePrice: '',
    dividends: '',
    category: 'stocks',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (asset) {
      setFormData({
        ticker: asset.ticker,
        name: asset.name,
        quantity: asset.quantity.toString(),
        averagePrice: asset.averagePrice.toString(),
        dividends: asset.dividends.toString(),
        category: asset.category,
      });
    } else {
      setFormData({
        ticker: '',
        name: '',
        quantity: '',
        averagePrice: '',
        dividends: '',
        category: 'stocks',
      });
    }
    setErrors({});
  }, [asset, isOpen]);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.ticker.trim()) {
      newErrors.ticker = 'Ticker é obrigatório';
    } else if (formData.ticker.length > 20) {
      newErrors.ticker = 'Ticker deve ter no máximo 20 caracteres';
    }

    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    } else if (formData.name.length > 100) {
      newErrors.name = 'Nome deve ter no máximo 100 caracteres';
    }

    const qty = parseFloat(formData.quantity);
    if (!formData.quantity || isNaN(qty)) {
      newErrors.quantity = 'Quantidade é obrigatória';
    } else if (qty <= 0) {
      newErrors.quantity = 'Quantidade deve ser maior que 0';
    }

    const price = parseFloat(formData.averagePrice);
    if (!formData.averagePrice || isNaN(price)) {
      newErrors.averagePrice = 'Preço médio é obrigatório';
    } else if (price < 0) {
      newErrors.averagePrice = 'Preço médio não pode ser negativo';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      await onSave({
        ticker: formData.ticker.trim().toUpperCase(),
        name: formData.name.trim(),
        quantity: parseFloat(formData.quantity),
        averagePrice: parseFloat(formData.averagePrice),
        dividends: formData.dividends ? parseFloat(formData.dividends) : 0,
        category: formData.category,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field: keyof FormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={asset ? 'Editar Ativo' : 'Novo Ativo'}
    >
      <form onSubmit={handleSubmit} className="asset-form">
        <div className="form-row">
          <Input
            label="Ticker"
            value={formData.ticker}
            onChange={handleChange('ticker')}
            error={errors.ticker}
            placeholder="PETR4, BTC, MXRF11..."
            autoComplete="off"
            autoFocus
          />
          <Select
            label="Categoria"
            value={formData.category}
            onChange={handleChange('category')}
            options={categoryOptions}
          />
        </div>

        <Input
          label="Nome"
          value={formData.name}
          onChange={handleChange('name')}
          error={errors.name}
          placeholder="Petrobras PN, Bitcoin..."
        />

        <div className="form-row">
          <Input
            label="Quantidade"
            type="number"
            step="any"
            min="0"
            value={formData.quantity}
            onChange={handleChange('quantity')}
            error={errors.quantity}
            placeholder="100"
          />
          <Input
            label="Preço Médio (R$)"
            type="number"
            step="0.01"
            min="0"
            value={formData.averagePrice}
            onChange={handleChange('averagePrice')}
            error={errors.averagePrice}
            placeholder="32.50"
          />
        </div>

        <Input
          label="Proventos Recebidos (R$)"
          type="number"
          step="0.01"
          min="0"
          value={formData.dividends}
          onChange={handleChange('dividends')}
          placeholder="0,00"
        />

        <div className="form-actions">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving}>
            {asset ? 'Salvar' : 'Adicionar'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
