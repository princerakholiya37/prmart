const WISHLIST_STORAGE_KEY = "prideWishlist";

export function getWishlistItems() {
  try {
    const storedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
    return storedWishlist ? JSON.parse(storedWishlist) : [];
  } catch (error) {
    console.error("Failed to read wishlist", error);
    return [];
  }
}

export function saveWishlistItems(items) {
  localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
}

export function isProductWishlisted(productId) {
  return getWishlistItems().some((item) => item.id === productId);
}

export function toggleWishlistItem(product) {
  const currentWishlist = getWishlistItems();
  const exists = currentWishlist.some((item) => item.id === product.id);

  if (exists) {
    const updatedWishlist = currentWishlist.filter((item) => item.id !== product.id);
    saveWishlistItems(updatedWishlist);
    return { items: updatedWishlist, isWishlisted: false };
  }

  const updatedWishlist = [...currentWishlist, product];
  saveWishlistItems(updatedWishlist);
  return { items: updatedWishlist, isWishlisted: true };
}
