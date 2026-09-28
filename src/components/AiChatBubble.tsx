'use client';

import React, { useState, useRef, useEffect } from 'react';
import styles from './AiChatBubble.module.css';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  time: string;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'init-1',
    role: 'assistant',
    content:
      "Hello! I am Andualem's AI assistant. Feel free to ask me anything about his projects (like CaféOS, Bishoftu Hub, or CV Studio), engineering stack, background, or how to get in touch with him.",
    time: 'Just now',
  },
];

const SUGGESTIONS = [
  'What are Andualem’s top projects?',
  'What is his core tech stack?',
  'Is he available for hire?',
  'How can I contact him directly?',
];

export default function AiChatBubble() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await res.json();
      const replyContent = data.reply || "I apologize, but I wasn't able to process your query right now. Feel free to reach out to Andualem directly at andualemgetachewg@gmail.com.";

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: replyContent,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      const errorMsg: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        role: 'assistant',
        content: 'Connection issue. You can reach Andualem directly at andualemgetachewg@gmail.com or call 0932305538.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setMessages(INITIAL_MESSAGES);
  };

  // Convert markdown links [text](url) to clickable anchors
  const formatContent = (content: string) => {
    const parts = [];
    const linkRegex = /\[(.*?)\]\((.*?)\)/g;
    let lastIndex = 0;
    let match;

    while ((match = linkRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push(content.substring(lastIndex, match.index));
      }
      parts.push(
        <a
          key={match.index}
          href={match[2]}
          target="_blank"
          rel="noopener noreferrer"
        >
          {match[1]}
        </a>
      );
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < content.length) {
      parts.push(content.substring(lastIndex));
    }

    return parts.length > 0 ? parts : content;
  };

  return (
    <div className={styles.bubbleContainer}>
      {/* Floating Chat Modal */}
      {isOpen && (
        <div className={styles.chatWindow}>
          <header className={styles.chatHeader}>
            <div className={styles.headerInfo}>
              <div className={styles.aiAvatar}>AI</div>
              <div className={styles.headerText}>
                <div className={styles.headerTitle}>Andualem AI Assistant</div>
                <div className={styles.headerSubtitle}>Powered by Gemini AI &middot; Online</div>
              </div>
            </div>

            <div className={styles.headerActions}>
              <button
                onClick={handleClear}
                className={styles.iconBtn}
                title="Restart conversation"
              >
                ↺
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className={styles.iconBtn}
                title="Minimize chat"
              >
                ✕
              </button>
            </div>
          </header>

          <div className={styles.messagesBody}>
            {messages.map((m) => (
              <div
                key={m.id}
                className={`${styles.msgRow} ${m.role === 'user' ? styles.userRow : styles.aiRow}`}
              >
                <div className={m.role === 'user' ? styles.userBubble : styles.aiBubble}>
                  {formatContent(m.content)}
                </div>
                <span className={`${styles.msgTime} ${m.role === 'user' ? styles.userTime : styles.aiTime}`}>
                  {m.time}
                </span>
              </div>
            ))}

            {isLoading && (
              <div className={`${styles.msgRow} ${styles.aiRow}`}>
                <div className={styles.typingIndicator}>
                  <div className={styles.typingDot}></div>
                  <div className={styles.typingDot}></div>
                  <div className={styles.typingDot}></div>
                </div>
              </div>
            )}

            {/* Quick Suggestions (show when chat has 1 message) */}
            {messages.length === 1 && !isLoading && (
              <div className={styles.chipsRow}>
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleSend(s)}
                    className={styles.chipBtn}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className={styles.inputForm}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about Andualem..."
              className={styles.chatInput}
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className={styles.sendBtn}
              title="Send message"
            >
              &uarr;
            </button>
          </form>
        </div>
      )}

      {/* Floating Sticky Bubble Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={styles.triggerBtn}
        aria-label="Open AI Assistant"
      >
        <span className={styles.statusDot}></span>
        <span className={styles.triggerText}>
          {isOpen ? 'Close AI' : 'Ask AI'}
        </span>
        <span className={styles.triggerIcon}>{isOpen ? '✕' : '💬'}</span>
      </button>
    </div>
  );
}
