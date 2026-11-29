import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

// Get the currently logged-in user
export const checkAuth = createAsyncThunk(
  'auth/checkAuth',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/auth/me');
      return response.data.user;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Not logged in'
      );
    }
  }
);

const authSlice = createSlice({
  name: 'auth',

  initialState: {
    user: null,
    loading: true
  },

  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.loading = false;
    },

    logoutUser: (state) => {
      state.user = null;
      state.loading = false;
    }
  },

  extraReducers: (builder) => {
    builder
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
      })
      .addCase(checkAuth.rejected, (state) => {
        state.user = null;
        state.loading = false;
      });
  }
});

export const { setUser, logoutUser } = authSlice.actions;
export default authSlice.reducer;