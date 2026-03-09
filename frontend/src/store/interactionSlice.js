import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../services/api'

// ─── Async Thunks ───────────────────────────────
export const logInteraction = createAsyncThunk(
  'interaction/log',
  async (formData, { rejectWithValue }) => {
    try {
      const res = await api.post('/interactions/', formData)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to log interaction')
    }
  }
)

export const fetchInteractions = createAsyncThunk(
  'interaction/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/interactions/')
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to fetch interactions')
    }
  }
)

export const updateInteraction = createAsyncThunk(
  'interaction/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/interactions/${id}`, data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to update interaction')
    }
  }
)

export const deleteInteraction = createAsyncThunk(
  'interaction/delete',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/interactions/${id}`)
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to delete interaction')
    }
  }
)

export const sendChatMessage = createAsyncThunk(
  'interaction/chat',
  async ({ message, conversation_history }, { rejectWithValue }) => {
    try {
      const res = await api.post('/interactions/chat/message', {
        message,
        conversation_history,
      })
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Agent error')
    }
  }
)

// ─── Initial State ───────────────────────────────
const initialFormState = {
  hcp_name: '',
  interaction_type: 'Meeting',
  date: new Date().toISOString().split('T')[0],
  time: new Date().toTimeString().slice(0, 5),
  attendees: '',
  topics_discussed: '',
  materials_shared: '',
  samples_distributed: '',
  sentiment: 'Neutral',
  outcomes: '',
  follow_up_actions: '',
}

const initialState = {
  interactions: [],
  formData: initialFormState,
  loading: false,
  chatLoading: false,
  error: null,
  success: null,
  activeTab: 'form', // 'form' | 'chat'
  chatMessages: [],
  editingId: null,
}

// ─── Slice ───────────────────────────────────────
const interactionSlice = createSlice({
  name: 'interaction',
  initialState,
  reducers: {
    setFormField: (state, action) => {
      const { field, value } = action.payload
      state.formData[field] = value
    },
    resetForm: (state) => {
      state.formData = initialFormState
      state.editingId = null
      state.success = null
      state.error = null
    },
    setActiveTab: (state, action) => {
      state.activeTab = action.payload
    },
    addChatMessage: (state, action) => {
      state.chatMessages.push(action.payload)
    },
    clearMessages: (state) => {
      state.error = null
      state.success = null
    },
    setEditingId: (state, action) => {
      state.editingId = action.payload
    },
    populateFormForEdit: (state, action) => {
      const interaction = action.payload
      state.formData = {
        hcp_name: interaction.hcp_name || '',
        interaction_type: interaction.interaction_type || 'Meeting',
        date: interaction.date || '',
        time: interaction.time || '',
        attendees: interaction.attendees || '',
        topics_discussed: interaction.topics_discussed || '',
        materials_shared: interaction.materials_shared || '',
        samples_distributed: interaction.samples_distributed || '',
        sentiment: interaction.sentiment || 'Neutral',
        outcomes: interaction.outcomes || '',
        follow_up_actions: interaction.follow_up_actions || '',
      }
      state.editingId = interaction.id
      state.activeTab = 'form'
    },
  },
  extraReducers: (builder) => {
    // Log
    builder
      .addCase(logInteraction.pending, (state) => { state.loading = true; state.error = null })
      .addCase(logInteraction.fulfilled, (state, action) => {
        state.loading = false
        state.success = 'Interaction logged successfully!'
        state.interactions.unshift(action.payload)
        state.formData = initialFormState
      })
      .addCase(logInteraction.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

    // Fetch
    builder
      .addCase(fetchInteractions.pending, (state) => { state.loading = true })
      .addCase(fetchInteractions.fulfilled, (state, action) => {
        state.loading = false
        state.interactions = action.payload
      })
      .addCase(fetchInteractions.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

    // Update
    builder
      .addCase(updateInteraction.pending, (state) => { state.loading = true; state.error = null })
      .addCase(updateInteraction.fulfilled, (state, action) => {
        state.loading = false
        state.success = 'Interaction updated successfully!'
        const idx = state.interactions.findIndex((i) => i.id === action.payload.id)
        if (idx !== -1) state.interactions[idx] = action.payload
        state.editingId = null
        state.formData = initialFormState
      })
      .addCase(updateInteraction.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

    // Delete
    builder
      .addCase(deleteInteraction.fulfilled, (state, action) => {
        state.interactions = state.interactions.filter((i) => i.id !== action.payload)
        state.success = 'Interaction deleted.'
      })

    // Chat
    builder
      .addCase(sendChatMessage.pending, (state) => { state.chatLoading = true })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.chatLoading = false
        state.chatMessages.push({
          role: 'assistant',
          content: action.payload.response,
          tools: action.payload.tool_calls_made,
        })
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.chatLoading = false
        state.chatMessages.push({
          role: 'assistant',
          content: `Error: ${action.payload}`,
        })
      })
  },
})

export const {
  setFormField,
  resetForm,
  setActiveTab,
  addChatMessage,
  clearMessages,
  setEditingId,
  populateFormForEdit,
} = interactionSlice.actions

export default interactionSlice.reducer
