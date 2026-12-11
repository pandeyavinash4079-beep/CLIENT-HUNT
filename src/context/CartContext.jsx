import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const EMPTY_CART = {
  items: [],
  item_count: 0,
  has_stock_issue: false,
  subtotal: 0,
  discount_amount: 0,
  shipping_fee: 0,
  total_amount: 0,
  free_shipping_threshold: 1999,
  amount_to_free_shipping: 1999,
  applied_promo: null,
  promo_message: null,
};

export function CartProvider({ children }) {
  const { user, authLoading } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [cartLoading, setCartLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshCart = useCallback(async () => {
    try {
      setCartLoading(true);
      const res = await api.cart.get();
      setCart(res.cart || EMPTY_CART);
      return res.cart;
    } catch {
      return EMPTY_CART;
    } finally {
      setCartLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      refreshCart();
    }
  }, [authLoading, user?.id, refreshCart]);

  const addItem = async ({ productId, variantId, quantity = 1, openDrawer = true }) => {
    const res = await api.cart.addItem({ productId, variantId, quantity });
    setCart(res.cart);
    showToast(res.message || 'Added to your shopping bag.');
    if (openDrawer) setDrawerOpen(true);
    return res;
  };

  const updateItemQuantity = async (itemId, quantity) => {
    const res = await api.cart.updateItem(itemId, quantity);
    setCart(res.cart);
    return res;
  };

  const removeItem = async (itemId) => {
    const res = await api.cart.removeItem(itemId);
    setCart(res.cart);
    showToast('Removed item from bag.', 'info');
    return res;
  };

  const clearCart = async () => {
    const res = await api.cart.clear();
    setCart(res.cart);
    return res;
  };

  const applyPromo = async (code) => {
    const res = await api.cart.applyPromo(code);
    setCart(res.cart);
    showToast(res.message);
    return res;
  };

  const removePromo = async () => {
    const res = await api.cart.removePromo();
    setCart(res.cart);
    showToast('Promo code removed.', 'info');
    return res;
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        cartLoading,
        drawerOpen,
        setDrawerOpen,
        toast,
        showToast,
        dismissToast: () => setToast(null),
        refreshCart,
        addItem,
        updateItemQuantity,
        removeItem,
        clearCart,
        applyPromo,
        removePromo,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
