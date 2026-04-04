const CART_STORAGE_KEY = "prideCart";

export function getCartItems() {
  try {
    const storedCart = localStorage.getItem(CART_STORAGE_KEY);
    return storedCart ? JSON.parse(storedCart) : [];
  } catch (error) {
    console.error("Failed to read cart", error);
    return [];
  }
}

export function saveCartItems(items) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}

export function addItemToCart(product) {
  const currentCart = getCartItems();
  const existingItem = currentCart.find((item) => item.id === product.id);

  if (existingItem) {
    const updatedCart = currentCart.map((item) =>
      item.id === product.id
        ? { ...item, quantity: item.quantity + 1 }
        : item,
    );
    saveCartItems(updatedCart);
    return updatedCart;
  }

  const updatedCart = [...currentCart, { ...product, quantity: 1 }];
  saveCartItems(updatedCart);
  return updatedCart;
}
