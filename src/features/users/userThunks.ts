import { createAsyncThunk } from '@reduxjs/toolkit'

const BACKEND_URL = import.meta.env.VITE_API_URL || '/api'

export const loginUserThunk = createAsyncThunk(
	'user/loginUser',
	async ({ email, password }: { email: string; password: string }) => {
		const response = await fetch(`${BACKEND_URL}/userLogin`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ email, password })
		})
		const data = await response.json()
		return data
	}
)

export const signupUserThunk = createAsyncThunk(
	'user/signupUser',
	async ({ username, email, password }: { username: string; email: string; password: string }) => {
		const response = await fetch(`${BACKEND_URL}/userSignup`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ username, email, password })
		})
		const data = await response.json()
		return data
	}
)


