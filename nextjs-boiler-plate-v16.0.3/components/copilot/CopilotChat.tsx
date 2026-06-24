"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useRole } from '@/context/RoleContext';
import { usePathname } from 'next/navigation';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchWithAuth } from '@/lib/auth/authService';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export function CopilotChat() {
  const { role } = useRole();
  const pathname = usePathname();
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: `Hi there! I'm your Sync HR Copilot. How can I help you today?` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5056';
      const res = await fetchWithAuth(`${baseUrl}/api/copilot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          currentView: pathname,
          userRole: role,
          isOnboarding: pathname === '/onboarding'
        })
      });
      
      const data = await res.json();
      const aiMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: data.message };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      const errorMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: 'Oops! Something went wrong.' };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-background relative">
      {/* Subtle Background Glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-secondary/30 to-background pointer-events-none" />

      {/* Chat Area */}
      <div className="flex-1 p-5 overflow-y-auto space-y-5 relative z-10 no-scrollbar">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              key={msg.id} 
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] rounded-[1.5rem] p-4 text-[13px] shadow-sm shadow-glass-inner leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-primary text-primary-foreground rounded-br-sm' 
                  : 'bg-white border border-border/60 text-foreground rounded-bl-sm'
              }`}>
                {msg.content}
              </div>
            </motion.div>
          ))}
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="flex justify-start"
            >
              <div className="bg-white border border-border/60 rounded-[1.5rem] rounded-bl-sm p-4 shadow-sm shadow-glass-inner flex space-x-1.5 items-center">
                <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0 }} className="w-1.5 h-1.5 bg-accent rounded-full" />
                <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-accent rounded-full" />
                <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-accent rounded-full" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-background border-t border-border/40 relative z-10 pb-safe">
        <div className="flex items-center space-x-3 bg-secondary rounded-[2rem] px-5 py-3 shadow-inner border border-border/30 focus-within:border-primary/30 transition-colors">
          <input 
            type="text" 
            placeholder="Message Copilot..." 
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm outline-none text-foreground placeholder:text-muted-foreground/70"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={isLoading}
          />
          <motion.button 
            whileHover={input.trim() ? { scale: 1.1 } : {}}
            whileTap={input.trim() ? { scale: 0.9 } : {}}
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className={`p-2 rounded-full transition-colors flex items-center justify-center shadow-glass-inner ${
              input.trim() && !isLoading ? 'bg-primary text-primary-foreground shadow-md' : 'bg-border/60 text-muted-foreground'
            }`}
          >
            <Send className="w-4 h-4 translate-x-[-1px] translate-y-[1px]" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
