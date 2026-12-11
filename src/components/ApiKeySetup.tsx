import React, { useState } from 'react';
import { CURATED_MODELS, DEFAULT_MODEL } from '../services/storage';
import { validateApiKey } from '../services/openrouter';

interface ApiKeySetupProps {
  initialModel: string;
  initialClearOnClose?: boolean;
  onComplete: (apiKey: string, model: string, clearOnClose: boolean) => void;
}

export const ApiKeySetup: React.FC<ApiKeySetupProps> = ({
  initialModel,
  initialClearOnClose = true,
  onComplete,
}) => {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [model, setModel] = useState(initialModel || DEFAULT_MODEL);
  const [clearOnClose, setClearOnClose] = useState(initialClearOnClose);
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = apiKey.trim();
    if (!trimmed) {
      setError('Cole sua chave de API do OpenRouter para continuar.');
      return;
    }

    setIsValidating(true);
    const result = await validateApiKey(trimmed);
    setIsValidating(false);

    if (!result.valid) {
      setError(result.error || 'Chave inválida.');
      return;
    }

    onComplete(trimmed, model, clearOnClose);
  };

  const handleSaveWithoutValidation = () => {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      setError('Informe sua chave de API antes de salvar.');
      return;
    }
    onComplete(trimmed, model, clearOnClose);
  };

  return (
    <div className="setup-container">
      <div className="setup-card">
        <div className="setup-badge">Excel + OpenRouter</div>
        <h1 className="setup-title">Conectar ao OpenRouter</h1>
        <p className="setup-subtitle">
          Na primeira abertura, informe sua chave de API do OpenRouter para habilitar o assistente de IA na sua planilha.
        </p>

        <form onSubmit={handleSubmit} className="setup-form">
          <label className="field-label" htmlFor="api-key-input">
            Chave de API (API Key)
          </label>
          <div className="input-with-toggle">
            <input
              id="api-key-input"
              type={showKey ? 'text' : 'password'}
              className="text-input"
              placeholder="sk-or-v1-..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              autoComplete="off"
              autoFocus
            />
            <button
              type="button"
              className="toggle-btn"
              onClick={() => setShowKey((prev) => !prev)}
            >
              {showKey ? 'Ocultar' : 'Mostrar'}
            </button>
          </div>

          <label className="field-label" htmlFor="setup-model-select">
            Modelo padrão
          </label>
          <select
            id="setup-model-select"
            className="select-input"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          >
            {CURATED_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>

          <label className="checkbox-card" htmlFor="setup-clear-on-close">
            <input
              id="setup-clear-on-close"
              type="checkbox"
              checked={clearOnClose}
              onChange={(e) => setClearOnClose(e.target.checked)}
            />
            <div className="checkbox-text">
              <strong>Apagar chave ao fechar o Excel / painel</strong>
              <span>
                Recomendado para laboratórios e computadores compartilhados. Desmarque apenas no seu computador pessoal.
              </span>
            </div>
          </label>

          {error && <div className="error-box">{error}</div>}

          <button type="submit" className="primary-btn" disabled={isValidating}>
            {isValidating ? 'Validando chave...' : 'Validar e Continuar'}
          </button>

          {error && (
            <button
              type="button"
              className="secondary-btn"
              onClick={handleSaveWithoutValidation}
              disabled={isValidating}
            >
              Salvar sem validar agora
            </button>
          )}
        </form>

        <p className="setup-hint">
          {clearOnClose
            ? 'Modo sessão ativo: sua chave será apagada automaticamente ao fechar o painel ou o Excel.'
            : 'Sua chave ficará salva localmente neste computador.'}{' '}
          Obtenha uma chave em{' '}
          <a href="https://openrouter.ai/keys" target="_blank" rel="noreferrer">
            openrouter.ai/keys
          </a>
          .
        </p>
      </div>
    </div>
  );
};
