import React, { useState } from 'react';
import { CURATED_MODELS, DEFAULT_MODEL } from '../services/storage';
import { validateApiKey } from '../services/openrouter';

interface SettingsModalProps {
  currentApiKey: string;
  currentModel: string;
  currentClearOnClose: boolean;
  onSave: (apiKey: string, model: string, clearOnClose: boolean) => void;
  onRemoveKey: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  currentApiKey,
  currentModel,
  currentClearOnClose,
  onSave,
  onRemoveKey,
  onClose,
}) => {
  const isCurated = CURATED_MODELS.some((m) => m.id === currentModel);
  const [apiKey, setApiKey] = useState(currentApiKey);
  const [showKey, setShowKey] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState(isCurated ? currentModel : '__custom__');
  const [customModel, setCustomModel] = useState(isCurated ? '' : currentModel);
  const [clearOnClose, setClearOnClose] = useState(currentClearOnClose);
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const effectiveModel =
    selectedPreset === '__custom__' ? customModel.trim() || DEFAULT_MODEL : selectedPreset;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedKey = apiKey.trim();
    if (!trimmedKey) {
      setError('A chave de API não pode ficar vazia.');
      return;
    }

    if (trimmedKey !== currentApiKey) {
      setIsValidating(true);
      const result = await validateApiKey(trimmedKey);
      setIsValidating(false);
      if (!result.valid) {
        setError(result.error || 'Chave inválida.');
        return;
      }
    }

    onSave(trimmedKey, effectiveModel, clearOnClose);
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Configurações">
      <div className="modal-card">
        <div className="modal-header">
          <h2>Configurações</h2>
          <button type="button" className="icon-btn" onClick={onClose} title="Fechar">
            ✕
          </button>
        </div>

        <form onSubmit={handleSave} className="setup-form">
          <label className="field-label" htmlFor="settings-api-key">
            Chave de API do OpenRouter
          </label>
          <div className="input-with-toggle">
            <input
              id="settings-api-key"
              type={showKey ? 'text' : 'password'}
              className="text-input"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-or-v1-..."
              autoComplete="off"
            />
            <button
              type="button"
              className="toggle-btn"
              onClick={() => setShowKey((prev) => !prev)}
            >
              {showKey ? 'Ocultar' : 'Mostrar'}
            </button>
          </div>

          <label className="field-label" htmlFor="settings-model-select">
            Modelo do OpenRouter
          </label>
          <select
            id="settings-model-select"
            className="select-input"
            value={selectedPreset}
            onChange={(e) => setSelectedPreset(e.target.value)}
          >
            {CURATED_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
            <option value="__custom__">Outro modelo (digitar ID)...</option>
          </select>

          {selectedPreset === '__custom__' && (
            <>
              <label className="field-label" htmlFor="settings-custom-model">
                ID do modelo no OpenRouter
              </label>
              <input
                id="settings-custom-model"
                type="text"
                className="text-input"
                value={customModel}
                onChange={(e) => setCustomModel(e.target.value)}
                placeholder="ex: anthropic/claude-sonnet-5.5"
              />
            </>
          )}

          <label className="checkbox-card" htmlFor="settings-clear-on-close">
            <input
              id="settings-clear-on-close"
              type="checkbox"
              checked={clearOnClose}
              onChange={(e) => setClearOnClose(e.target.checked)}
            />
            <div className="checkbox-text">
              <strong>Apagar chave ao fechar o Excel / painel</strong>
              <span>
                Mantém a chave apenas nesta sessão. Desmarque se quiser lembrá-la neste computador.
              </span>
            </div>
          </label>

          {error && <div className="error-box">{error}</div>}

          <div className="modal-actions">
            <button type="submit" className="primary-btn" disabled={isValidating}>
              {isValidating ? 'Validando...' : 'Salvar alterações'}
            </button>
            <button
              type="button"
              className="danger-btn"
              onClick={() => {
                onRemoveKey();
                onClose();
              }}
            >
              Desconectar chave
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
