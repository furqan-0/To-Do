import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../api/axios';

export interface NoteFormType {
  name: string;
}

export interface NoteType {
  _id: number;
  name: string;
}

interface Note {
  notes: NoteType[];
  loading: boolean;
  error: string | null;
  pagination: Pagination;
}

interface Pagination {
  page: number;
  total: number;
  limit: number;
}
const initialState: Note = {
  notes: [],
  loading: false,
  error: null,
  pagination: { page: 0, limit: 10, total: 0 },
};

export const createNote = createAsyncThunk('notes/createNotes', async (data: NoteFormType) => {
  const res = await api.post('/note', data);
  return { note: res.data as NoteType };
});
export const deleteNote = createAsyncThunk('delete/note', async (id: number) => {
  await api.delete(`/note/${id}`);
  return { id };
});

export const updateNote = createAsyncThunk(
  'notes/updateNote',
  async ({ id, data }: { id: number | undefined; data: NoteFormType }) => {
    const res = await api.put(`/note/${id}`, data);
    console.log(res.data);
    return { note: res.data as NoteType };
  },
);

export const fetchNotes = createAsyncThunk(
  'fetch/notes',
  async ({ page = 1, limit = 10 }: { page?: number; limit?: number }) => {
    const res = await api.get('/note', { params: { page, limit } });
    console.log('Data inside');
    console.log(res.data);
    return {
      notes: res.data.data as NoteType[],
      total: Number(res.data.total ?? 0),
      page,
      limit,
    };
  },
);

export const NoteSlice = createSlice({
  name: 'note',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchNotes.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchNotes.fulfilled, (state, action) => {
      state.loading = false;
      state.notes = action.payload.notes;
      state.pagination = {
        page: action.payload.page,
        limit: action.payload.limit,
        total: action.payload.total,
      };
    });
    builder.addCase(fetchNotes.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message ?? 'Failed to fetch';
    });

    builder.addCase(createNote.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(createNote.fulfilled, (state, action) => {
      state.loading = false;
      state.notes.unshift(action.payload.note);
      state.pagination.total += 1;
    });
    builder.addCase(createNote.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message ?? 'Failed to create note';
    });
    builder.addCase(updateNote.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(updateNote.fulfilled, (state, action) => {
      state.loading = false;

      const index = state.notes.findIndex((n) => n._id === action.payload.note._id);

      if (index !== -1) {
        state.notes[index] = action.payload.note;
      }
    });

    builder.addCase(updateNote.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message ?? 'Failed to update note';
    });
    builder.addCase(deleteNote.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(deleteNote.fulfilled, (state, action) => {
      state.loading = false;

      state.notes = state.notes.filter((note) => note._id !== action.payload.id);

      // keep pagination count in sync
      state.pagination.total = Math.max(0, state.pagination.total - 1);
    });
    builder.addCase(deleteNote.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message ?? 'Failed to delete note';
    });
  },
});

export const { clearError } = NoteSlice.actions;
export default NoteSlice.reducer;
