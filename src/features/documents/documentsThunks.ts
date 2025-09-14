import { createAsyncThunk } from '@reduxjs/toolkit'

const BACKEND_URL = import.meta.env.VITE_API_URL || '/api'

export const fetchDocumentsThunk = createAsyncThunk(
	'documents/fetchDocuments',
	async ({ email }: { email: string }) => {
		const response = await fetch(`${BACKEND_URL}/getDocuments`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ email })
		})
		const data = await response.json()
		return data
	}
)

export const saveDocumentThunk = createAsyncThunk(
	'documents/saveDocument',
	async ({ document, username, documentName }: { document: string; username: string; documentName: string }) => {
		const response = await fetch(`${BACKEND_URL}/createDocument`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ content: document, username, title: documentName })
		})
		const data = await response.json()
		return data
	}
)


