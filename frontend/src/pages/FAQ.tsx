import React, { useState } from 'react';
import { Search, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

interface IFaqItem {
  question: string;
  answer: string;
  category: 'LL' | 'DL' | 'PAYMENT' | 'GENERAL';
}

const FAQ_ITEMS: IFaqItem[] = [
  {
    category: 'LL',
    question: "How do I apply for a Learner's License (LL)?",
    answer: "You can apply for a Learner's License online by registering as a citizen, filling out the multi-step LL application form, uploading your photo, signature, age proof, and address proof. Once documents are uploaded, pay the simulated fee and book a mock online test slot."
  },
  {
    category: 'LL',
    question: "What happens during the LL Mock Test?",
    answer: "The LL mock test is a 10-question MCQ examination covering Indian road safety rules, signals, and signage. You have a 5-minute timer. Scoring 60% (6 correct answers) or higher immediately issues your Learner's License."
  },
  {
    category: 'DL',
    question: "When am I eligible to apply for a permanent Driving License (DL)?",
    answer: "You are eligible to apply for a permanent Driving License (DL) after holding an active Learner's License (LL) for a minimum of 30 days. You will need to book a practical driving test slot at your local RTO center."
  },
  {
    category: 'DL',
    question: "How does the blockchain verify license authenticity?",
    answer: "Each issued license has its metadata hashed and signed into blocks on our simulated local blockchain ledger. If anyone modifies the license records directly in the database without performing the proof-of-work block mining, the chain seal checks will fail on the public verify portal."
  },
  {
    category: 'PAYMENT',
    question: "Is this portal linked to actual banking gateways?",
    answer: "No. This application is an educational hackathon simulation. All payment orders are simulated. You can select 'Simulate Success' or 'Simulate Failure' to test receipt generation without using actual currency or credit cards."
  },
  {
    category: 'GENERAL',
    question: "How does the AI OCR Auto-verification work?",
    answer: "When you upload an age or address proof, our integrated Tesseract.js engine extracts the text. It analyzes the scan for names and birthdates, comparing them with the values claimed on your registration form, and flags mismatch warnings for RTO officers."
  },
  {
    category: 'GENERAL',
    question: "What accessibility utilities are available?",
    answer: "We support: 1. High Contrast color mode (yellow-black contrast matching WCAG standard). 2. Variable font sizes (A-, A, A+ controls in header). 3. Web Speech TTS (Text-to-Speech) voice guidance toggled from the bottom left speaker button."
  }
];

const FAQ: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<'ALL' | 'LL' | 'DL' | 'PAYMENT' | 'GENERAL'>('ALL');
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  const toggleExpand = (idx: number) => {
    setExpandedIdx(expandedIdx === idx ? null : idx);
  };

  const filteredFaqs = FAQ_ITEMS.filter((item, idx) => {
    const matchesCat = selectedCat === 'ALL' || item.category === selectedCat;
    const matchesSearch = 
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl min-h-screen space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-sans flex items-center gap-1.5">
          <HelpCircle className="text-saffron-500" />
          Frequently Asked Questions
        </h2>
        <p className="text-xs text-slate-500">Find quick answers about licensing workflows, payments, and portal features.</p>
      </div>

      {/* Search and Tabs */}
      <div className="space-y-3">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search FAQs by keywords..."
            className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-saffron-500"
          />
          <Search size={14} className="absolute left-3 top-3.5 text-slate-400" />
        </div>

        {/* Tab Controls */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none text-xs font-bold text-slate-500">
          {(['ALL', 'LL', 'DL', 'PAYMENT', 'GENERAL'] as const).map(cat => {
            const isActive = selectedCat === cat;
            return (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCat(cat);
                  setExpandedIdx(null);
                }}
                className={`px-3 py-1.5 rounded-lg border transition-colors ${
                  isActive 
                    ? 'bg-ashoka-900 dark:bg-saffron-500 text-white border-transparent'
                    : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {cat === 'ALL' ? 'Show All' : cat === 'LL' ? 'Learner License' : cat === 'DL' ? 'Driving License' : cat === 'PAYMENT' ? 'Payments' : 'General'}
              </button>
            );
          })}
        </div>
      </div>

      {/* FAQ list */}
      <div className="space-y-4">
        {filteredFaqs.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-10">No FAQ articles found matching your query.</p>
        ) : (
          filteredFaqs.map((faq, idx) => {
            const isExpanded = expandedIdx === idx;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl shadow-sm overflow-hidden transition-all"
              >
                <button
                  onClick={() => toggleExpand(idx)}
                  className="w-full p-4 text-left flex justify-between items-center gap-4 focus:outline-none"
                >
                  <span className="font-bold text-xs md:text-sm text-slate-800 dark:text-slate-200 leading-normal">
                    {faq.question}
                  </span>
                  {isExpanded ? (
                    <ChevronUp size={16} className="text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown size={16} className="text-slate-400 shrink-0" />
                  )}
                </button>
                {isExpanded && (
                  <div className="px-4 pb-4 text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed border-t dark:border-slate-800 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default FAQ;
