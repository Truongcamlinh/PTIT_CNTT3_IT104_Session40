import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import type { Category } from '../../utils/types';

const API_BASE_URL = 'http://localhost:8000';
export const fetchCategories = createAsyncThunk(
    'categories/fetchCategories',
    async () => {
        const response = await axios.get<Category[]>(`${API_BASE_URL}/categories`);
        return response.data;
    }
);

export const addCategory = createAsyncThunk(
    'categories/addCategory',
    async (category: Omit<Category, 'id'>) => {
        const response = await axios.post<Category>(`${API_BASE_URL}/categories`, category);
        return response.data;
    }
);

export const editCategory = createAsyncThunk(
    'categories/editCategory',
    async (category: Category) => {
        const response = await axios.put<Category>(`${API_BASE_URL}/categories/${category.id}`, category);
        return response.data;
    }
);

export const deleteCategory = createAsyncThunk(
    'categories/deleteCategory',
    async (id: string) => {
        await axios.delete(`${API_BASE_URL}/categories/${id}`);
        return id;
    }
);

interface CategoryState {
    categories: Category[];
    loading: boolean;
    error: string | null;
}

const initialState: CategoryState = {
    categories: [],
    loading: false,
    error: null,
};

const categorySlice = createSlice({
    name: 'category',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCategories.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchCategories.fulfilled, (state, action: PayloadAction<Category[]>) => {
                state.loading = false;
                state.categories = action.payload;
            })
            .addCase(fetchCategories.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to fetch categories';
            })
            .addCase(addCategory.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(addCategory.fulfilled, (state, action: PayloadAction<Category>) => {
                state.loading = false;
                state.categories.push(action.payload);
            })
            .addCase(addCategory.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to add category';
            })
            .addCase(editCategory.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(editCategory.fulfilled, (state, action: PayloadAction<Category>) => {
                state.loading = false;
                const index = state.categories.findIndex(c => c.id === action.payload.id);
                if (index !== -1) {
                    state.categories[index] = action.payload;
                }
            })
            .addCase(editCategory.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to edit category';
            })
            .addCase(deleteCategory.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteCategory.fulfilled, (state, action: PayloadAction<string>) => {
                state.loading = false;
                state.categories = state.categories.filter(c => c.id !== action.payload);
            })
            .addCase(deleteCategory.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to delete category';
            });
    },
});

export const { clearError } = categorySlice.actions;
export default categorySlice.reducer;