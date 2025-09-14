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
