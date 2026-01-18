import { configureStore } from '@reduxjs/toolkit';
import { NoteSlice } from '../features/note/noteSlice';

export const store = configureStore({
  reducer: {
    notes: NoteSlice.reducer,
    // comments: commentsReducer,
    // users: usersReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
