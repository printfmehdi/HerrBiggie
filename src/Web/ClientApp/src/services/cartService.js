const CART_KEY = 'HerrBiggie_cart';

// Retrieve the cart from local storage. Older entries might not contain a
// `cartItemId` because earlier versions used the product id as the unique
// identifier. To keep backwards compatibility we ensure each item has a
// `cartItemId` property when loading the cart.
export function getCart() {
  const cart = localStorage.getItem(CART_KEY);
  const parsed = cart ? JSON.parse(cart) : [];
  return parsed.map((item) => ({
    // Fallback to the product id if no dedicated cartItemId exists
    cartItemId: item.cartItemId ?? item.id,
    ...item,
  }));
}

export function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Utility to create a unique id for a cart item. Uses crypto.randomUUID when
// available and falls back to a timestamp-based value otherwise.
function generateCartItemId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `ci_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function isSameModifications(modA = [], modB = []) {
  if (modA.length !== modB.length) return false;

  const sortedA = [...modA].sort((a, b) => a.ingredientId - b.ingredientId);
  const sortedB = [...modB].sort((a, b) => a.ingredientId - b.ingredientId);

  return sortedA.every(
    (m, idx) =>
      m.ingredientId === sortedB[idx].ingredientId &&
      m.modificationType === sortedB[idx].modificationType
  );
}

export function addToCart(product) {
  const cart = getCart();
  const { ingredientModifications = [] } = product;

  const existingItem = cart.find(
    (item) =>
      item.id === product.id &&
      item.isVeggie === product.isVeggie &&
      item.portionSize === product.portionSize &&
      isSameModifications(item.ingredientModifications || [], ingredientModifications)
  );

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      ...product,
      cartItemId: generateCartItemId(),
      quantity: 1,
    });
  }

  saveCart(cart);
}

export function clearCart() {
  localStorage.removeItem(CART_KEY);
}
