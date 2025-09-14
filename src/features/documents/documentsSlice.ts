import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { fetchDocumentsThunk, saveDocumentThunk } from './documentsThunks'

export interface DocumentItem {
	id: string
	title: string
}

interface DocumentsState {
	items: DocumentItem[]
	currentId: string | null
	currentTitle: string
	status: 'idle' | 'loading' | 'succeeded' | 'failed'
	error: string | null
}

const initialState: DocumentsState = {
	items: [{ id: '', title: 'Welcome to your first document' }],
	currentId: null,
	currentTitle: '',
	status: 'idle',
	error: null
}

const documentsSlice = createSlice({
	name: 'documents',
	initialState,
	reducers: {
		selectDocument: (state, action: PayloadAction<{ id: string; title: string }>) => {
			state.currentId = action.payload.id
			state.currentTitle = action.payload.title
		},
		addDocumentLocal: (state, action: PayloadAction<{ id: string; title: string }>) => {
			state.items.push(action.payload)
		}
	},
	extraReducers: (builder) => {
		builder
			.addCase(fetchDocumentsThunk.pending, (state) => {
				state.status = 'loading'
				state.error = null
			})
			.addCase(fetchDocumentsThunk.fulfilled, (state, action: PayloadAction<any>) => {
				state.status = 'succeeded'
				if (action.payload?.success && Array.isArray(action.payload.documents)) {
					state.items = action.payload.documents.map((d: any) => ({ id: d.content, title: d.title }))
					state.error = null
				} else {
					state.error = action.payload?.message || 'Failed to fetch documents'
				}
			})
			.addCase(fetchDocumentsThunk.rejected, (state, action) => {
				state.status = 'failed'
				state.error = action.error.message || 'Failed to fetch documents'
			})
			.addCase(saveDocumentThunk.pending, (state) => {
				state.status = 'loading'
				state.error = null
			})
			.addCase(saveDocumentThunk.fulfilled, (state, action: PayloadAction<any>) => {
				state.status = 'succeeded'
				const payload = action.payload
				if (!payload) return
				const isUpdate = payload.message === 'Document updated'
				const savedTitle = payload.document?.title || action.meta.arg.documentName

				if (!isUpdate && savedTitle) {
					const html = action.meta.arg.document
					const untitledIndexFromEnd = [...state.items].reverse().findIndex((d) => d.title === 'Untitled')
					if (untitledIndexFromEnd !== -1) {
						const actualIndex = state.items.length - 1 - untitledIndexFromEnd
						state.items[actualIndex] = { id: html, title: savedTitle }
					} else {
						state.items.push({ id: html, title: savedTitle })
					}
				}

				if (isUpdate && savedTitle) {
					const html = action.meta.arg.document
					state.items = state.items.map((d) => d.title === savedTitle ? { ...d, id: html } : d)
				}

				state.currentTitle = savedTitle
			})
			.addCase(saveDocumentThunk.rejected, (state, action) => {
				state.status = 'failed'
				state.error = action.error.message || 'Failed to save document'
			})
	}
})

export const { selectDocument, addDocumentLocal } = documentsSlice.actions
export default documentsSlice.reducer


