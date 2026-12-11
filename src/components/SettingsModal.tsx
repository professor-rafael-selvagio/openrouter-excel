import React, { useEffect, useState } from 'react';
import { fetchCuratedActiveModels, type GroupedModels, validateApiKey } from '../services/openrouter';
import { DEFAULT_MODEL, FREE_MODELS, PAID_MODELS, resolveActiveModelId } from '../services/storage';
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
  const [groups, setGroups] = useState<GroupedModels>({
    free: FREE_MODELS,
    paid: PAID_MODELS,
  });
  const initialInCurated =
    FREE_MODELS.some((m) => m.id === resolvedInitial) ||
    PAID_MODELS.some((m) => m.id === resolvedInitial);

  const [selectedPreset, setSelectedPreset] = useState(
    initialInCurated ? resolvedInitial : '__custom__'
  );
  const [customModel, setCustomModel] = useState(initialInCurated ? '' : resolvedInitial);
  const [clearOnClose, setClearOnClose] = useState(currentClearOnClose);
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    void fetchCuratedActiveModels().then((res) => {
      if (!mounted) return;
      setGroups(res);
      const existsInActive =
        res.free.some((m) => m.id === resolvedInitial) ||
        res.paid.some((m) => m.id === resolvedInitial);
      if (!existsInActive && resolvedInitial) {
        setSelectedPreset('__custom__');
        setCustomModel(resolvedInitial);
      }
    });
    return () => {
      mounted = false;
    };
  }, [resolvedInitial]);

  const effectiveModel =
    selectedPreset === '__custom__'
      ? resolveActiveModelId(customModel.trim() || DEFAULT_MODEL)
      : resolveActiveModelId(selectedPreset);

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

            <label className="field-label" htmlFor="settings-model-select">
              Modelo do OpenRouter
            </label>
            <select
              id="settings-model-select"
              className="select-input"
              value={selectedPreset}
              onChange={(e) => setSelectedPreset(e.target.value)}
            >
              <optgroup label="Grátis (Sem custo)">
                {groups.free.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Pagos (Requer créditos)">
                {groups.paid.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </optgroup>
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
