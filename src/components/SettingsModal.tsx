import React, { useEffect, useMemo, useState } from 'react';
import { fetchAvailableModels, validateApiKey } from '../services/openrouter';
import { CURATED_MODELS, DEFAULT_MODEL, resolveActiveModelId } from '../services/storage';
import type { ModelOption } from '../types';
import { APP_VERSION, DEVELOPER_INFO, VERSION_HISTORY } from '../version';

export type SettingsTab = 'general' | 'about';

interface SettingsModalProps {
  currentApiKey: string;
  currentModel: string;
  currentClearOnClose: boolean;
  initialTab?: SettingsTab;
  onSave: (apiKey: string, model: string, clearOnClose: boolean) => void;
  onRemoveKey: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  currentApiKey,
  currentModel,
  currentClearOnClose,
  initialTab = 'general',
  onSave,
  onRemoveKey,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);
  const resolvedInitial = resolveActiveModelId(currentModel);

  const [apiKey, setApiKey] = useState(currentApiKey);
  const [showKey, setShowKey] = useState(false);
  const [liveModels, setLiveModels] = useState<ModelOption[]>(CURATED_MODELS);
  const [isLoadingModels, setIsLoadingModels] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModel, setSelectedModel] = useState(resolvedInitial);
  const [customModel, setCustomModel] = useState('');
  const [clearOnClose, setClearOnClose] = useState(currentClearOnClose);
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadModels = async (force = false) => {
    setIsLoadingModels(true);
    const models = await fetchAvailableModels(force);
    setLiveModels(models);
    const exists =
      models.some((m) => m.id === resolvedInitial) ||
      CURATED_MODELS.some((m) => m.id === resolvedInitial);
    if (!exists && resolvedInitial) {
      setSelectedModel('__custom__');
      setCustomModel(resolvedInitial);
    }
    setIsLoadingModels(false);
  };

  useEffect(() => {
    void loadModels(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { recommended, freeModels, otherModels } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matches = (m: ModelOption) =>
      !q || m.label.toLowerCase().includes(q) || m.id.toLowerCase().includes(q);

    const liveIds = new Set(liveModels.map((m) => m.id));
    const rec = CURATED_MODELS.filter(
      (m) => (liveIds.size === 0 || liveIds.has(m.id)) && matches(m)
    );
    const recIds = new Set(CURATED_MODELS.map((m) => m.id));
    const free = liveModels.filter(
      (m) => !recIds.has(m.id) && m.id.endsWith(':free') && matches(m)
    );
    const others = liveModels.filter(
      (m) => !recIds.has(m.id) && !m.id.endsWith(':free') && matches(m)
    );
    return { recommended: rec, freeModels: free, otherModels: others };
  }, [liveModels, searchQuery]);

  const effectiveModel =
    selectedModel === '__custom__'
      ? resolveActiveModelId(customModel.trim() || DEFAULT_MODEL)
      : resolveActiveModelId(selectedModel);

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

  const handleForceReloadAddin = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('v', String(Date.now()));
    window.location.replace(url.toString());
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Configurações e Sobre">
      <div className="modal-card modal-card-wide">
        <div className="modal-header">
          <h2>OpenRouter AI • v{APP_VERSION}</h2>
          <button type="button" className="icon-btn" onClick={onClose} title="Fechar">
            ✕
          </button>
        </div>

        <div className="modal-tabs">
          <button
            type="button"
            className={`modal-tab ${activeTab === 'general' ? 'active' : ''}`}
            onClick={() => setActiveTab('general')}
          >
            Configurações
          </button>
          <button
            type="button"
            className={`modal-tab ${activeTab === 'about' ? 'active' : ''}`}
            onClick={() => setActiveTab('about')}
          >
            Sobre &amp; Suporte
          </button>
        </div>

        {activeTab === 'general' && (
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

            <div className="label-row">
              <label className="field-label" htmlFor="settings-model-select">
                Modelo ({liveModels.length} ativos no OpenRouter)
              </label>
              <button
                type="button"
                className="link-btn"
                onClick={() => void loadModels(true)}
                disabled={isLoadingModels}
              >
                {isLoadingModels ? 'Atualizando...' : 'Atualizar lista'}
              </button>
            </div>

            <input
              type="text"
              className="text-input"
              placeholder="Filtrar modelos (ex: claude, gemini, gpt, free)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <select
              id="settings-model-select"
              className="select-input"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
            >
              {recommended.length > 0 && (
                <optgroup label="Recomendados">
                  {recommended.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </optgroup>
              )}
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
              <option value="__custom__">Outro modelo (digitar ID manualmente)...</option>
            </select>

            {selectedModel === '__custom__' && (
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
        )}

        {activeTab === 'about' && (
          <div className="about-section">
            <div className="about-card">
              <div className="about-kicker">Desenvolvedor</div>
              <div className="about-dev-name">{DEVELOPER_INFO.name}</div>
              <p className="about-dev-inst">{DEVELOPER_INFO.institution}</p>

              <div className="about-links-grid">
                <a
                  className="about-link-btn primary"
                  href={DEVELOPER_INFO.supportUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Obter Suporte / Manual do Usuário
                </a>
                <div className="about-social-row">
                  <a
                    className="about-link-btn"
                    href={DEVELOPER_INFO.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    LinkedIn
                  </a>
                  <a
                    className="about-link-btn"
                    href={DEVELOPER_INFO.githubProfileUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    GitHub
                  </a>
                </div>
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={handleForceReloadAddin}
                  title="Limpa o cache do painel e carrega a versão mais recente publicada"
                >
                  Verificar atualizações / Recarregar painel
                </button>
              </div>
            </div>

            <div className="changelog-block">
              <div className="about-kicker">Histórico de Versões</div>
              <div className="changelog-list">
                {VERSION_HISTORY.map((entry) => (
                  <div key={entry.version} className="changelog-item">
                    <div className="changelog-head">
                      <strong>v{entry.version}</strong>
                      <span>{entry.date}</span>
                    </div>
                    <ul>
                      {entry.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
