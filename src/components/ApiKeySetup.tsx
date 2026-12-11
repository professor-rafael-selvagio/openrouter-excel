import React, { useEffect, useMemo, useState } from 'react';
import { fetchAvailableModels, validateApiKey } from '../services/openrouter';
import { CURATED_MODELS, DEFAULT_MODEL, resolveActiveModelId } from '../services/storage';
import type { ModelOption } from '../types';
import { APP_VERSION, DEVELOPER_INFO } from '../version';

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
  const [model, setModel] = useState(() => resolveActiveModelId(initialModel || DEFAULT_MODEL));
  const [liveModels, setLiveModels] = useState<ModelOption[]>(CURATED_MODELS);
  const [clearOnClose, setClearOnClose] = useState(initialClearOnClose);
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    void fetchAvailableModels().then((models) => {
      if (!mounted) return;
      setLiveModels(models);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const { recommended, freeModels, otherModels } = useMemo(() => {
    const liveIds = new Set(liveModels.map((m) => m.id));
    const rec = CURATED_MODELS.filter((m) => liveIds.size === 0 || liveIds.has(m.id));
    const recIds = new Set(rec.map((m) => m.id));
    const free = liveModels.filter((m) => !recIds.has(m.id) && m.id.endsWith(':free'));
    const others = liveModels.filter((m) => !recIds.has(m.id) && !m.id.endsWith(':free'));
    return { recommended: rec, freeModels: free, otherModels: others };
  }, [liveModels]);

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
        <div className="setup-badge">Excel + OpenRouter • v{APP_VERSION}</div>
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
            Modelo padrão ({liveModels.length} disponíveis)
          </label>
          <select
            id="setup-model-select"
            className="select-input"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          >
            <optgroup label="Recomendados">
              {recommended.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </optgroup>
            {freeModels.length > 0 && (
              <optgroup label="Gratuitos (:free)">
                {freeModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </optgroup>
            )}
            {otherModels.length > 0 && (
              <optgroup label="Todos os modelos compatíveis (OpenRouter)">
                {otherModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label} ({m.id})
                  </option>
                ))}
              </optgroup>
            )}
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

        <div className="setup-dev-footer">
          <div className="setup-dev-name">{DEVELOPER_INFO.name}</div>
          <div className="setup-dev-links">
            <a href={DEVELOPER_INFO.supportUrl} target="_blank" rel="noreferrer">
              Manual &amp; Suporte
            </a>
            <span>•</span>
            <a href={DEVELOPER_INFO.linkedinUrl} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <span>•</span>
            <a href={DEVELOPER_INFO.githubProfileUrl} target="_blank" rel="noreferrer">
              GitHub
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
