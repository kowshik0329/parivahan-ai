import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, Sparkles } from 'lucide-react';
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
    link: '/dashboard',
    linkLabel: 'Go to Citizen Dashboard'
  },
  {
    keywords: ['driving', 'dl', 'practical'],
    response: "To apply for a permanent Driving License (DL), you must hold an active Learner's License for at least 30 days. You can submit the form and book a physical driving slot through the citizen dashboard.",
    link: '/dashboard',
    linkLabel: 'Go to Citizen Dashboard'
  },
  {
    keywords: ['locate', 'rto', 'office', 'map', 'where', 'address'],
    response: "You can find all RTO offices, their address coordinates, contact details, and daily capacities on our RTO Locator map page.",
    link: '/rto-locator',
    linkLabel: 'Open RTO Locator'
  },
  {
    keywords: ['verify', 'scan', 'qr', 'authenticity', 'blockchain'],
    response: "To verify the authenticity of an issued driving license, scan the QR code printed on the PDF certificate. You can also manually search on our public verification page, which checks our tamper-proof blockchain ledger.",
    link: '/verify-license',
    linkLabel: 'Open Verification Portal'
  },
  {
    keywords: ['status', 'track', 'progress', 'application number'],
    response: "Track the progress of your submitted application (Submitted ➔ Document Verification ➔ Test Scheduled ➔ Approved ➔ Issued) using your Application Number on our tracking page.",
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

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<IMessage[]>([
    { sender: 'bot', text: 'Namaste! Welcome to e-Seva Parivahan Helper. I am your virtual assistant. How can I guide you today?' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const handleSendMessage = (text: string) => {
    if (!text.trim()) return;

    const newMsg: IMessage = { sender: 'user', text };
    setMessages(prev => [...prev, newMsg]);
    setInputValue('');

    // Process rules
    const query = text.toLowerCase();
    let replyText = "I'm sorry, I couldn't fully understand that. You can ask me about 'applying for LL/DL', 'finding RTO offices', 'tracking application status', 'submitting grievances', or 'verifying licenses'.";
    let replyLink = undefined;
    let replyLinkLabel = undefined;

    for (const rule of CHAT_RULES) {
      if (rule.keywords.some(keyword => query.includes(keyword))) {
        replyText = rule.response;
        replyLink = rule.link;
        replyLinkLabel = rule.linkLabel;
        break;
      }
    }

    setTimeout(() => {
      setMessages(prev => [...prev, {
        sender: 'bot',
        text: replyText,
        link: replyLink,
        linkLabel: replyLinkLabel
      }]);
    }, 600);
  };

  const handleSuggestionClick = (keyword: string, promptText: string) => {
    handleSendMessage(promptText);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat bubble button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center justify-center w-14 h-14 rounded-full bg-ashoka-900 text-white shadow-xl hover:bg-ashoka-950 transition-all duration-300 hover:scale-105"
          title="Open Assistant Bot"
        >
          <MessageSquare size={24} className="animate-pulse" />
        </button>
      )}

      {/* Chat Panel */}
      {isOpen && (
        <div className="w-[350px] sm:w-[380px] h-[500px] rounded-2xl shadow-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-300">
          {/* Header */}
          <div className="bg-ashoka-900 text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1 bg-white/10 rounded-lg">
                <Bot size={20} className="text-saffron-500" />
              </div>
              <div>
                <h4 className="font-bold text-sm">e-Seva Assistant</h4>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  <span className="text-[10px] text-slate-300">AI Advisor Online</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-200 hover:text-white transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl p-3 text-sm leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-saffron-500 text-white rounded-tr-none'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-200 dark:border-slate-700/50'
                }`}>
                  <p>{m.text}</p>
                  
                  {/* Action Link inside Bot Response */}
                  {m.link && (
                    <button
                      onClick={() => {
                        setIsOpen(false);
                        navigate(m.link!);
                      }}
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-ashoka-900 dark:text-saffron-500 hover:underline"
                    >
                      <Sparkles size={12} className="animate-bounce" />
                      {m.linkLabel || 'Click Here'}
                    </button>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions Pill Tray */}
          <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-none">
            <button
              onClick={() => handleSuggestionClick('apply', 'How do I apply for a license?')}
              className="text-[11px] font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100"
            >
              📝 Apply for LL/DL
            </button>
            <button
              onClick={() => handleSuggestionClick('rto', 'Find RTO offices near me')}
              className="text-[11px] font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100"
            >
              📍 Locate RTO
            </button>
            <button
              onClick={() => handleSuggestionClick('status', 'How to check application status?')}
              className="text-[11px] font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100"
            >
              🔍 Track Status
            </button>
            <button
              onClick={() => handleSuggestionClick('verify', 'Verify my driving license')}
              className="text-[11px] font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100"
            >
              🔗 Blockchain Verify
            </button>
          </div>

          {/* Input Bar */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputValue)}
              placeholder="Ask a question..."
              className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-saffron-500 text-slate-800 dark:text-slate-100"
            />
            <button
              onClick={() => handleSendMessage(inputValue)}
              className="p-2 rounded-xl bg-ashoka-900 text-white hover:bg-ashoka-950 transition-colors"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
