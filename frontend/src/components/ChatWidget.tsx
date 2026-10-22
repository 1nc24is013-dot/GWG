import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  X,
  Send,
  Sparkles,
  Bot,
  User,
  ShieldCheck,
  HelpCircle,
  Minimize2
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ChatMessage } from '../types';

export const ChatWidget: React.FC = () => {
  const { user, language } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      message: language === 'kn'
        ? "ನಮಸ್ಕಾರ! ನಾನು ಗ್ರೋ ವಿತ್ ಜ್ಞಾನ (Grow With Gyan) ಡೇಟಾಬೇಸ್ ಸಹಾಯಕ. ನಿಮ್ಮ ಶಿಫಾರಸು ಮಾಡಿದ ಕಾಲೇಜುಗಳು, ಕೆಸಿಇಟಿ ಕಟ್-ಆಫ್ ಶ್ರೇಣಿಗಳು, ಮೀಸಲಾತಿ ವರ್ಗಗಳು ಮತ್ತು ಕಾಲೇಜು ಶುಲ್ಕಗಳ ಬಗ್ಗೆ ಕೇಳಿ."
        : "Hello! I am your Grow With Gyan database-grounded student assistant. Ask me why a college was recommended, compare listed fees, check historical KCET cutoffs, or explore branch differences!",
      intent: 'greeting',
      created_at: new Date().toISOString()
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([
    "Why was this college recommended to me?",
    "Which recommended college has the lowest annual fee?",
    "What is the difference between CSE and ECE?",
    "What does a historical closing rank mean?"
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || loading) return;

    setInputMessage('');
    const newMsg: ChatMessage = {
      role: 'user',
      message: text,
      created_at: new Date().toISOString()
    };
    setMessages(prev => [...prev, newMsg]);
    setLoading(true);

    try {
      const res = await api.sendChatMessage(text);
      const botMsg: ChatMessage = {
        role: 'assistant',
        message: res.reply,
        intent: res.intent,
        created_at: new Date().toISOString()
      };
      setMessages(prev => [...prev, botMsg]);
      if (res.suggested_questions && res.suggested_questions.length > 0) {
        setSuggestions(res.suggested_questions);
      }
    } catch {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          message: "I could not verify that information in the current Grow With Gyan database. Please verify with official KEA records.",
          created_at: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-gradient-to-r from-blue-700 to-teal-600 text-white rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all text-sm font-semibold"
          aria-label="Open Admissions Assistant"
        >
          <div className="relative">
            <MessageSquare className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full animate-pulse"></span>
          </div>
          <span>{language === 'kn' ? 'ಪ್ರವೇಶ ಸಹಾಯಕ' : 'Ask Gyan Assistant'}</span>
        </button>
      )}

      {/* Chat Window Panel */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[92vw] sm:w-[400px] h-[550px] max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="gradient-header text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-amber-300">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold flex items-center gap-1.5">
                  Gyan Assistant
                  <span className="text-[10px] bg-teal-500/20 text-teal-300 px-1.5 py-0.5 rounded-full font-medium">
                    Verified Grounded
                  </span>
                </h3>
                <p className="text-[11px] text-slate-300">
                  Strictly database-grounded • Zero AI Hallucination
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
                title="Close chat"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/50">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-xs shadow-xs'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs shadow-xs'
                  }`}
                >
                  {msg.message}
                </div>
                {msg.role === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex gap-2.5 items-center text-slate-400 text-xs pl-2">
                <Bot className="w-4 h-4 text-blue-600 animate-spin" />
                <span>Searching verified database records...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions Chips */}
          <div className="px-3 py-2 bg-slate-100/70 border-t border-slate-200/80 flex gap-1.5 overflow-x-auto no-scrollbar">
            {suggestions.slice(0, 3).map((sug, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(sug)}
                className="text-[11px] bg-white border border-slate-300/80 hover:border-blue-500 hover:text-blue-700 text-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 transition-colors shadow-2xs"
              >
                {sug}
              </button>
            ))}
          </div>

          {/* Input field */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={language === 'kn' ? 'ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ...' : 'Ask about cutoffs, fees, branches...'}
              className="flex-1 bg-slate-100 text-xs px-3.5 py-2.5 rounded-xl border border-transparent focus:border-blue-500 focus:bg-white focus:outline-hidden transition-all text-slate-800"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || loading}
              className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40 disabled:hover:bg-blue-600 transition-colors"
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
