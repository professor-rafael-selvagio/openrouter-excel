import React, { useEffect, useRef, useState } from 'react';
import { executeExcelTool, getSelectionSummary } from '../excel/executor';
import { runAgentTurn } from '../services/openrouter';
import type { ChatMessage, SelectionSummary, ToolExecutionLog } from '../types';

interface ChatPanelProps {
  apiKey: string;
  model: string;
  isExcelHost: boolean;
  onOpenSettings: () => void;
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
  const bottomRef = useRef<HTMLDivElement | null>(null);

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

  return (
    <div className="chat-shell">
      <header className="chat-header">
        <div className="header-left">
          <div className="brand-dot" />
          <div>
            <div className="header-title">OpenRouter AI</div>
            <div className="header-subtitle" title={model}>
              {shortModelName}
            </div>
          </div>
        </div>
        <div className="header-actions">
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
            onClick={onOpenSettings}
            title="Configurações"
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

      <footer className="chat-composer">
        <textarea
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
    </div>
  );
};
