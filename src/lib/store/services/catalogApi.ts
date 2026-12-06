import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { CATEGORIES, FEATURED_PRODUCTS } from "@/data/catalog";
import {
  BACKEND_API_URL,
  mapBackendProductToItem,
  mergeCatalogCategories,
  mergeCatalogProducts,
} from "@/lib/catalog-api";
import type {
  BackendCategory,
  BackendProduct,
  CategoryItem,
  PaginatedBackendProductsResponse,
  ProductItem,
} from "@/types/store";

export interface GetProductsQueryArgs {
  q?: string;
  categoryId?: string;
  page?: number;
  limit?: number;
}

export interface CatalogProductsResult {
  items: ProductItem[];
  total: number;
  pageSize: number;
  currentPage: number;
}

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export const catalogApi = createApi({
  reducerPath: "catalogApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${BACKEND_API_URL}/api/catalog`,
  }),
  tagTypes: ["Category", "Product"],
  endpoints: (builder) => ({
    getCategories: builder.query<CategoryItem[], void>({
      query: () => "/categories",
      transformResponse: (response: BackendCategory[]) =>
        Array.isArray(response) ? mergeCatalogCategories(response) : CATEGORIES,
      providesTags: ["Category"],
    }),

    getProducts: builder.query<
      CatalogProductsResult,
      GetProductsQueryArgs | void
    >({
      query: (args) => {
        const params: Record<string, string | number> = {
          isPublish: "true",
          limit: args?.limit ?? 100,
        };
        if (args?.page) {
          params.page = args.page;
        }
        if (args?.q?.trim()) {
          params.q = args.q.trim();
        }
        if (args?.categoryId && OBJECT_ID_REGEX.test(args.categoryId)) {
          params.categoryId = args.categoryId;
        }
        return {
          url: "/products",
          params,
        };
      },
      transformResponse: (response: PaginatedBackendProductsResponse) => {
        const backendItems = Array.isArray(response?.data)
          ? response.data
          : [];
        return {
          items: mergeCatalogProducts(backendItems),
          total: response?.total ?? backendItems.length,
          pageSize: response?.pageSize ?? 100,
          currentPage: response?.currentPage ?? 1,
        };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.items.map((item) => ({
                type: "Product" as const,
                id: item.id,
              })),
              { type: "Product" as const, id: "LIST" },
            ]
          : [{ type: "Product" as const, id: "LIST" }],
    }),

    getProductById: builder.query<ProductItem | null, string>({
      async queryFn(id, _queryApi, _extraOptions, fetchWithBQ) {
        const dummy = FEATURED_PRODUCTS.find((item) => item.id === id);
        if (dummy) {
          return { data: dummy };
        }
        if (!OBJECT_ID_REGEX.test(id)) {
          return { data: null };
        }

        const result = await fetchWithBQ(`/products/${id}`);
        if (result.error) {
          return { error: result.error };
        }

        const backendProduct = result.data as BackendProduct;
        if (!backendProduct?._id) {
          return { data: null };
        }
        return { data: mapBackendProductToItem(backendProduct) };
      },
      providesTags: (_result, _error, id) => [{ type: "Product", id }],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetProductsQuery,
  useGetProductByIdQuery,
} = catalogApi;
