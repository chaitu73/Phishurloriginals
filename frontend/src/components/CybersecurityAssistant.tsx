import { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Shield, Sparkles, RotateCcw } from 'lucide-react';
import { isAxiosError } from 'axios';
import { Link } from 'react-router-dom';
import { assistantApi, scanApi } from '@/services/api';
import { normalizeUrl } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

interface Message {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
}

const INITIAL_MESSAGES: Message[] = [
  {
    id: '1',
    sender: 'bot',
    text: `Hi! I'm the PhishURLOriginals project assistant. Ask me about this project's features, setup, URL scans, or troubleshooting.

Sign in to chat with the AI or analyze a URL.`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  },
];

export function CybersecurityAssistant() {
  const { user, isLoading } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const palette = {
    toggle: 'bg-brand-white text-brand-midnight shadow-brand-midnight/15 hover:shadow-brand-midnight/25 border border-brand-midnight/30',
    status: 'bg-brand-white border-brand-midnight',
    window: 'bg-brand-white/95 border-brand-midnight/15',
    header: 'bg-brand-midnight border-brand-white/10',
    avatar: 'bg-brand-white/10 border-brand-white/20',
    icon: 'text-brand-white',
    title: 'text-brand-white',
    badge: 'bg-brand-white/10 text-brand-white border-brand-white/20',
    online: 'text-brand-white/70',
    onlineDot: 'bg-brand-white',
    close: 'hover:bg-brand-white/10 text-brand-white/70 hover:text-brand-white',
    botAvatar: 'bg-brand-midnight/5 border-brand-midnight/10',
    botIcon: 'text-brand-midnight',
    userMessage: 'bg-brand-midnight text-brand-white rounded-tr-none',
    botMessage: 'bg-brand-midnight/5 text-brand-midnight rounded-tl-none border border-brand-midnight/10',
    timestamp: 'text-brand-midnight/50',
    typing: 'text-brand-midnight/60 bg-brand-midnight/5',
    inputNote: 'text-brand-midnight/70',
    form: 'border-brand-midnight/10 bg-brand-white/80',
    input: 'bg-brand-white border-brand-midnight/20 text-brand-midnight placeholder-brand-midnight/50 focus:ring-brand-midnight/40',
    send: 'bg-brand-midnight hover:bg-brand-midnight/90 text-brand-white',
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const createMessage = (sender: Message['sender'], text: string): Message => ({
    id: crypto.randomUUID(),
    sender,
    text,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  });

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = input.trim();
    if (!query || isTyping) return;

    const userMsg = createMessage('user', query);

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const isUrlPattern = query.includes('.') && (query.startsWith('http') || query.includes('com') || query.includes('net') || query.includes('org') || query.includes('xyz') || query.includes('top'));

      if (isUrlPattern) {
        if (!user) {
          setMessages(prev => [...prev, createMessage('bot', 'Please sign in or create an account before analyzing a URL.')]);
          return;
        }

        const tempMsg = createMessage('bot', `Analyzing URL: ${query}...`);
        setMessages(prev => [...prev, tempMsg]);

        try {
          const scan = await scanApi.submitScan(normalizeUrl(query));
          const resultText = `🛡️ **Scan Completed for ${scan.domain}**:
• **Classification**: ${scan.classification}
• **Risk Score**: ${scan.riskScore} / 100 (${scan.riskScore >= 75 ? 'CRITICAL RISK' : scan.riskScore >= 50 ? 'HIGH RISK' : scan.riskScore >= 25 ? 'MODERATE' : 'LOW RISK'})
• **Detection Confidence**: ${Math.round((scan.confidence ?? 0.5) * 100)}%
• **Recommendation**: ${scan.recommendation}

You can view the full detailed report on your dashboard!`;

          setMessages(prev => [...prev.filter(m => m.id !== tempMsg.id), createMessage('bot', resultText)]);
        } catch (err) {
          const errorMessage = isAxiosError(err) && err.response?.status === 401
            ? 'Your session has expired. Please sign in again before analyzing a URL.'
            : 'URL analysis could not be completed. Please try again later.';
          setMessages(prev => [...prev.filter(m => m.id !== tempMsg.id), createMessage('bot', errorMessage)]);
        }
      } else {
        if (!user) {
          setMessages(prev => [...prev, createMessage('bot', 'Please sign in or create an account to chat with the project assistant.')]);
          return;
        }

        const history = [...messages, userMsg]
          .filter(message => message.id !== '1')
          .slice(-16)
          .map(message => ({
            role: message.sender === 'user' ? 'user' as const : 'assistant' as const,
            content: message.text,
          }));
        const { reply } = await assistantApi.chat(history);
        setMessages(prev => [...prev, createMessage('bot', reply)]);
      }
    } catch (err) {
      const errorMessage = isAxiosError<{ message?: string }>(err)
        ? err.response?.data?.message ?? 'The project assistant could not reply. Please try again later.'
        : 'The project assistant could not reply. Please try again later.';
      setMessages(prev => [...prev, createMessage('bot', errorMessage)]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className={`relative group flex items-center justify-center w-14 h-14 rounded-full ${palette.toggle} shadow-xl hover:scale-105 transition-all duration-300`}
          title="Open phishurloriginals Assistant"
        >
          <Bot size={26} />
          <span className={`absolute -top-1 -right-1 w-4 h-4 border-2 rounded-full animate-pulse ${palette.status}`} />
        </button>
      )}

      {/* Chat Window Container */}
      {isOpen && (
        <div className={`w-[calc(100vw-2rem)] sm:w-[420px] h-[min(580px,calc(100dvh-3rem))] ${palette.window} backdrop-blur-xl rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-fadeIn`}>
          {/* Header */}
          <div className={`p-4 ${palette.header} border-b flex items-center justify-between`}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-full ${palette.avatar} border flex items-center justify-center`}>
                <Bot size={20} className={palette.icon} />
              </div>
              <div>
                <p className={`font-bold text-sm ${palette.title} flex items-center gap-1.5`}>
                  Project Assistant
                </p>
                <p className={`text-xs ${palette.online} flex items-center gap-1 font-mono`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${palette.onlineDot}`} />
                  PhishURLOriginals only
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setMessages([createMessage('bot', 'What would you like to know about the PhishURLOriginals project?')])}
                disabled={isTyping}
                className={`p-1.5 rounded-lg transition-colors ${palette.close}`}
                title="Start a new chat"
                aria-label="Start a new chat"
              >
                <RotateCcw size={16} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className={`p-1.5 rounded-lg transition-colors ${palette.close}`}
                aria-label="Close assistant"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 font-sans text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 max-w-[90%] ${m.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
              >
                {m.sender === 'bot' && (
                  <div className={`w-7 h-7 rounded-full ${palette.botAvatar} border flex items-center justify-center flex-shrink-0 mt-0.5`}>
                    <Shield size={14} className={palette.botIcon} />
                  </div>
                )}
                <div
                  className={`p-3 rounded-2xl leading-relaxed ${
                    m.sender === 'user'
                      ? palette.userMessage
                      : palette.botMessage
                  }`}
                >
                  <div className="whitespace-pre-line">{m.text}</div>
                  <span className={`text-[9px] block mt-1.5 font-mono opacity-60 text-right ${palette.timestamp}`}>
                    {m.timestamp}
                  </span>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className={`flex gap-2 items-center text-xs italic p-2 rounded-xl w-fit ${palette.typing}`}>
                <Sparkles size={13} className={`${palette.botIcon} animate-spin`} />
                Thinking...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          {!user && !isLoading && (
            <p className={`px-4 pb-2 text-[10px] ${palette.inputNote}`}>
              Sign in to chat or analyze URLs.{' '}
              <Link to="/login" className="font-semibold underline underline-offset-2">Login</Link>
              {' '}or{' '}
              <Link to="/register" className="font-semibold underline underline-offset-2">create an account</Link>.
            </p>
          )}
          <form onSubmit={handleSend} className={`p-3 border-t flex gap-2 items-end ${palette.form}`}>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  e.currentTarget.form?.requestSubmit();
                }
              }}
              rows={1}
              maxLength={2000}
              placeholder={isLoading ? 'Checking your account...' : 'Ask about this project...'}
              className={`flex-1 resize-none border rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 ${palette.input}`}
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping || isLoading}
              className={`w-9 h-9 rounded-xl flex items-center justify-center disabled:opacity-40 transition-all ${palette.send}`}
              aria-label="Send message"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
