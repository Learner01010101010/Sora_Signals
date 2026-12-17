import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useInView } from '../hooks/useInView';
import { getApiUrl } from '../utils/api';
import { ArrowRightIcon } from './Icons';
import './SoraPilotSection.css';

const SUGGESTED_QUESTIONS = [
  'Why did ETH/USDC on HeliosEX → OrbitPool turn negative after fees?',
  'Compare $5k vs $100k sizing on ETH/USDC HeliosEX → PulseSwap v3.',
  'What minimum capital clears fixed gas on Arbitrum CEX → DEX routes?',
  'How does SoraSignals filter out thin-book liquidity traps?',
] as const;

const CHAT_HISTORY_LIMIT = 12;

interface SoraPilotMessage {
  role: 'user' | 'model';
  text: string;
}

function getResponseField(payload: unknown, field: 'reply' | 'error') {
  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    return undefined;
  }

  const value = (payload as Record<string, unknown>)[field];
  return typeof value === 'string' ? value : undefined;
}

export function SoraPilotSection() {
  const { ref, isVisible } = useInView<HTMLElement>();
  const [messages, setMessages] = useState<SoraPilotMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState<string | null>(null);
  const transcriptRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const transcript = transcriptRef.current;
    if (transcript) {
      transcript.scrollTop = transcript.scrollHeight;
    }
  }, [messages, pendingMessage, isSending, error]);

  const submitMessage = async (rawMessage: string) => {
    const message = rawMessage.trim();
    if (!message || isSending) return;

    setIsSending(true);
    setError(null);
    setPendingMessage(message);

    const history = messages.slice(-CHAT_HISTORY_LIMIT).map(({ role, text }) => ({
      role,
      content: text,
    }));

    try {
      const response = await fetch(getApiUrl('/api/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          history,
          savedRoutes: JSON.parse(localStorage.getItem('sorasignals.savedRoutes') || '[]'),
        }),
      });

      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        throw new Error('The SoraPilot backend returned an invalid response.');
      }

      if (!response.ok) {
        throw new Error(
          getResponseField(payload, 'error') ??
            'SoraPilot could not respond. Please try again.',
        );
      }

      const reply = getResponseField(payload, 'reply');
      if (!reply?.trim()) {
        throw new Error('The SoraPilot backend returned an empty response.');
      }

      setMessages((current) => [
        ...current,
        { role: 'user', text: message },
        { role: 'model', text: reply.trim() },
      ]);
      setDraft('');
      setSelectedQuestion(message);
    } catch (requestError) {
      setError(
        requestError instanceof TypeError
          ? 'Could not reach SoraPilot. Check the backend URL and ensure the backend is running.'
          : requestError instanceof Error
            ? requestError.message
            : 'SoraPilot could not respond. Please try again.',
      );
    } finally {
      setPendingMessage(null);
      setIsSending(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitMessage(draft);
  };

  return (
    <section
      id="sorapilot"
      ref={ref}
      className="sorapilot-section"
      aria-labelledby="sorapilot-heading"
    >
      <div className="container sorapilot-grid">
        <div className={`reveal ${isVisible ? 'is-visible' : ''}`}>
          <span className="editorial-kicker">08 · SoraPilot AI Assistant</span>
          <h2 id="sorapilot-heading" className="editorial-heading">
            Meet SoraPilot, your spread diagnostics copilot.
          </h2>
          <p className="editorial-lead">
            SoraPilot is SoraSignals’ built-in AI assistant designed to help
            traders interpret fee friction, liquidity depth, and arbitrage
            calculations.
          </p>

          <div className="sorapilot-backend-notice">
            <strong>Gemini via the local backend:</strong> Responses use the
            server-side Gemini API key in <code>backend/.env</code>. Market
            questions may use verified Binance, Uniswap V3 and arbitrage
            snapshots from the backend; stale or unavailable data is identified.
          </div>

          <div
            className="prompt-list"
            role="group"
            aria-label="Suggested SoraPilot questions"
          >
            {SUGGESTED_QUESTIONS.map((question) => (
              <button
                key={question}
                type="button"
                className="prompt-btn"
                aria-pressed={question === selectedQuestion}
                disabled={isSending}
                onClick={() => void submitMessage(question)}
              >
                <span>{question}</span>
                <ArrowRightIcon />
              </button>
            ))}
          </div>
        </div>

        <div
          className={`sorapilot-console reveal ${isVisible ? 'is-visible' : ''}`}
        >
          <div className="console-head">
            <div>
              <h3 className="console-title">SoraPilot Chat</h3>
              <span className="preview-panel-sub">
                Gemini responses · Routed through backend
              </span>
            </div>
          </div>

          <div className="console-body">
            <div
              ref={transcriptRef}
              className="chat-transcript"
              role="log"
              aria-label="SoraPilot conversation"
              aria-live="polite"
              aria-relevant="additions text"
            >
              {messages.length === 0 && !pendingMessage && (
                <p className="chat-welcome">
                  Ask about arbitrage, spreads, fees, or calculations—or choose
                  a suggested question.
                </p>
              )}

              {messages.map((message, index) =>
                message.role === 'user' ? (
                  <div key={`${index}-user`} className="msg-user">
                    {message.text}
                  </div>
                ) : (
                  <article key={`${index}-model`} className="msg-assistant">
                    <span className="msg-assistant-name">SoraPilot · Gemini</span>
                    <p className="msg-assistant-text">{message.text}</p>
                  </article>
                ),
              )}

              {pendingMessage && (
                <div className="msg-user msg-user--pending">{pendingMessage}</div>
              )}

              {isSending && (
                <div className="chat-loading" role="status">
                  <span className="chat-loading-spinner" aria-hidden="true" />
                  SoraPilot is thinking…
                </div>
              )}
            </div>

            <form className="chat-composer" onSubmit={handleSubmit}>
              <label className="sr-only" htmlFor="sorapilot-message">
                Ask SoraPilot a question
              </label>
              <input
                id="sorapilot-message"
                type="text"
                value={draft}
                maxLength={2000}
                disabled={isSending}
                placeholder="Ask a follow-up question…"
                onChange={(event) => {
                  setDraft(event.target.value);
                  setError(null);
                }}
              />
              <button type="submit" disabled={isSending || !draft.trim()}>
                {isSending ? 'Sending…' : 'Send'}
              </button>
            </form>

            {error && (
              <p className="chat-error" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="console-footer">
            Gemini replies through the backend. Figures on this page remain
            illustrative; there is no live exchange data or trade execution.
          </div>
        </div>
      </div>
    </section>
  );
}
