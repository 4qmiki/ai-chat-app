import { useEffect, useRef } from 'react';
import { Sparkles, Code2, Palette, Briefcase, Brain, Zap, Shield, Globe } from 'lucide-react';
import type { ChatMode } from '../types';
import Message from './Message';
import { useChat } from '../contexts/ChatContext';

interface ChatAreaProps {
  onPickPrompt: (text: string, mode: ChatMode) => void;
}

const SUGGESTIONS: { icon: typeof Sparkles; title: string; subtitle: string; prompt: string; mode: ChatMode; color: string }[] = [
  {
    icon: Code2,
    title: 'Write a React component',
    subtitle: 'TypeScript + Tailwind CSS',
    prompt: 'Write a reusable React + TypeScript + Tailwind modal component with accessibility features.',
    mode: 'coding',
    color: 'from-emerald-500 to-cyan-600',
  },
  {
    icon: Palette,
    title: 'Story opening line',
    subtitle: 'Creative writing',
    prompt: 'Write a captivating opening paragraph for a sci-fi novel about first contact.',
    mode: 'creative',
    color: 'from-pink-500 to-purple-600',
  },
  {
    icon: Briefcase,
    title: 'Business strategy',
    subtitle: 'Professional analysis',
    prompt: 'Give me a SWOT analysis for launching a SaaS product targeting small businesses.',
    mode: 'professional',
    color: 'from-blue-500 to-indigo-600',
  },
  {
    icon: Brain,
    title: 'Solve a puzzle',
    subtitle: 'Step-by-step reasoning',
    prompt: 'A farmer has 17 sheep. All but 9 die. How many are left? Walk me through the reasoning.',
    mode: 'thinking',
    color: 'from-violet-500 to-fuchsia-600',
  },
  {
    icon: Zap,
    title: 'Quick tip',
    subtitle: 'Productivity',
    prompt: 'Give me 5 productivity tips I can apply today in under 5 minutes each.',
    mode: 'default',
    color: 'from-amber-500 to-orange-600',
  },
  {
    icon: Shield,
    title: 'Security review',
    subtitle: 'Best practices',
    prompt: 'Review the OWASP Top 10 and explain the top 3 most critical vulnerabilities.',
    mode: 'professional',
    color: 'from-red-500 to-rose-600',
  },
];

export default function ChatArea({ onPickPrompt }: ChatAreaProps) {
  const { activeChat, isStreaming, streamingChatId } = useChat();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [activeChat?.messages.length, activeChat?.messages[activeChat.messages.length - 1]?.content]);

  const messages = activeChat?.messages || [];
  const isEmpty = messages.length === 0;
  const lastMsgStreaming =
    isStreaming &&
    streamingChatId === activeChat?.id &&
    messages[messages.length - 1]?.role === 'assistant';

  return (
    <div
      ref={scrollRef}
      className="flex-1 overflow-y-auto"
    >
      {isEmpty ? (
        <WelcomeScreen onPickPrompt={onPickPrompt} />
      ) : (
        <div className="max-w-3xl mx-auto pb-6">
          {messages.map((msg, idx) => (
            <Message
              key={msg.id}
              message={msg}
              isStreaming={
                lastMsgStreaming &&
                idx === messages.length - 1 &&
                msg.role === 'assistant'
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function WelcomeScreen({ onPickPrompt }: { onPickPrompt: (text: string, mode: ChatMode) => void }) {
  return (
    <div className="h-full flex items-center justify-center px-4 py-8 animate-fade-in">
      <div className="max-w-3xl w-full text-center">
        {/* Hero logo */}
        <div className="mb-6 inline-flex items-center justify-center">
          <div className="relative">
            <div
              className="
                w-20 h-20 md:w-24 md:h-24 rounded-3xl
                bg-gradient-to-br from-brand-500 via-violet-500 to-fuchsia-500
                flex items-center justify-center
                shadow-glow animate-float
              "
            >
              <Sparkles className="w-10 h-10 md:w-12 md:h-12 text-white" />
            </div>
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-brand-500 via-violet-500 to-fuchsia-500 blur-2xl opacity-40 animate-pulse-slow -z-10" />
          </div>
        </div>

        <h1 className="text-3xl md:text-5xl font-bold mb-3 text-balance">
          <span className="bg-gradient-to-r from-brand-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
            Hello, I'm GLM-5.2
          </span>
        </h1>
        <p className="text-base md:text-lg text-slate-600 dark:text-slate-300 max-w-xl mx-auto text-balance">
          Your AI assistant powered by{' '}
          <strong className="font-semibold text-brand-600 dark:text-brand-400">NVIDIA NIM</strong>.
          Pick a starter prompt or ask me anything.
        </p>

        {/* Features row */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="px-3 py-1.5 rounded-full bg-white/40 dark:bg-white/5 border border-white/20 dark:border-white/10 backdrop-blur-sm">
            ⚡ Streaming responses
          </span>
          <span className="px-3 py-1.5 rounded-full bg-white/40 dark:bg-white/5 border border-white/20 dark:border-white/10 backdrop-blur-sm">
            🧠 Deep reasoning
          </span>
          <span className="px-3 py-1.5 rounded-full bg-white/40 dark:bg-white/5 border border-white/20 dark:border-white/10 backdrop-blur-sm">
            💾 Chat history
          </span>
          <span className="px-3 py-1.5 rounded-full bg-white/40 dark:bg-white/5 border border-white/20 dark:border-white/10 backdrop-blur-sm">
            🎨 Glassmorphism UI
          </span>
        </div>

        {/* Suggestion cards */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
          {SUGGESTIONS.map((s, i) => {
            const Icon = s.icon;
            return (
              <button
                key={i}
                onClick={() => onPickPrompt(s.prompt, s.mode)}
                className="
                  group text-left p-4 rounded-2xl
                  glass hover:shadow-glass-lg
                  transform hover:scale-[1.02] hover:-translate-y-0.5
                  transition-all duration-300
                  animate-slide-up
                "
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="flex items-start gap-3">
                  <div className={`
                    w-10 h-10 rounded-xl flex-shrink-0
                    bg-gradient-to-br ${s.color}
                    flex items-center justify-center shadow-md
                    group-hover:scale-110 transition-transform
                  `}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm">{s.title}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {s.subtitle}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <p className="mt-8 text-[11px] text-slate-400 dark:text-slate-500 inline-flex items-center gap-1">
          <Globe className="w-3 h-3" />
          Model: GLM-5.2 via integrate.api.nvidia.com
        </p>
      </div>
    </div>
  );
}
