import React, { useEffect, useRef, useState } from 'react';
import { executeExcelTool, getSelectionSummary } from '../excel/executor';
import { runAgentTurn } from '../services/openrouter';
import { loadSavedPrompts, persistSavedPrompts } from '../services/storage';
import type { ChatMessage, SavedPrompt, SelectionSummary, ToolExecutionLog } from '../types';
import { APP_VERSION } from '../version';
import { PromptsModal, type PromptsModalTab } from './PromptsModal';
import type { SettingsTab } from './SettingsModal';

interface ChatPanelProps {
  apiKey: string;
  model: string;
  isExcelHost: boolean;
  onOpenSettings: (tab?: SettingsTab) => void;
}

const SUGGESTIONS = [
  'Analise os dados da seleção atual e faça um resumo.',
  'Crie uma tabela de orçamento mensal com fórmulas de soma.',
  'Formate a tabela selecionada com cabeçalho verde e moeda R$.',
  'Crie um gráfico de colunas com os dados selecionados.',
];

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  apiKey,
  model,
  isExcelHost,
  onOpenSettings,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [liveTools, setLiveTools] = useState<ToolExecutionLog[]>([]);
  const [selection, setSelection] = useState<SelectionSummary | null>(null);
  const [savedPrompts, setSavedPrompts] = useState<SavedPrompt[]>(() => loadSavedPrompts());
  const [promptsModalState, setPromptsModalState] = useState<{
    open: boolean;
    tab: PromptsModalTab;
    autoGenerate?: boolean;
    draftToSave?: string;
  }>({ open: false, tab: 'saved' });

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);

  const refreshSelection = async () => {
    const summary = await getSelectionSummary();
    setSelection(summary);
  };

  useEffect(() => {
    void refreshSelection();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, liveTools, isSending]);

  const handleSavePrompt = (title: string, content: string, existingId?: string) => {
    setSavedPrompts((prev) => {
      let next: SavedPrompt[];
      if (existingId) {
        next = prev.map((item) =>
          item.id === existingId ? { ...item, title, content } : item
        );
      } else {
        const newItem: SavedPrompt = {
          id: createId(),
          title,
          content,
          createdAt: Date.now(),
        };
        next = [newItem, ...prev];
      }
      persistSavedPrompts(next);
      return next;
    });
  };

  const handleDeletePrompt = (id: string) => {
    setSavedPrompts((prev) => {
      const next = prev.filter((item) => item.id !== id);
      persistSavedPrompts(next);
      return next;
    });
  };

  const handleUsePrompt = (content: string) => {
    setInput(content);
    window.setTimeout(() => {
      composerRef.current?.focus();
    }, 50);
  };

  const sendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? input).trim();
    if (!text || isSending) return;

    const userMsg: ChatMessage = {
      id: createId(),
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!textToSend) setInput('');
    setIsSending(true);
    setLiveTools([]);

    try {
      const result = await runAgentTurn({
        apiKey,
        model,
        history: messages,
        userText: text,
        executeTool: executeExcelTool,
        onToolEvent: (event) => {
          setLiveTools((prev) => {
            const idx = prev.findIndex((item) => item.id === event.id);
            if (idx === -1) return [...prev, event];
            const copy = [...prev];
            copy[idx] = event;
            return copy;
          });
        },
      });

      const assistantMsg: ChatMessage = {
        id: createId(),
        role: 'assistant',
        content: result.text,
        toolLogs: result.toolLogs,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
      void refreshSelection();
    } catch (err) {
      const errMsg: ChatMessage = {
        id: createId(),
        role: 'assistant',
        content:
          err instanceof Error
            ? err.message
            : 'Ocorreu um erro inesperado ao consultar o OpenRouter.',
        isError: true,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsSending(false);
      setLiveTools([]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  };

  const shortModelName = model.includes('/') ? model.split('/').slice(1).join('/') : model;
  const userPromptsCount = messages.filter((m) => m.role === 'user' && !m.isError).length;

  return (
    <div className="chat-shell">
      <header className="chat-header">
        <div className="header-left">
          <div className="brand-dot" />
          <div>
            <div className="header-title-row">
              <span className="header-title">OpenRouter AI</span>
              <button
                type="button"
                className="version-pill"
                onClick={() => onOpenSettings('about')}
                title="Sobre o desenvolvedor, suporte e histórico de versões"
              >
                v{APP_VERSION}
              </button>
            </div>
            <div className="header-subtitle" title={model}>
              {shortModelName}
            </div>
          </div>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() =>
              setPromptsModalState({
                open: true,
                tab: userPromptsCount > 0 ? 'session' : 'saved',
              })
            }
            title="Gerar prompt final da sessão e gerenciar prompts salvos"
            disabled={isSending}
          >
            Prompts{savedPrompts.length > 0 ? ` (${savedPrompts.length})` : ''}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setMessages([])}
            title="Limpar conversa"
            disabled={isSending || messages.length === 0}
          >
            Limpar
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => onOpenSettings('general')}
            title="Configurações, suporte e sobre"
          >
            Config
          </button>
        </div>
      </header>

      <div className="context-bar">
        {isExcelHost ? (
          selection ? (
            <span>
              Aba: <strong>{selection.sheetName}</strong> • Seleção:{' '}
              <strong>{selection.address}</strong>
            </span>
          ) : (
            <span>Excel conectado</span>
          )
        ) : (
          <span className="warn-text">Modo prévia (abra no Excel para editar células)</span>
        )}
        {isExcelHost && (
          <button
            type="button"
            className="refresh-link"
            onClick={() => void refreshSelection()}
            title="Atualizar seleção atual"
          >
            Atualizar
          </button>
        )}
      </div>

      <main className="chat-messages">
        {messages.length === 0 && (
          <div className="empty-state">
            <p className="empty-title">Como posso ajudar na sua planilha?</p>
            <p className="empty-desc">
              Peça para criar tabelas, escrever fórmulas, formatar células, ordenar dados ou gerar gráficos.
            </p>
            <div className="suggestions-list">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="suggestion-chip"
                  onClick={() => void sendMessage(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`msg-row ${msg.role}`}>
            <div className="msg-col">
              <div className={`msg-bubble ${msg.role} ${msg.isError ? 'error' : ''}`}>
                {msg.toolLogs && msg.toolLogs.length > 0 && (
                  <div className="tool-logs">
                    {msg.toolLogs.map((t) => (
                      <div key={t.id} className={`tool-pill ${t.status}`}>
                        <span>{t.status === 'error' ? '✕' : '✓'}</span>
                        <span className="tool-name">{t.name}</span>
                        {t.summary && <span className="tool-summary">({t.summary})</span>}
                      </div>
                    ))}
                  </div>
                )}
                <div className="msg-text">{msg.content}</div>
              </div>
              {msg.role === 'user' && (
                <button
                  type="button"
                  className="msg-save-link"
                  onClick={() =>
                    setPromptsModalState({
                      open: true,
                      tab: 'saved',
                      draftToSave: msg.content,
                    })
                  }
                  title="Salvar este prompt nos seus favoritos"
                >
                  Salvar prompt
                </button>
              )}
            </div>
          </div>
        ))}

        {isSending && (
          <div className="msg-row assistant">
            <div className="msg-bubble assistant pending">
              {liveTools.length > 0 && (
                <div className="tool-logs">
                  {liveTools.map((t) => (
                    <div key={t.id} className={`tool-pill ${t.status}`}>
                      <span>
                        {t.status === 'running' ? '⏳' : t.status === 'error' ? '✕' : '✓'}
                      </span>
                      <span className="tool-name">{t.name}</span>
                      {t.summary && <span className="tool-summary">({t.summary})</span>}
                    </div>
                  ))}
                </div>
              )}
              <div className="typing-indicator">Pensando e operando no Excel...</div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </main>

      {(userPromptsCount > 0 || input.trim().length > 0) && !isSending && (
        <div className="composer-toolbar">
          {userPromptsCount > 0 && (
            <button
              type="button"
              className="consolidate-pill"
              onClick={() =>
                setPromptsModalState({
                  open: true,
                  tab: 'session',
                  autoGenerate: true,
                })
              }
              title="Usa a IA para juntar todos os pedidos desta conversa em um único prompt final"
            >
              Gerar prompt final da sessão ({userPromptsCount})
            </button>
          )}
          {input.trim().length > 0 && (
            <button
              type="button"
              className="save-draft-link"
              onClick={() =>
                setPromptsModalState({
                  open: true,
                  tab: 'saved',
                  draftToSave: input.trim(),
                })
              }
            >
              Salvar texto digitado
            </button>
          )}
        </div>
      )}

      <footer className="chat-composer">
        <textarea
          ref={composerRef}
          className="composer-input"
          rows={2}
          placeholder="Ex: Crie uma planilha de gastos em A1 ou formate a seleção..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isSending}
        />
        <button
          type="button"
          className="send-btn"
          onClick={() => void sendMessage()}
          disabled={isSending || !input.trim()}
        >
          Enviar
        </button>
      </footer>

      {promptsModalState.open && (
        <PromptsModal
          apiKey={apiKey}
          model={model}
          history={messages}
          savedPrompts={savedPrompts}
          initialTab={promptsModalState.tab}
          autoGenerateOnOpen={promptsModalState.autoGenerate}
          initialDraftToSave={promptsModalState.draftToSave}
          onSavePrompt={handleSavePrompt}
          onDeletePrompt={handleDeletePrompt}
          onUsePrompt={handleUsePrompt}
          onClose={() => setPromptsModalState({ open: false, tab: 'saved' })}
        />
      )}
    </div>
  );
};
