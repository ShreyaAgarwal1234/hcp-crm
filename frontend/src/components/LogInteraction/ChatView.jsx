import React, { useState, useRef, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { addChatMessage, sendChatMessage } from '../../store/interactionSlice'

const QUICK_PROMPTS = [
  "Log interaction with Dr. Sharma - Meeting today about Product X efficacy",
  "Get history for Dr. Patel",
  "Analyze sentiment: Doctor was hesitant about side effects but interested in trial data",
  "Suggest follow-up actions for Dr. Kumar who showed positive interest",
  "Edit interaction ID 1 - change sentiment to Positive",
]

export default function ChatView() {
  const dispatch = useDispatch()
  const { chatMessages, chatLoading } = useSelector((s) => s.interaction)
  const [inputText, setInputText] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages, chatLoading])

  const handleSend = () => {
    if (!inputText.trim()) return
    const userMsg = { role: 'user', content: inputText }
    dispatch(addChatMessage(userMsg))
    dispatch(sendChatMessage({
      message: inputText,
      conversation_history: chatMessages,
    }))
    setInputText('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.aiDot} />
        <div>
          <div style={styles.headerTitle}>AI Assistant</div>
          <div style={styles.headerSub}>Log interaction via chat</div>
        </div>
      </div>

      {/* Messages Area */}
      <div style={styles.messagesArea}>
        {chatMessages.length === 0 && (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>🤖</div>
            <p style={styles.emptyTitle}>Start a conversation</p>
            <p style={styles.emptyText}>
              Describe your HCP interaction in natural language and I'll log it for you.
            </p>
            <div style={styles.quickPromptsGrid}>
              {QUICK_PROMPTS.map((p, i) => (
                <button
                  key={i}
                  style={styles.quickPromptBtn}
                  onClick={() => setInputText(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {chatMessages.map((msg, idx) => (
          <div
            key={idx}
            style={{
              ...styles.messageWrapper,
              justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
            }}
          >
            {msg.role === 'assistant' && (
              <div style={styles.avatarBot}>🤖</div>
            )}
            <div
              style={{
                ...styles.bubble,
                ...(msg.role === 'user' ? styles.userBubble : styles.botBubble),
              }}
            >
              <div style={styles.bubbleText}>{msg.content}</div>
              {msg.tools && msg.tools.length > 0 && (
                <div style={styles.toolsUsed}>
                  🔧 Tools used: {msg.tools.join(', ')}
                </div>
              )}
            </div>
            {msg.role === 'user' && (
              <div style={styles.avatarUser}>👤</div>
            )}
          </div>
        ))}

        {chatLoading && (
          <div style={{ ...styles.messageWrapper, justifyContent: 'flex-start' }}>
            <div style={styles.avatarBot}>🤖</div>
            <div style={{ ...styles.bubble, ...styles.botBubble }}>
              <div style={styles.typingDots}>
                <span style={styles.dot1}>●</span>
                <span style={styles.dot2}>●</span>
                <span style={styles.dot3}>●</span>
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div style={styles.inputArea}>
        <textarea
          style={styles.textarea}
          placeholder='Describe interaction... e.g., "Met Dr. Smith today, discussed Product X efficacy, positive sentiment"'
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={2}
        />
        <button
          style={{
            ...styles.sendBtn,
            opacity: chatLoading || !inputText.trim() ? 0.5 : 1,
          }}
          onClick={handleSend}
          disabled={chatLoading || !inputText.trim()}
        >
          ▶ Log
        </button>
      </div>
    </div>
  )
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    fontFamily: "'Inter', sans-serif",
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '16px 20px',
    borderBottom: '1px solid #f3f4f6',
    background: '#fafafa',
  },
  aiDot: {
    width: '10px',
    height: '10px',
    background: '#22c55e',
    borderRadius: '50%',
    boxShadow: '0 0 0 2px #dcfce7',
  },
  headerTitle: {
    fontWeight: '600',
    fontSize: '14px',
    color: '#111827',
  },
  headerSub: {
    fontSize: '12px',
    color: '#9ca3af',
  },
  messagesArea: {
    flex: 1,
    overflowY: 'auto',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    minHeight: '300px',
    maxHeight: '450px',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    textAlign: 'center',
    gap: '8px',
  },
  emptyIcon: { fontSize: '36px' },
  emptyTitle: { fontSize: '16px', fontWeight: '600', color: '#374151', margin: 0 },
  emptyText: { fontSize: '13px', color: '#9ca3af', margin: '0 0 12px' },
  quickPromptsGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    width: '100%',
  },
  quickPromptBtn: {
    background: '#f9fafb',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '8px 12px',
    fontSize: '12px',
    color: '#4b5563',
    cursor: 'pointer',
    textAlign: 'left',
    fontFamily: "'Inter', sans-serif",
    transition: 'background 0.15s',
  },
  messageWrapper: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '8px',
  },
  avatarBot: {
    fontSize: '20px',
    flexShrink: 0,
  },
  avatarUser: {
    fontSize: '20px',
    flexShrink: 0,
  },
  bubble: {
    maxWidth: '80%',
    padding: '10px 14px',
    borderRadius: '12px',
    fontSize: '13px',
    lineHeight: '1.5',
  },
  userBubble: {
    background: '#2563eb',
    color: '#fff',
    borderBottomRightRadius: '4px',
  },
  botBubble: {
    background: '#f3f4f6',
    color: '#111827',
    borderBottomLeftRadius: '4px',
  },
  bubbleText: { whiteSpace: 'pre-wrap' },
  toolsUsed: {
    marginTop: '6px',
    fontSize: '11px',
    color: '#6b7280',
    background: '#e5e7eb',
    padding: '3px 8px',
    borderRadius: '6px',
    display: 'inline-block',
  },
  typingDots: {
    display: 'flex',
    gap: '4px',
    alignItems: 'center',
    padding: '2px 4px',
  },
  dot1: { fontSize: '8px', animation: 'pulse 1s infinite', color: '#9ca3af' },
  dot2: { fontSize: '8px', animation: 'pulse 1s infinite 0.2s', color: '#9ca3af' },
  dot3: { fontSize: '8px', animation: 'pulse 1s infinite 0.4s', color: '#9ca3af' },
  inputArea: {
    display: 'flex',
    gap: '8px',
    padding: '12px 16px',
    borderTop: '1px solid #f3f4f6',
    alignItems: 'flex-end',
  },
  textarea: {
    flex: 1,
    padding: '10px 14px',
    border: '1px solid #d1d5db',
    borderRadius: '10px',
    fontSize: '13px',
    fontFamily: "'Inter', sans-serif",
    resize: 'none',
    outline: 'none',
    color: '#111827',
  },
  sendBtn: {
    padding: '10px 18px',
    background: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    fontFamily: "'Inter', sans-serif",
    fontWeight: '600',
    fontSize: '13px',
    whiteSpace: 'nowrap',
  },
}
