import { products as seedProducts } from "../data/products";

const PRODUCT_STORAGE_KEY = "prideManagedProducts";

export function getManagedProducts() {
  try {
    const storedProducts = localStorage.getItem(PRODUCT_STORAGE_KEY);

    if (!storedProducts) {
      localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(seedProducts));
      return seedProducts;
    }

    return JSON.parse(storedProducts);
  } catch (error) {
    console.error("Failed to read products", error);
    return seedProducts;
  }
}

export function saveManagedProducts(products) {
  localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(products));
}

export function upsertManagedProduct(productInput) {
  const currentProducts = getManagedProducts();
  const existingProduct = currentProducts.find(
    (product) => product.id === productInput.id,
  );

  let updatedProducts;

  if (existingProduct) {
    updatedProducts = currentProducts.map((product) =>
      product.id === productInput.id ? productInput : product,
    );
  } else {
    updatedProducts = [productInput, ...currentProducts];
  }

  saveManagedProducts(updatedProducts);
  return updatedProducts;
}

export function deleteManagedProduct(productId) {
  const updatedProducts = getManagedProducts().filter(
    (product) => product.id !== productId,
  );
  saveManagedProducts(updatedProducts);
  return updatedProducts;
}
