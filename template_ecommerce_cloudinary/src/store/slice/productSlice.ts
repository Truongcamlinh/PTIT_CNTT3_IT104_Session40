import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import type { Product } from '../../utils/types';

const API_BASE_URL = 'http://localhost:8000';

const uploadToCloudinary = async (file: File): Promise<string> => {
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
        throw new Error('Cloudinary configuration missing');
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);
    formData.append('folder', 'products');

    try {
        const response = await axios.post(
            `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            }
        );
        return response.data.secure_url;
    } catch (error) {
        console.error('Cloudinary upload error:', error);
        throw new Error('Failed to upload image');
    }
};
export const fetchProducts = createAsyncThunk(
    'products/fetchProducts',
    async () => {
        const response = await axios.get<Product[]>(`${API_BASE_URL}/products`);
        return response.data;
    }
);

export const addProduct = createAsyncThunk(
    'products/addProduct',
    async (productData: Omit<Product, 'id'> & { imageFile?: File }) => {
        let imageUrl = productData.image;
        if (productData.imageFile) {
            imageUrl = await uploadToCloudinary(productData.imageFile);
        }

        const product: Omit<Product, 'id'> = {
            code: productData.code,
            name: productData.name,
            category: productData.category,
            price: productData.price,
            image: imageUrl,
            status: productData.status || 'active',
        };

        const response = await axios.post<Product>(`${API_BASE_URL}/products`, product);
        return response.data;
    }
);

export const editProduct = createAsyncThunk(
    'products/editProduct',
    async (productData: Product & { imageFile?: File }) => {
        let imageUrl = productData.image;
        if (productData.imageFile) {
            imageUrl = await uploadToCloudinary(productData.imageFile);
        }

        const product: Product = {
            ...productData,
            image: imageUrl,
        };

        const response = await axios.put<Product>(`${API_BASE_URL}/products/${product.id}`, product);
        return response.data;
    }
);

export const deleteProduct = createAsyncThunk(
    'products/deleteProduct',
    async (id: string) => {
        await axios.delete(`${API_BASE_URL}/products/${id}`);
        return id;
    }
);

export const uploadProductImage = createAsyncThunk(
    'products/uploadImage',
    async (file: File) => {
        return await uploadToCloudinary(file);
    }
);

interface ProductState {
    products: Product[];
    loading: boolean;
    error: string | null;
    uploadLoading: boolean;
}

const initialState: ProductState = {
    products: [],
    loading: false,
    error: null,
    uploadLoading: false,
};

const productSlice = createSlice({
    name: 'product',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        setProducts: (state, action: PayloadAction<Product[]>) => {
            state.products = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchProducts.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchProducts.fulfilled, (state, action: PayloadAction<Product[]>) => {
                state.loading = false;
                state.products = action.payload;
            })
            .addCase(fetchProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to fetch products';
            })
            .addCase(addProduct.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(addProduct.fulfilled, (state, action: PayloadAction<Product>) => {
                state.loading = false;
                state.products.push(action.payload);
            })
            .addCase(addProduct.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to add product';
            })
            .addCase(editProduct.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(editProduct.fulfilled, (state, action: PayloadAction<Product>) => {
                state.loading = false;
                const index = state.products.findIndex((p: Product) => p.id === action.payload.id);
                if (index !== -1) {
                    state.products[index] = action.payload;
                }
            })
            .addCase(editProduct.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to edit product';
            })
            .addCase(deleteProduct.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteProduct.fulfilled, (state, action: PayloadAction<string>) => {
                state.loading = false;
                state.products = state.products.filter((p: Product) => p.id !== action.payload);
            })
            .addCase(deleteProduct.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to delete product';
            })
            .addCase(uploadProductImage.pending, (state) => {
                state.uploadLoading = true;
                state.error = null;
            })
            .addCase(uploadProductImage.fulfilled, (state) => {
                state.uploadLoading = false;
            })
            .addCase(uploadProductImage.rejected, (state, action) => {
                state.uploadLoading = false;
                state.error = action.error.message || 'Failed to upload image';
            });
    },
});

export const { clearError, setProducts } = productSlice.actions;
export default productSlice.reducer;