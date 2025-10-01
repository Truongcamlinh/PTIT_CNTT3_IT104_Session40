export type CategoryStatus = "active" | "inactive";

export interface Category {
    id: string;
    name: string;
    description: string;
    status: CategoryStatus;
}

export type ProductStatus = "active" | "inactive";

export interface Product {
    id: string;
    code: string;
    name: string;
    category: string;
    price: number;
    image: string;
    status: ProductStatus;
}

// Form types
export interface CategoryFormValues {
    name: string;
    description: string;
    status: CategoryStatus;
}

export interface ProductFormValues {
    code: string;
    name: string;
    category: string;
    price: number | string;
    image: string;
    status: ProductStatus;
    imageFile?: File;
}

// Filter types
export interface ProductFilters {
    search: string;
    status: ProductStatus | "all" | "";
    category: string;
    priceRange: {
        min: number | null;
        max: number | null;
    };
}

export interface CategoryFilters {
    search: string;
    status: CategoryStatus | "all" | "";
}

// Pagination
export interface PaginationConfig {
    current: number;
    pageSize: number;
    total: number;
}

// API Response types
export interface ApiResponse<T> {
    data: T;
    message?: string;
    status: number;
}

export interface ApiError {
    message: string;
    status: number;
    errors?: Record<string, string[]>;
}