import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchInteractions, deleteInteraction, populateFormForEdit } from '../../store/interactionSlice'

const sentimentColor = {
  Positive: { bg: '#dcfce7', text: '#166534' },
  Neutral: { bg: '#f3f4f6', text: '#374151' },
  Negative: { bg: '#fee2e2', text: '#991b1b' },
}

export default function InteractionsList() {
  const dispatch = useDispatch()
  const { interactions, loading } = useSelector((s) => s.interaction)

  useEffect(() => {
    dispatch(fetchInteractions())
  }, [dispatch])

  if (loading && interactions.length === 0) {
    return <div style={styles.loading}>⏳ Loading interactions...</div>
  }

  if (interactions.length === 0) {
    return (
      <div style={styles.empty}>
        <p>No interactions logged yet.</p>
        <p style={{ fontSize: '13px', color: '#9ca3af' }}>Use the form or AI chat to log your first interaction.</p>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      <h3 style={styles.heading}>📊 Recent Interactions ({interactions.length})</h3>
      <div style={styles.list}>
        {interactions.map((item) => {
          const sc = sentimentColor[item.sentiment] || sentimentColor.Neutral
          return (
            <div key={item.id} style={styles.card}>
              <div style={styles.cardTop}>
                <div>
                  <span style={styles.hcpName}>{item.hcp_name}</span>
                  <span style={styles.type}> · {item.interaction_type}</span>
                </div>
                <span style={{ ...styles.sentimentBadge, background: sc.bg, color: sc.text }}>
                  {item.sentiment}
                </span>
              </div>
              <div style={styles.meta}>
                📅 {item.date} &nbsp; 🕐 {item.time}
              </div>
              {item.topics_discussed && (
                <div style={styles.topics}>
                  <strong>Topics:</strong> {item.topics_discussed}
                </div>
              )}
              {item.ai_summary && (
                <div style={styles.aiSummary}>
                  🤖 <em>{item.ai_summary}</em>
                </div>
              )}
              <div style={styles.actions}>
                <button
                  style={styles.editBtn}
                  onClick={() => dispatch(populateFormForEdit(item))}
                >
                  ✏️ Edit
                </button>
                <button
                  style={styles.deleteBtn}
                  onClick={() => {
                    if (confirm('Delete this interaction?')) {
                      dispatch(deleteInteraction(item.id))
                    }
                  }}
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const styles = {
  container: { padding: '0 4px', fontFamily: "'Inter', sans-serif" },
  heading: { fontSize: '15px', fontWeight: '600', color: '#111827', marginBottom: '12px' },
  list: { display: 'flex', flexDirection: 'column', gap: '10px' },
  card: {
    background: '#fff',
    border: '1px solid #e5e7eb',
    borderRadius: '10px',
    padding: '14px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  hcpName: { fontWeight: '600', fontSize: '14px', color: '#111827' },
  type: { fontSize: '13px', color: '#6b7280' },
  sentimentBadge: {
    padding: '2px 10px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: '500',
  },
  meta: { fontSize: '12px', color: '#9ca3af' },
  topics: { fontSize: '13px', color: '#374151' },
  aiSummary: {
    fontSize: '12px',
    color: '#4b5563',
    background: '#f9fafb',
    padding: '6px 10px',
    borderRadius: '6px',
    borderLeft: '3px solid #2563eb',
  },
  actions: { display: 'flex', gap: '8px', marginTop: '4px' },
  editBtn: {
    padding: '5px 12px',
    background: '#eff6ff',
    border: '1px solid #bfdbfe',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '12px',
    fontFamily: "'Inter', sans-serif",
    color: '#1d4ed8',
  },
  deleteBtn: {
    padding: '5px 12px',
    background: '#fff1f2',
    border: '1px solid #fecdd3',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '12px',
    fontFamily: "'Inter', sans-serif",
    color: '#be123c',
  },
  loading: { padding: '20px', textAlign: 'center', color: '#6b7280', fontFamily: "'Inter', sans-serif" },
  empty: { padding: '32px', textAlign: 'center', color: '#6b7280', fontFamily: "'Inter', sans-serif" },
}
