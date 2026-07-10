import { useState } from 'react';
import { User, Bot, Copy, Check, RotateCcw, Brain, ChevronDown, ChevronUp } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Message as MessageType } from '../types';
import { useSettings } from '../contexts/SettingsContext';

interface MessageProps {
  message: MessageType;
  isStreaming?: boolean;
  onRegenerate?: () => void;
}

export default function Message({ message, isStreaming, onRegenerate }: MessageProps) {
  const [copied, setCopied] = useState(false);
  const [thinkOpen, setThinkOpen] = useState(false);
  const { settings } = useSettings();

  const isUser = message.role === 'user';
  const hasThinking = !!message.thinking && settings.showThinking;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <div
      className={`
        group w-full flex gap-3 md:gap-4 px-3 md:px-6 py-4 md:py-5
        animate-slide-up
        ${isUser ? 'bg-transparent' : ''}
      `}
    >
      {/* Avatar */}
      <div className="flex-shrink-0">
        {isUser ? (
          <div className="
            w-8 h-8 md:w-9 md:h-9 rounded-xl
            bg-gradient-to-br from-brand-500 to-brand-700
            flex items-center justify-center shadow-md
          ">
            <User className="w-4 h-4 md:w-5 md:h-5 text-white" />
          </div>
        ) : (
          <div className="
            w-8 h-8 md:w-9 md:h-9 rounded-xl
            bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500
            flex items-center justify-center shadow-md
          ">
            <Bot className="w-4 h-4 md:w-5 md:h-5 text-white" />
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1.5">
          <span className="font-semibold text-sm">
            {isUser ? 'You' : 'GLM-5.2'}
          </span>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
          {message.mode && message.mode !== 'default' && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-brand-500/10 text-brand-600 dark:text-brand-400 font-medium uppercase tracking-wide">
              {message.mode}
            </span>
          )}
        </div>

        {/* Thinking block */}
        {hasThinking && (
          <div className="mb-3">
            <button
              onClick={() => setThinkOpen((o) => !o)}
              className="
                inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg
                bg-violet-500/10 hover:bg-violet-500/20
                text-violet-600 dark:text-violet-400
                text-xs font-medium
                transition-colors
              "
            >
              <Brain className="w-3.5 h-3.5" />
              {thinkOpen ? 'Hide reasoning' : 'Show reasoning'}
              {thinkOpen ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
            </button>
            {thinkOpen && (
              <div className="
                mt-2 px-3 py-2.5 rounded-lg
                bg-violet-500/5 border-l-2 border-violet-500
                text-sm italic text-slate-600 dark:text-slate-300
                animate-slide-up
              ">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {message.thinking || ''}
                </ReactMarkdown>
              </div>
            )}
          </div>
        )}

        {/* Content */}
        <div className="markdown text-[15px] leading-relaxed text-slate-800 dark:text-slate-100">
          {message.content ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          ) : isStreaming ? (
            <TypingDots />
          ) : null}
        </div>

        {/* Actions */}
        {!isUser && !isStreaming && message.content && (
          <div className="flex items-center gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleCopy}
              className="p-1.5 rounded-md hover:bg-white/40 dark:hover:bg-white/10 text-slate-500"
              title="Copy"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
            {onRegenerate && (
              <button
                onClick={onRegenerate}
                className="p-1.5 rounded-md hover:bg-white/40 dark:hover:bg-white/10 text-slate-500"
                title="Regenerate"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1.5 py-1">
      <span
        className="w-2 h-2 rounded-full bg-brand-500 animate-typing"
        style={{ animationDelay: '0ms' }}
      />
      <span
        className="w-2 h-2 rounded-full bg-brand-500 animate-typing"
        style={{ animationDelay: '150ms' }}
      />
      <span
        className="w-2 h-2 rounded-full bg-brand-500 animate-typing"
        style={{ animationDelay: '300ms' }}
      />
    </span>
  );
}
