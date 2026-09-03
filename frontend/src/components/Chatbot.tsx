import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, Sparkles, ArrowRight, Compass, ShieldCheck, FileSearch, AlertCircle, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface IMessage {
  sender: 'user' | 'bot';
  text: string;
  link?: string;
  linkLabel?: string;
}

const CHAT_RULES = [
  {
    keywords: ['apply', 'learner', 'll', 'form', 'learners'],
    response: "To apply for a Learner's License (LL), register or log in, head to your Citizen Dashboard, and click 'Apply for Learner's License'. The process is 100% online!",
    link: '/ll-apply',
    linkLabel: 'Apply for Learner License'
  },
  {
    keywords: ['driving', 'dl', 'practical'],
    response: "To apply for a permanent Driving License (DL), you must hold an active Learner's License for at least 30 days. You can submit the form and book a physical driving slot through the portal.",
    link: '/dl-apply',
    linkLabel: 'Apply for Permanent DL'
  },
  {
    keywords: ['locate', 'rto', 'office', 'map', 'where', 'address'],
    response: "You can find all RTO offices, their address coordinates, contact details, and daily capacities on our interactive RTO Locator map.",
    link: '/rto-locator',
    linkLabel: 'Open RTO Locator'
  },
  {
    keywords: ['verify', 'scan', 'qr', 'authenticity', 'blockchain'],
    response: "To verify the authenticity of an issued driving license, scan the QR code printed on the certificate or search on our public verification portal backed by cryptographic blockchain blocks.",
    link: '/verify-license',
    linkLabel: 'Open Verification Portal'
  },
  {
    keywords: ['status', 'track', 'progress', 'application number'],
    response: "Track the real-time stage of your submitted application (Submitted ➔ Document Verification ➔ Slot Scheduled ➔ Approved ➔ Issued) using your Application Number on our status tracker.",
    link: '/track-status',
    linkLabel: 'Track Application Status'
  },
  {
    keywords: ['grievance', 'complain', 'ticket', 'failed', 'issue'],
    response: "If you faced any portal issues, payment failures, or processing delays, you can register an official grievance ticket. Our team will review and reply within 24 hours.",
    link: '/grievances',
    linkLabel: 'Open Grievance Desk'
  }
];

const SUGGESTIONS = [
  { label: 'Apply for LL/DL', query: 'How do I apply for a license?', icon: FileText },
  { label: 'Track Status', query: 'How to check my application status?', icon: FileSearch },
  { label: 'Find RTO', query: 'Find RTO offices near me', icon: Compass },
  { label: 'Verify License', query: 'Verify my driving license', icon: ShieldCheck },
  { label: 'File Grievance', query: 'I have an issue with my application', icon: AlertCircle }
];

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<IMessage[]>([
    {
      sender: 'bot',
      text: 'Namaste! Welcome to e-Seva Parivahan Helper. I am your virtual assistant. Ask me about licensing steps, tracking applications, RTO locations, or verification.'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Listen for global open event (e.g. from Home page banner)
  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener('open-chatbot', handleOpen);
    return () => window.removeEventListener('open-chatbot', handleOpen);
  }, []);

  const handleSendMessage = (text: string) => {
    if (!text.trim()) return;

    const newMsg: IMessage = { sender: 'user', text };
    setMessages((prev) => [...prev, newMsg]);
    setInputValue('');
    setIsTyping(true);

    const query = text.toLowerCase();
    let replyText =
      "I'm sorry, I couldn't fully understand that. You can ask me about 'applying for LL/DL', 'finding RTO offices', 'tracking application status', 'submitting grievances', or 'verifying licenses'.";
    let replyLink: string | undefined = undefined;
    let replyLinkLabel: string | undefined = undefined;

    for (const rule of CHAT_RULES) {
      if (rule.keywords.some((keyword) => query.includes(keyword))) {
        replyText = rule.response;
        replyLink = rule.link;
        replyLinkLabel = rule.linkLabel;
        break;
      }
    }

    setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: replyText,
          link: replyLink,
          linkLabel: replyLinkLabel
        }
      ]);
    }, 450);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating launcher bubble */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-4 h-14 rounded-full bg-ashoka-900 text-white shadow-2xl hover:bg-ashoka-950 transition-all duration-300 hover:scale-105 border-2 border-saffron-500/80 focus:outline-none focus:ring-4 focus:ring-saffron-500/30"
          title="Open Parivahan AI Assistant"
          aria-label="Open Parivahan AI Assistant"
        >
          <div className="relative">
            <Bot size={22} className="text-saffron-400" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-ashoka-900" />
          </div>
          <span className="text-xs font-bold hidden sm:inline tracking-wide">Parivahan AI</span>
        </button>
      )}

      {/* Chat Panel Container */}
      {isOpen && (
        <div className="w-[90vw] sm:w-[380px] h-[520px] max-h-[85vh] rounded-3xl shadow-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="bg-ashoka-900 text-white p-4 flex items-center justify-between border-b border-ashoka-950">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-saffron-400">
                <Bot size={18} />
              </div>
              <div>
                <h4 className="font-bold text-sm leading-tight flex items-center gap-1.5">
                  <span>Parivahan Seva Assistant</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                </h4>
                <p className="text-[10px] text-slate-300">Automated Civic Intelligence</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close Assistant"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs bg-slate-50/50 dark:bg-slate-950/40">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 leading-relaxed shadow-sm ${
                    m.sender === 'user'
                      ? 'bg-ashoka-900 text-white rounded-tr-none'
                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-none border border-slate-200/80 dark:border-slate-700/60'
                  }`}
                >
                  <p>{m.text}</p>

                  {/* Context Link */}
                  {m.link && (
                    <button
                      onClick={() => {
                        setIsOpen(false);
                        navigate(m.link!);
                      }}
                      className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-saffron-600 dark:text-saffron-400 hover:underline pt-1 border-t border-slate-100 dark:border-slate-700 w-full text-left"
                    >
                      <Sparkles size={13} />
                      <span>{m.linkLabel || 'Open Page'}</span>
                      <ArrowRight size={12} />
                    </button>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-slate-800 rounded-2xl rounded-tl-none p-3 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick-action Suggestion Tray */}
          <div className="px-3 py-2 border-t border-slate-200/60 dark:border-slate-800 bg-white dark:bg-slate-900 flex gap-2 overflow-x-auto scrollbar-none">
            {SUGGESTIONS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(item.query)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold whitespace-nowrap px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-saffron-500 hover:text-saffron-600 dark:hover:text-saffron-400 transition-colors shrink-0"
                >
                  <Icon size={12} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Input Bar */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputValue)}
              placeholder="Ask a question about licenses or services..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-saffron-500"
            />
            <button
              onClick={() => handleSendMessage(inputValue)}
              disabled={!inputValue.trim()}
              className="p-2 rounded-xl bg-ashoka-900 text-white hover:bg-ashoka-950 disabled:opacity-40 transition-colors shadow-sm"
              aria-label="Send message"
            >
              <Send size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
