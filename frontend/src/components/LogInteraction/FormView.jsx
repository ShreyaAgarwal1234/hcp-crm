import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  setFormField,
  resetForm,
  logInteraction,
  updateInteraction,
  clearMessages,
} from '../../store/interactionSlice'

const INTERACTION_TYPES = ['Meeting', 'Call', 'Email', 'Conference', 'CME Event']
const SENTIMENTS = ['Positive', 'Neutral', 'Negative']

export default function FormView() {
  const dispatch = useDispatch()
  const { formData, loading, success, error, editingId } = useSelector(
    (s) => s.interaction
  )

  const handleChange = (field, value) => {
    dispatch(setFormField({ field, value }))
  }

  const handleSubmit = () => {
    if (!formData.hcp_name) return alert('HCP Name is required')
    if (!formData.date) return alert('Date is required')

    if (editingId) {
      dispatch(updateInteraction({ id: editingId, data: formData }))
    } else {
      dispatch(logInteraction(formData))
    }
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h2 style={styles.title}>
          {editingId ? '✏️ Edit Interaction' : '📋 Log HCP Interaction'}
        </h2>
        {editingId && (
          <span style={styles.editBadge}>Editing ID: {editingId}</span>
        )}
      </div>

      {/* Alert messages */}
      {success && (
        <div style={styles.successAlert}>
          ✅ {success}
          <button style={styles.closeBtn} onClick={() => dispatch(clearMessages())}>×</button>
        </div>
      )}
      {error && (
        <div style={styles.errorAlert}>
          ❌ {error}
          <button style={styles.closeBtn} onClick={() => dispatch(clearMessages())}>×</button>
        </div>
      )}

      {/* Row 1: HCP Name + Interaction Type */}
      <div style={styles.row}>
        <div style={styles.fieldGroup}>
          <label style={styles.label}>HCP Name *</label>
          <input
            style={styles.input}
            placeholder="Search or enter HCP name..."
            value={formData.hcp_name}
            onChange={(e) => handleChange('hcp_name', e.target.value)}
          />
        </div>
        <div style={styles.fieldGroup}>
          <label style={styles.label}>Interaction Type</label>
          <select
            style={styles.select}
            value={formData.interaction_type}
            onChange={(e) => handleChange('interaction_type', e.target.value)}
          >
            {INTERACTION_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 2: Date + Time */}
      <div style={styles.row}>
        <div style={styles.fieldGroup}>
          <label style={styles.label}>Date *</label>
          <input
            type="date"
            style={styles.input}
            value={formData.date}
            onChange={(e) => handleChange('date', e.target.value)}
          />
        </div>
        <div style={styles.fieldGroup}>
          <label style={styles.label}>Time</label>
          <input
            type="time"
            style={styles.input}
            value={formData.time}
            onChange={(e) => handleChange('time', e.target.value)}
          />
        </div>
      </div>

      {/* Attendees */}
      <div style={styles.fieldGroup}>
        <label style={styles.label}>Attendees</label>
        <input
          style={styles.input}
          placeholder="Enter names or search..."
          value={formData.attendees}
          onChange={(e) => handleChange('attendees', e.target.value)}
        />
      </div>

      {/* Topics Discussed */}
      <div style={styles.fieldGroup}>
        <label style={styles.label}>Topics Discussed</label>
        <textarea
          style={styles.textarea}
          placeholder="Enter key discussion points..."
          value={formData.topics_discussed}
          onChange={(e) => handleChange('topics_discussed', e.target.value)}
          rows={3}
        />
      </div>

      {/* Row: Materials + Samples */}
      <div style={styles.row}>
        <div style={styles.fieldGroup}>
          <label style={styles.label}>Materials Shared</label>
          <input
            style={styles.input}
            placeholder="e.g., Brochure, Clinical data..."
            value={formData.materials_shared}
            onChange={(e) => handleChange('materials_shared', e.target.value)}
          />
        </div>
        <div style={styles.fieldGroup}>
          <label style={styles.label}>Samples Distributed</label>
          <input
            style={styles.input}
            placeholder="e.g., Drug A - 5 units..."
            value={formData.samples_distributed}
            onChange={(e) => handleChange('samples_distributed', e.target.value)}
          />
        </div>
      </div>

      {/* Sentiment */}
      <div style={styles.fieldGroup}>
        <label style={styles.label}>Observed/Inferred HCP Sentiment</label>
        <div style={styles.sentimentRow}>
          {SENTIMENTS.map((s) => (
            <label key={s} style={styles.radioLabel}>
              <input
                type="radio"
                name="sentiment"
                value={s}
                checked={formData.sentiment === s}
                onChange={() => handleChange('sentiment', s)}
                style={{ marginRight: 6 }}
              />
              <span style={{
                color: s === 'Positive' ? '#16a34a' : s === 'Negative' ? '#dc2626' : '#6b7280',
                fontWeight: formData.sentiment === s ? 600 : 400
              }}>
                {s === 'Positive' ? '😊' : s === 'Negative' ? '😟' : '😐'} {s}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Outcomes */}
      <div style={styles.fieldGroup}>
        <label style={styles.label}>Outcomes</label>
        <textarea
          style={styles.textarea}
          placeholder="Key outcomes or agreements..."
          value={formData.outcomes}
          onChange={(e) => handleChange('outcomes', e.target.value)}
          rows={2}
        />
      </div>

      {/* Follow-up Actions */}
      <div style={styles.fieldGroup}>
        <label style={styles.label}>Follow-up Actions</label>
        <textarea
          style={styles.textarea}
          placeholder="Enter next steps or tasks..."
          value={formData.follow_up_actions}
          onChange={(e) => handleChange('follow_up_actions', e.target.value)}
          rows={2}
        />
      </div>

      {/* Action Buttons */}
      <div style={styles.buttonRow}>
        <button style={styles.resetBtn} onClick={() => dispatch(resetForm())}>
          🔄 Reset
        </button>
        <button
          style={{ ...styles.submitBtn, opacity: loading ? 0.7 : 1 }}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? '⏳ Saving...' : editingId ? '✅ Update Interaction' : '🚀 Log Interaction'}
        </button>
      </div>
    </div>
  )
}

const styles = {
  container: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    fontFamily: "'Inter', sans-serif",
    maxWidth: '720px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '4px',
  },
  title: {
    margin: 0,
    fontSize: '18px',
    fontWeight: '600',
    color: '#111827',
  },
  editBadge: {
    background: '#dbeafe',
    color: '#1d4ed8',
    padding: '2px 10px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: '500',
  },
  successAlert: {
    background: '#dcfce7',
    border: '1px solid #86efac',
    color: '#166534',
    padding: '10px 16px',
    borderRadius: '8px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '14px',
  },
  errorAlert: {
    background: '#fee2e2',
    border: '1px solid #fca5a5',
    color: '#991b1b',
    padding: '10px 16px',
    borderRadius: '8px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '14px',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '18px',
    fontWeight: '700',
    color: 'inherit',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '13px',
    fontWeight: '500',
    color: '#374151',
  },
  input: {
    padding: '9px 12px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    fontFamily: "'Inter', sans-serif",
    outline: 'none',
    color: '#111827',
    background: '#fff',
  },
  select: {
    padding: '9px 12px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    fontFamily: "'Inter', sans-serif",
    outline: 'none',
    background: '#fff',
    color: '#111827',
  },
  textarea: {
    padding: '9px 12px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    fontFamily: "'Inter', sans-serif",
    outline: 'none',
    resize: 'vertical',
    color: '#111827',
    background: '#fff',
  },
  sentimentRow: {
    display: 'flex',
    gap: '24px',
    padding: '10px 0',
  },
  radioLabel: {
    display: 'flex',
    alignItems: 'center',
    cursor: 'pointer',
    fontSize: '14px',
  },
  buttonRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '8px',
  },
  resetBtn: {
    padding: '10px 20px',
    background: '#f3f4f6',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    cursor: 'pointer',
    fontFamily: "'Inter', sans-serif",
    fontSize: '14px',
    fontWeight: '500',
    color: '#374151',
  },
  submitBtn: {
    padding: '10px 24px',
    background: '#2563eb',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontFamily: "'Inter', sans-serif",
    fontSize: '14px',
    fontWeight: '600',
    color: '#fff',
  },
}
