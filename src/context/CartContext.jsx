import React, { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  // 🔥 Load Cart From LocalStorage First Time
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem("cart");
    return savedCart ? JSON.parse(savedCart) : [];
  });

  // 🔥 Save Cart To LocalStorage Whenever It Changes
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // ➕ Add To Cart
  const addToCart = (product, quantity = 1) => {
    const productId = product._id || product.id;
    const qtyToAdd = Math.max(1, Math.floor(Number(quantity) || 1));
    const stock = Number(product.stock);
    if (!productId || !Number.isFinite(stock) || stock <= 0) return;

    setCart((current) => {
      const existing = current.find((item) => item._id === productId);
      if (!existing) {
        return [
          ...current,
          {
            ...product,
            _id: productId,
            qty: Math.min(qtyToAdd, stock),
          },
        ];
      }

      const availableStock = Number(existing.stock ?? product.stock);
      const nextQty = existing.qty + qtyToAdd;
      return current.map((item) =>
        item._id === productId
          ? {
              ...item,
              ...product,
              _id: productId,
              qty: Number.isFinite(availableStock)
                ? Math.min(nextQty, Math.max(1, availableStock))
                : existing.qty,
            }
          : item,
      );
    });
  };

  // ➕➖ Update Quantity
  const updateQty = (id, type) => {
    setCart((current) =>
      current.map((item) => {
        if (item._id !== id) return item;

        const stock = Number(item.stock);
        if (type === "inc" && !Number.isFinite(stock)) return item;

        return {
          ...item,
          qty:
            type === "inc"
              ? Math.min(item.qty + 1, Math.max(1, stock))
              : Math.max(1, item.qty - 1),
        };
      }),
    );
  };

  // ❌ Remove Item
  const removeFromCart = (id) => {
    setCart((current) => current.filter((item) => item._id !== id));
  };

  // 🧮 Total Price
  const totalPrice = cart.reduce(
    (total, item) => total + item.price * item.qty,
    0,
  );

  // 🔢 Total Items For Header Badge
  const totalItems = cart.reduce((total, item) => total + item.qty, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQty,
        removeFromCart,
        totalPrice,
        totalItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
