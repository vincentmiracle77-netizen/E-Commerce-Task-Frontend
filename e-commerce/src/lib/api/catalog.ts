import { getForJson } from "./client";
import type { Product } from "@/types/product";

export interface Category {
  id: string;
  name: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getDataArray(value: unknown, endpoint: string): unknown[] {
  if (isRecord(value) && Array.isArray(value.data)) return value.data;
  throw new Error(`The ${endpoint} response did not contain a data list.`);
}

export async function getProducts(): Promise<Product[]> {
  const response = await getForJson("/api/v1/product");
  return getDataArray(response, "products").map((value) => {
    if (!isRecord(value)) {
      throw new Error("The products response contained an invalid product.");
    }

    const category = isRecord(value.category) ? value.category : undefined;
    const fields = {
      id: value.id,
      name: value.name,
      description: value.description,
      price: value.price,
      stock: value.stock,
      imageUrl: value.imageUrl,
      categoryId: value.categoryId,
    };

    if (
      typeof fields.id !== "string" ||
      typeof fields.name !== "string" ||
      typeof fields.price !== "number" ||
      typeof fields.stock !== "number" ||
      typeof fields.imageUrl !== "string" ||
      typeof fields.categoryId !== "string"
    ) {
      throw new Error("The products response contained an incomplete product.");
    }

    return {
      id: fields.id,
      name: fields.name,
      description: typeof fields.description === "string" ? fields.description : "",
      price: fields.price,
      stock: fields.stock,
      imageUrl: fields.imageUrl,
      categoryId: fields.categoryId,
      categoryName:
        category && typeof category.name === "string" ? category.name : "Other",
    };
  });
}

export async function getCategories(): Promise<Category[]> {
  const response = await getForJson("/api/v1/category");
  return getDataArray(response, "categories").map((value) => {
    if (
      !isRecord(value) ||
      typeof value.id !== "string" ||
      typeof value.name !== "string"
    ) {
      throw new Error("The categories response contained an invalid category.");
    }
    return { id: value.id, name: value.name };
  });
}
