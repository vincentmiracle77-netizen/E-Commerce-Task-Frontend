"use client";

import { useMemo, useState } from "react";
import { SlidersIcon } from "@/components/ui/Icons";
import { useCatalog } from "@/context/CatalogContext";
import FilterDropdown, { type FilterOption } from "./FilterDropdown";
import ProductCard from "./ProductCard";

const sortOptions: FilterOption[] = [
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Name: A to Z", value: "name" },
];

export default function ProductListing() {
  const {
    products,
    categories,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
  } = useCatalog();
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [sort, setSort] = useState<string | null>(null);

  const categoriesInUse = categories.filter((category) =>
    products.some((product) => product.categoryId === category.id),
  );
  const categoryOptions = categoriesInUse.map((category) => ({
    label: category.name,
    value: category.id,
  }));
  const hasFilters = Boolean(categoryId || searchTerm);

  const visible = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase();
    const list = products.filter((product) => {
      if (categoryId && product.categoryId !== categoryId) return false;
      if (
        query &&
        !`${product.name} ${product.description} ${product.categoryName}`
          .toLocaleLowerCase()
          .includes(query)
      ) {
        return false;
      }
      return true;
    });
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, categoryId, searchTerm, sort]);

  return (
    <section id="products" className="mx-auto max-w-6xl px-4 pb-16">
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <FilterDropdown
          label="Category"
          options={categoryOptions}
          value={categoryId}
          onChange={setCategoryId}
        />
        <button
          type="button"
          onClick={() => {
            setCategoryId(null);
            setSearchTerm("");
          }}
          disabled={!hasFilters}
          className="flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 text-[11px] font-medium hover:border-brand-900 disabled:cursor-default disabled:hover:border-gray-200"
        >
          <SlidersIcon width={12} height={12} />
          {hasFilters ? "Clear Filters" : "Filters"}
        </button>
        <div className="ml-auto">
          <FilterDropdown
            label="Sort by"
            options={sortOptions}
            value={sort}
            onChange={setSort}
            align="right"
          />
        </div>
      </div>

      <h2 className="mt-8 text-xl font-bold tracking-tight">Products for you</h2>

      {isLoading ? (
        <p role="status" className="mt-8 text-sm text-muted">
          Loading products...
        </p>
      ) : error && products.length === 0 ? (
        <p role="alert" className="mt-8 rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      ) : visible.length > 0 ? (
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="mt-10 rounded-lg bg-surface py-16 text-center text-sm text-muted">
          No products match your search or filters.
        </p>
      )}
      {!isLoading && error && products.length > 0 && (
        <p role="alert" className="mt-4 text-sm text-amber-800">{error}</p>
      )}
    </section>
  );
}
