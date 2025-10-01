import { configureStore } from '@reduxjs/toolkit';
import categoryReducer from './slice/categorySlice';
import productReducer from './slice/productSlice';

export const store = configureStore({
    reducer: {
        category: categoryReducer,
        product: productReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export default store;