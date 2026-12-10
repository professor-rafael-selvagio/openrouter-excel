import React, { useEffect, useState } from 'react';
import { generateConsolidatedPrompt } from '../services/openrouter';
import type { ChatMessage, SavedPrompt } from '../types';

export type PromptsModalTab = 'session' | 'saved';

interface PromptsModalProps {
  apiKey: string;
  model: string;
  history: ChatMessage[];
  savedPrompts: SavedPrompt[];
  initialTab: PromptsModalTab;
  autoGenerateOnOpen?: boolean;
  initialDraftToSave?: string;
  onSavePrompt: (title: string, content: string, existingId?: string) => void;
  onDeletePrompt: (id: string) => void;
  onUsePrompt: (content: string) => void;
  onClose: () => void;
}

function downloadTextFile(filename: string, text: string) {
  const safeName =
    filename
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/gi, '-')
      .replace(/^-+|-+$/g, '') || 'prompt-excel';
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const PromptsModal: React.FC<PromptsModalProps> = ({
  apiKey,
  model,
  history,
  savedPrompts,
  initialTab,
  autoGenerateOnOpen = false,
  initialDraftToSave,
  onSavePrompt,
  onDeletePrompt,
  onUsePrompt,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<PromptsModalTab>(initialTab);

  // Session consolidation state
  const userMessages = history.filter((m) => m.role === 'user' && !m.isError);
  const [isGenerating, setIsGenerating] = useState(false);
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionPrompt, setSessionPrompt] = useState('');
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [showRawList, setShowRawList] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Saved prompts manual form / edit state
  const [isFormOpen, setIsFormOpen] = useState(Boolean(initialDraftToSave));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState(() =>
    initialDraftToSave ? `Prompt ${new Date().toLocaleDateString('pt-BR')}` : ''
  );
  const [formContent, setFormContent] = useState(initialDraftToSave ?? '');
  const [formError, setFormError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (userMessages.length === 0 || isGenerating) return;
    setSessionError(null);
    setSavedBanner(false);
    setIsGenerating(true);

    try {
      const result = await generateConsolidatedPrompt({
        apiKey,
        model,
        history,
      });
      setSessionTitle(result.title);
      setSessionPrompt(result.prompt);
    } catch (err) {
      setSessionError(
        err instanceof Error ? err.message : 'Falha ao gerar prompt final com a IA.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleConcatenateRaw = () => {
    if (userMessages.length === 0) return;
    setSessionError(null);
    setSavedBanner(false);
    const now = new Date();
    setSessionTitle(
      `Sessão ${now.toLocaleDateString('pt-BR')} (${userMessages.length} etapas)`
    );
    const joined =
      userMessages.length === 1
        ? userMessages[0].content
        : `Execute as seguintes etapas na planilha:\n\n${userMessages
            .map((m, i) => `${i + 1}. ${m.content.trim()}`)
            .join('\n')}`;
    setSessionPrompt(joined);
  };

  useEffect(() => {
    if (autoGenerateOnOpen && initialTab === 'session' && userMessages.length > 0) {
      void handleGenerate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1600);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const handleSaveSessionPrompt = () => {
    const trimmedContent = sessionPrompt.trim();
    if (!trimmedContent) return;
    const trimmedTitle =
      sessionTitle.trim() || `Prompt Final (${new Date().toLocaleDateString('pt-BR')})`;
    onSavePrompt(trimmedTitle, trimmedContent);
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2200);
  };

  const handleSubmitManualForm = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const t = formTitle.trim();
    const c = formContent.trim();
    if (!t || !c) {
      setFormError('Preencha um título e o texto do prompt.');
      return;
    }
    onSavePrompt(t, c, editingId ?? undefined);
    setEditingId(null);
    setFormTitle('');
    setFormContent('');
    setIsFormOpen(false);
  };

  const startEdit = (item: SavedPrompt) => {
    setEditingId(item.id);
    setFormTitle(item.title);
    setFormContent(item.content);
    setFormError(null);
    setIsFormOpen(true);
  };

  const startNewManual = () => {
    setEditingId(null);
    setFormTitle('');
    setFormContent('');
    setFormError(null);
    setIsFormOpen(true);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Gerenciar Prompts">
      <div className="modal-card modal-card-wide">
        <div className="modal-header">
          <h2>Prompts</h2>
          <button type="button" className="icon-btn" onClick={onClose} title="Fechar">
            ✕
          </button>
        </div>

        <div className="modal-tabs">
          <button
            type="button"
            className={`modal-tab ${activeTab === 'session' ? 'active' : ''}`}
            onClick={() => setActiveTab('session')}
          >
            Prompt Final da Sessão
          </button>
          <button
            type="button"
            className={`modal-tab ${activeTab === 'saved' ? 'active' : ''}`}
            onClick={() => setActiveTab('saved')}
          >
            Salvos ({savedPrompts.length})
          </button>
        </div>

        {activeTab === 'session' && (
          <div className="prompts-section">
            <p className="prompts-help">
              Unifica os pedidos feitos nesta conversa (descartando tentativas corrigidas) em um{' '}
              <strong>único prompt completo</strong> pronto para reutilizar em outras planilhas.
            </p>

            {userMessages.length === 0 ? (
              <div className="empty-prompts-box">
                Nenhum prompt foi enviado nesta sessão ainda. Envie comandos no chat e volte aqui para gerar o prompt final consolidado.
              </div>
            ) : (
              <>
                <div className="session-summary-row">
                  <span>
                    <strong>{userMessages.length}</strong>{' '}
                    {userMessages.length === 1 ? 'pedido nesta sessão' : 'pedidos nesta sessão'}
                  </span>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => setShowRawList((prev) => !prev)}
                  >
                    {showRawList ? 'Ocultar pedidos' : 'Ver pedidos'}
                  </button>
                </div>

                {showRawList && (
                  <ol className="raw-prompts-list">
                    {userMessages.map((m) => (
                      <li key={m.id}>{m.content}</li>
                    ))}
                  </ol>
                )}

                <div className="inline-actions">
                  <button
                    type="button"
                    className="primary-btn flex-1"
                    onClick={() => void handleGenerate()}
                    disabled={isGenerating}
                  >
                    {isGenerating
                      ? 'Gerando prompt final com IA...'
                      : sessionPrompt
                        ? 'Regerar com IA'
                        : 'Gerar Prompt Final com IA'}
                  </button>
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={handleConcatenateRaw}
                    disabled={isGenerating}
                    title="Junta os prompts enviados em lista numerada sem consumir créditos da IA"
                  >
                    Juntar sem IA
                  </button>
                </div>

                {sessionError && <div className="error-box">{sessionError}</div>}

                {sessionPrompt && (
                  <div className="generated-box">
                    <label className="field-label" htmlFor="session-prompt-title">
                      Título
                    </label>
                    <input
                      id="session-prompt-title"
                      type="text"
                      className="text-input"
                      value={sessionTitle}
                      onChange={(e) => setSessionTitle(e.target.value)}
                      placeholder="Ex: Relatório de Orçamento Mensal"
                    />

                    <label className="field-label" htmlFor="session-prompt-body">
                      Prompt Final Consolidado (editável)
                    </label>
                    <textarea
                      id="session-prompt-body"
                      className="prompt-textarea"
                      rows={6}
                      value={sessionPrompt}
                      onChange={(e) => setSessionPrompt(e.target.value)}
                    />

                    {savedBanner && (
                      <div className="success-box">
                        Prompt salvo em "Salvos ({savedPrompts.length})"!
                      </div>
                    )}

                    <div className="action-grid-2">
                      <button
                        type="button"
                        className="primary-btn"
                        onClick={handleSaveSessionPrompt}
                      >
                        Salvar Prompt
                      </button>
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => void copyText('session', sessionPrompt)}
                      >
                        {copiedId === 'session' ? 'Copiado!' : 'Copiar'}
                      </button>
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => {
                          onUsePrompt(sessionPrompt);
                          onClose();
                        }}
                      >
                        Usar no Chat
                      </button>
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() =>
                          downloadTextFile(sessionTitle || 'prompt-final', sessionPrompt)
                        }
                      >
                        Baixar .txt
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {activeTab === 'saved' && (
          <div className="prompts-section">
            {!isFormOpen ? (
              <button type="button" className="secondary-btn full-width" onClick={startNewManual}>
                + Salvar novo prompt manualmente
              </button>
            ) : (
              <form onSubmit={handleSubmitManualForm} className="manual-prompt-form">
                <label className="field-label" htmlFor="manual-prompt-title">
                  {editingId ? 'Editar título' : 'Título do prompt'}
                </label>
                <input
                  id="manual-prompt-title"
                  type="text"
                  className="text-input"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Ex: Formatar tabela financeira"
                  autoFocus
                />
                <label className="field-label" htmlFor="manual-prompt-content">
                  Texto do prompt
                </label>
                <textarea
                  id="manual-prompt-content"
                  className="prompt-textarea"
                  rows={4}
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="Digite ou cole o prompt que deseja guardar..."
                />
                {formError && <div className="error-box">{formError}</div>}
                <div className="inline-actions">
                  <button type="submit" className="primary-btn flex-1">
                    {editingId ? 'Atualizar' : 'Salvar'}
                  </button>
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => {
                      setIsFormOpen(false);
                      setEditingId(null);
                    }}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            {savedPrompts.length === 0 ? (
              <div className="empty-prompts-box">
                Você ainda não tem prompts salvos. Gere um prompt final da sessão ou clique acima para guardar seus prompts favoritos.
              </div>
            ) : (
              <div className="saved-prompts-list">
                {savedPrompts.map((item) => (
                  <div key={item.id} className="saved-prompt-card">
                    <div className="saved-prompt-head">
                      <strong className="saved-prompt-title">{item.title}</strong>
                      <span className="saved-prompt-date">
                        {new Date(item.createdAt).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                    <p className="saved-prompt-preview">{item.content}</p>
                    <div className="saved-prompt-actions">
                      <button
                        type="button"
                        className="chip-action primary"
                        onClick={() => {
                          onUsePrompt(item.content);
                          onClose();
                        }}
                      >
                        Usar
                      </button>
                      <button
                        type="button"
                        className="chip-action"
                        onClick={() => void copyText(item.id, item.content)}
                      >
                        {copiedId === item.id ? 'Copiado!' : 'Copiar'}
                      </button>
                      <button
                        type="button"
                        className="chip-action"
                        onClick={() => downloadTextFile(item.title, item.content)}
                      >
                        .txt
                      </button>
                      <button
                        type="button"
                        className="chip-action"
                        onClick={() => startEdit(item)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="chip-action danger"
                        onClick={() => onDeletePrompt(item.id)}
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
