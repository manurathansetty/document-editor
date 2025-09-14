### Redux and Redux Toolkit: A Practical Guide for This Project

This guide explains Redux from scratch and shows how we used Redux Toolkit (RTK) in this project. You’ll learn the concepts, see how data flows through our app, and know where to add new features.

## What is Redux?

Redux is a predictable state container for JavaScript apps. It centralizes your UI state in a single store so components can read data and dispatch actions to change it. Redux emphasizes three ideas:

- **Single source of truth**: One store holds your app state.
- **State is read-only**: Components never mutate state directly; they dispatch actions.
- **Changes via pure functions**: Reducers take the previous state and an action, and return the next state.

## Why Redux Toolkit (RTK)?

RTK removes common boilerplate. It gives you:

- **configureStore**: Sets up the store with sensible defaults.
- **createSlice**: Generates action creators and a reducer in one place.
- **createAsyncThunk**: Handles async flows (e.g., API calls) with pending/fulfilled/rejected states.

## Project structure (Redux pieces)

- `src/store.ts`: Configures the store and exports typed helpers.
- `src/features/users/userSlice.ts`: User state (login status, name, email, status, error).
- `src/features/users/userThunks.ts`: Async thunks for `login` and `signup`.
- `src/features/documents/documentsSlice.ts`: Sidebar and selection state (list of docs, current doc id/title, status, error).
- `src/features/documents/documentsThunks.ts`: Async thunks for `fetchDocuments` and `saveDocument`.
- `src/main.tsx`: Wraps `<App />` with React-Redux `<Provider>`.
- Components that use Redux:
  - `src/App.tsx`: Reads current title/content from Redux, shows layout.
  - `src/Sidebar.tsx`: Reads documents list, dispatches `selectDocument`.
  - `src/Texteditor.tsx`: Dispatches `saveDocumentThunk`.
  - `src/Footer.tsx`: Dispatches `loginUserThunk`, `signupUserThunk`, then `fetchDocumentsThunk`.

## How state flows in this app

### 1) User Login Flow

1. Component dispatches `loginUserThunk({ email, password })`.
2. Thunk calls `POST /api/userLogin`.
3. On success, `userSlice` sets `{ name, email, isLoggedIn }`.
4. Footer then dispatches `fetchDocumentsThunk({ email })` to load the sidebar list.

### 2) Fetch Documents Flow

1. Component dispatches `fetchDocumentsThunk({ email })`.
2. Thunk calls `POST /api/getDocuments`.
3. On success, `documentsSlice` stores `items` (each `{ id, title }`).
4. `Sidebar` re-renders with the updated list from Redux.

### 3) Select Document Flow

1. In `Sidebar`, clicking an item dispatches `selectDocument({ id, title })`.
2. `documentsSlice` sets `currentId` and `currentTitle`.
3. `App` passes these to `Texteditor` to display the selected content.

### 4) Save Document Flow

1. In `Texteditor`, clicking Save dispatches `saveDocumentThunk({ document, username, documentName })`.
2. Thunk calls `POST /api/createDocument`.
3. On success, `documentsSlice` updates the sidebar list (renames Untitled or updates existing).

## Key examples from the codebase

### Store setup

```startLine:endLine:src/store.ts
import { configureStore } from "@reduxjs/toolkit";
import userReducer from './features/users/userSlice';
import documentsReducer from './features/documents/documentsSlice';

export const store = configureStore({
  reducer: {
    user: userReducer,
    documents: documentsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

### Providing the store to React

```startLine:endLine:src/main.tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { Provider } from 'react-redux'
import { store } from './store.ts'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
)
```

### A slice with async states (User)

```startLine:endLine:src/features/users/userSlice.ts
import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { loginUserThunk, signupUserThunk } from './userThunks'

interface UserState {
  name: string | null
  email: string | null
  isLoggedIn: boolean
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
}

const initialState: UserState = {
  name: null,
  email: null,
  isLoggedIn: false,
  status: 'idle',
  error: null
}

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    login: (state, action: PayloadAction<{ name: string; email: string }>) => {
      state.name = action.payload.name
      state.email = action.payload.email
      state.isLoggedIn = true
    },
    logout: state => {
      state.name = null
      state.email = null
      state.isLoggedIn = false
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUserThunk.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loginUserThunk.fulfilled, (state, action) => {
        state.status = 'succeeded'
        if (action.payload?.success) {
          state.name = action.payload.user || null
          state.email = action.meta.arg.email
          state.isLoggedIn = true
          state.error = null
        } else {
          state.error = action.payload?.message || 'Login failed'
        }
      })
      .addCase(loginUserThunk.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message || 'Login failed'
      })
      .addCase(signupUserThunk.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(signupUserThunk.fulfilled, (state, action) => {
        state.status = 'succeeded'
        if (action.payload?.success) {
          state.name = action.payload.user || null
          state.email = action.meta.arg.email
          state.isLoggedIn = true
          state.error = null
        } else {
          state.error = action.payload?.message || 'Signup failed'
        }
      })
      .addCase(signupUserThunk.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message || 'Signup failed'
      })
  }
})

export const { login, logout } = userSlice.actions
export default userSlice.reducer
```

### An async thunk (User Login)

```startLine:endLine:src/features/users/userThunks.ts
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
```

### Using Redux in a component

```startLine:endLine:src/Sidebar.tsx
import { useSelector, useDispatch } from 'react-redux'
import type { RootState, AppDispatch } from './store'
import { selectDocument } from './features/documents/documentsSlice'

export function Sidebar() {
    const dispatch = useDispatch<AppDispatch>()
    const items = useSelector((state: RootState) => state.documents.items)

    return (
        <div className="sidebar pt-5 max-sm:pt-20">
            <div className="flex flex-row justify-center">
                <h2 className="sidebar-title">Your Documents</h2>
            </div>

            <div className="mt-6 space-y-3 px-4">
                {items.map((item: any) => (
                    <div key={item.id} className="sidebar-item" onClick={() => dispatch(selectDocument({ id: item.id, title: item.title }))}>
                        {item.title}
                    </div>
                ))}
            </div>

        </div>
    );
}
```

## Environment and API base URL

- The front-end thunks read `import.meta.env.VITE_API_URL` and default to `/api`.
- Vite dev server proxies `/api` to `http://localhost:3000` so local dev just works.
- The backend exposes all endpoints under `/api` (`/api/userLogin`, `/api/userSignup`, `/api/createDocument`, `/api/getDocuments`).

## Tips for adding new features

- **Add a new resource** (e.g., comments):
  - Create thunks for `fetchComments`, `addComment`.
  - Create a slice to store `{ items, status, error }` and any selection state.
  - Use `useSelector` to read data and `useDispatch` to trigger thunks.

- **Handle loading and errors**: Use `status` (`idle` | `loading` | `succeeded` | `failed`) and `error` in your slice and show spinners/toasts accordingly.

- **Keep components lean**: Components should format UI and dispatch actions; business/data logic stays in thunks and reducers.

## Mental model summary

- **State lives in the store** → Components read with `useSelector`.
- **You never mutate state directly** → Components dispatch actions/thunks.
- **Reducers change state** → Slices define how actions transform state.
- **Async work in thunks** → Thunks call APIs, reducers handle the results.


