import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { Send, Square, Paperclip, Mic } from 'lucide-react';
import { useChat } from '../contexts/ChatContext';
import { useSettings } from '../contexts/SettingsContext';
import type { ChatMode } from '../types';

interface InputAreaProps {
  mode: ChatMode;
}

export default function InputArea({ mode }: InputAreaProps) {
  const { sendMessage, isStreaming, abortStream } = useChat();
  const { hasApiKey } = useSettings();
  const [text, setText] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-grow
  useEffect(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = 'auto';
    textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
  }, [text]);

  // Focus on mount
  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const handleSend = () => {
    const t = text.trim();
    if (!t || isStreaming) return;
    sendMessage(t, mode);
    setText('');
    requestAnimationFrame(() => {
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    });
  };

  const handleKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const placeholderText = !hasApiKey
    ? '⚙️ Set your API key in Settings to start…'
    : isStreaming
    ? 'GLM-5.2 is thinking…'
    : `Message GLM-5.2 (${mode === 'default' ? 'default' : mode} mode)…`;

  return (
    <div className="flex-shrink-0 px-3 md:px-6 pb-4 pt-2 z-10">
      <div className="max-w-3xl mx-auto">
        <div
          className={`
            relative rounded-2xl
            glass-strong
            shadow-glass
            transition-all duration-200
            ${isFocused ? 'ring-2 ring-brand-500/40 shadow-glass-lg' : ''}
          `}
        >
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKey}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholderText}
            rows={1}
            disabled={isStreaming}
            className="
              w-full resize-none bg-transparent
              px-4 md:px-5 pt-3.5 pb-12
              text-[15px] leading-relaxed
              placeholder:text-slate-400 dark:placeholder:text-slate-500
              focus:outline-none
              disabled:opacity-60
              max-h-[200px]
            "
          />

          {/* Bottom toolbar */}
          <div className="absolute left-3 right-3 bottom-3 flex items-center justify-between">
            <div className="flex items-center gap-1">
              <span className={`
                px-2 py-0.5 rounded-md text-[11px] font-medium
                ${
                  mode === 'coding'
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : mode === 'creative'
                    ? 'bg-pink-500/15 text-pink-600 dark:text-pink-400'
                    : mode === 'professional'
                    ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                    : mode === 'thinking'
                    ? 'bg-violet-500/15 text-violet-600 dark:text-violet-400'
                    : 'bg-slate-500/15 text-slate-600 dark:text-slate-400'
                }
              `}>
                {mode === 'default' ? 'Default' : mode[0].toUpperCase() + mode.slice(1)} mode
              </span>
              <span className="text-[11px] text-slate-400 hidden sm:inline ml-1">
                · Shift+Enter for newline
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => alert('File upload coming soon — paste text directly for now.')}
                className="p-1.5 rounded-lg hover:bg-white/30 dark:hover:bg-white/10 text-slate-500"
                title="Attach file (coming soon)"
              >
                <Paperclip className="w-4 h-4" />
              </button>
              <button
                onClick={() => alert('Voice input coming soon.')}
                className="p-1.5 rounded-lg hover:bg-white/30 dark:hover:bg-white/10 text-slate-500 hidden sm:inline-flex"
                title="Voice input (coming soon)"
              >
                <Mic className="w-4 h-4" />
              </button>

              {isStreaming ? (
                <button
                  onClick={abortStream}
                  className="
                    flex items-center gap-1.5 px-3 py-1.5 rounded-xl
                    bg-red-500 hover:bg-red-600 text-white text-sm font-medium
                    shadow-md
                    transition-all
                  "
                  title="Stop generation"
                >
                  <Square className="w-3.5 h-3.5" fill="currentColor" />
                  Stop
                </button>
              ) : (
                <button
                  onClick={handleSend}
                  disabled={!text.trim()}
                  className={`
                    flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium
                    transition-all
                    ${
                      text.trim()
                        ? 'bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white shadow-md hover:shadow-lg transform hover:scale-105'
                        : 'bg-slate-300/40 dark:bg-slate-700/40 text-slate-400 cursor-not-allowed'
                    }
                  `}
                  title="Send (Enter)"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-slate-400 dark:text-slate-500 mt-2.5">
          GLM-5.2 can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
}
