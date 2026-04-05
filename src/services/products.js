import { supabase } from "../supabaseClient";

const PRODUCTS_TABLE = "products";

const normalizeHighlights = (highlights) => {
  if (Array.isArray(highlights)) {
    return highlights.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof highlights === "string") {
    return highlights
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};

const mapProductRow = (row) => ({
  id: row.id,
  name: row.name,
  category: row.category,
  price: Number(row.price),
  rating: Number(row.rating),
  stock: row.stock,
  tag: row.tag,
  image: row.image,
  description: row.description,
  highlights: normalizeHighlights(row.highlights),
});

export async function fetchProducts() {
  const { data, error } = await supabase
    .from(PRODUCTS_TABLE)
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data || []).map(mapProductRow);
}

export async function createProduct(productInput) {
  const payload = {
    name: productInput.name.trim(),
    category: productInput.category.trim(),
    price: Number(productInput.price),
    rating: Number(productInput.rating),
    stock: productInput.stock,
    tag: productInput.tag.trim(),
    image: productInput.image.trim(),
    description: productInput.description.trim(),
    highlights: normalizeHighlights(productInput.highlights),
  };

  const { data, error } = await supabase
    .from(PRODUCTS_TABLE)
    .insert(payload)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return mapProductRow(data);
}

export async function updateProduct(productId, productInput) {
  const payload = {
    name: productInput.name.trim(),
    category: productInput.category.trim(),
    price: Number(productInput.price),
    rating: Number(productInput.rating),
    stock: productInput.stock,
    tag: productInput.tag.trim(),
    image: productInput.image.trim(),
    description: productInput.description.trim(),
    highlights: normalizeHighlights(productInput.highlights),
  };

  const { data, error } = await supabase
    .from(PRODUCTS_TABLE)
    .update(payload)
    .eq("id", productId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return mapProductRow(data);
}

export async function deleteProduct(productId) {
  const { error } = await supabase
    .from(PRODUCTS_TABLE)
    .delete()
    .eq("id", productId);

  if (error) {
    throw error;
  }
}
