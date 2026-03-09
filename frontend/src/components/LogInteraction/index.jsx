import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setActiveTab } from '../../store/interactionSlice'
import FormView from './FormView'
import ChatView from './ChatView'
import InteractionsList from './InteractionsList'

export default function LogInteraction() {
  const dispatch = useDispatch()
  const { activeTab } = useSelector((s) => s.interaction)

  return (
    <div style={styles.page}>
      {/* Top Navbar */}
      <div style={styles.navbar}>
        <div style={styles.navLeft}>
          <div style={styles.logoMark}>💊</div>
          <span style={styles.logoText}>PharmaRep CRM</span>
        </div>
        <div style={styles.navRight}>
          <span style={styles.navItem}>Dashboard</span>
          <span style={{ ...styles.navItem, ...styles.navActive }}>Log Interaction</span>
          <span style={styles.navItem}>Reports</span>
        </div>
      </div>

      {/* Main Layout */}
      <div style={styles.mainLayout}>
        {/* Left Panel - Form or Chat */}
        <div style={styles.leftPanel}>
          {/* Panel Header with Tabs */}
          <div style={styles.panelHeader}>
            <h1 style={styles.pageTitle}>Log HCP Interaction</h1>
            <div style={styles.tabs}>
              <button
                style={{
                  ...styles.tab,
                  ...(activeTab === 'form' ? styles.activeTab : {}),
                }}
                onClick={() => dispatch(setActiveTab('form'))}
              >
                📋 Structured Form
              </button>
              <button
                style={{
                  ...styles.tab,
                  ...(activeTab === 'chat' ? styles.activeTab : {}),
                }}
                onClick={() => dispatch(setActiveTab('chat'))}
              >
                🤖 AI Chat
              </button>
            </div>
          </div>

          {/* Panel Content */}
          <div style={styles.panelContent}>
            {activeTab === 'form' ? <FormView /> : <ChatView />}
          </div>
        </div>

        {/* Right Panel - History */}
        <div style={styles.rightPanel}>
          <InteractionsList />
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    background: '#f8fafc',
    fontFamily: "'Inter', sans-serif",
  },
  navbar: {
    background: '#fff',
    borderBottom: '1px solid #e5e7eb',
    padding: '0 32px',
    height: '56px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
  },
  navLeft: { display: 'flex', alignItems: 'center', gap: '10px' },
  logoMark: { fontSize: '22px' },
  logoText: { fontWeight: '700', fontSize: '16px', color: '#1e3a5f' },
  navRight: { display: 'flex', gap: '24px' },
  navItem: {
    fontSize: '14px',
    color: '#6b7280',
    cursor: 'pointer',
    padding: '4px 0',
  },
  navActive: {
    color: '#2563eb',
    fontWeight: '600',
    borderBottom: '2px solid #2563eb',
  },
  mainLayout: {
    display: 'grid',
    gridTemplateColumns: '1fr 380px',
    gap: '24px',
    padding: '24px 32px',
    maxWidth: '1280px',
    margin: '0 auto',
  },
  leftPanel: {
    background: '#fff',
    borderRadius: '12px',
    border: '1px solid #e5e7eb',
    overflow: 'hidden',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
  },
  panelHeader: {
    padding: '20px 24px 0',
    borderBottom: '1px solid #f3f4f6',
  },
  pageTitle: {
    margin: '0 0 16px',
    fontSize: '20px',
    fontWeight: '700',
    color: '#111827',
  },
  tabs: {
    display: 'flex',
    gap: '4px',
    marginBottom: '-1px',
  },
  tab: {
    padding: '9px 18px',
    background: 'transparent',
    border: 'none',
    borderBottom: '2px solid transparent',
    cursor: 'pointer',
    fontSize: '14px',
    fontFamily: "'Inter', sans-serif",
    color: '#6b7280',
    fontWeight: '500',
    transition: 'all 0.15s',
  },
  activeTab: {
    color: '#2563eb',
    borderBottomColor: '#2563eb',
    fontWeight: '600',
  },
  panelContent: {
    padding: '4px 0',
  },
  rightPanel: {
    background: '#fff',
    borderRadius: '12px',
    border: '1px solid #e5e7eb',
    padding: '20px',
    overflowY: 'auto',
    maxHeight: 'calc(100vh - 104px)',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
  },
}
