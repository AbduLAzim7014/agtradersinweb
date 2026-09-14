import React, { createContext, useContext, useEffect, useState } from "react";

const WishlistContext = createContext();

export const getWishlistItemId = (product) => product?.id ?? product?._id;

export const WishlistProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ag_wishlist")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("ag_wishlist", JSON.stringify(items));
  }, [items]);

  const addToWishlist = (product) => {
    setItems((prev) => {
      const productId = getWishlistItemId(product);
      if (prev.find((item) => getWishlistItemId(item) === productId)) return prev;
      return [...prev, product];
    });
  };

  const removeFromWishlist = (id) => {
    setItems((prev) =>
      prev.filter((item) => getWishlistItemId(item) !== id),
    );
  };

  const clearWishlist = () => {
    setItems([]);
  };

  const isInWishlist = (id) => {
    return items.some((item) => getWishlistItemId(item) === id);
  };

  return (
    <WishlistContext.Provider
      value={{
        items,
        addToWishlist,
        removeFromWishlist,
        clearWishlist,
        isInWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  return useContext(WishlistContext);
};
