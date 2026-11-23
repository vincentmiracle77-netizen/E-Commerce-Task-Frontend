"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getCategories,
  getProducts,
  type Category,
} from "@/lib/api/catalog";
import { getApiRequestError } from "@/lib/api/client";
import type { Product } from "@/types/product";

interface CatalogContextValue {
  products: Product[];
  categories: Category[];
  isLoading: boolean;
  error: string | null;
  searchTerm: string;
  setSearchTerm: (value: string) => void;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [searchTerm, setSearchTermState] = useState("");

  useEffect(() => {
    let active = true;

    getProducts()
      .then((result) => {
        if (active) setProducts(result);
      })
      .catch((error: unknown) => {
        if (active) {
          setProductsError(
            getApiRequestError(error, "Unable to load products."),
          );
        }
      })
      .finally(() => {
        if (active) setProductsLoading(false);
      });

    getCategories()
      .then((result) => {
        if (active) setCategories(result);
      })
      .catch((error: unknown) => {
        if (active) {
          setCategoriesError(
            getApiRequestError(error, "Unable to load categories."),
          );
        }
      })
      .finally(() => {
        if (active) setCategoriesLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const setSearchTerm = useCallback((value: string) => {
    setSearchTermState(value);
  }, []);

  const value = useMemo(
    () => ({
      products,
      categories,
      isLoading: productsLoading || categoriesLoading,
      error: [productsError, categoriesError].filter(Boolean).join(" ") || null,
      searchTerm,
      setSearchTerm,
    }),
    [
      products,
      categories,
      productsLoading,
      categoriesLoading,
      productsError,
      categoriesError,
      searchTerm,
      setSearchTerm,
    ],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const context = useContext(CatalogContext);
  if (!context) {
    throw new Error("useCatalog must be used within a CatalogProvider");
  }
  return context;
}
