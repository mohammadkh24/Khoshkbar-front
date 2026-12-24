import { createContext, useContext, useEffect, useMemo, useState } from "react";

const ShopContext = createContext(null);

const cartKey = (product, option) => `${product._id}:${option?._id || "piece"}`;

export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("daneh_cart") || "[]").map(
        (item) => ({
          ...item,
          cartKey: item.cartKey || `${item._id}:piece`,
          variantId: item.variantId || "",
          variantLabel: item.variantLabel || "",
        })
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("daneh_cart", JSON.stringify(cart));
  }, [cart]);

  const add = (product, quantity = 1, option = null) => {
    setCart((old) => {
      const key = cartKey(product, option);

      const stock = Math.max(
        0,
        Number(option ? option.stock : product.stock) || 0
      );

      const basePrice = Number(option ? option.price : product.price) || 0;

      const packagingCost =
        Number(option ? option.packagingCost : product.packagingCost) || 0;

      const finalPrice = basePrice + packagingCost;

      const found = old.find((item) => item.cartKey === key);

      if (found) {
        return old.map((item) =>
          item.cartKey === key
            ? {
                ...item,
                price: finalPrice,
                stock,
                quantity: Math.min(
                  Number(item.quantity || 0) + Number(quantity || 1),
                  stock
                ),
              }
            : item
        );
      }

      return [
        ...old,
        {
          ...product,
          cartKey: key,
          price: finalPrice,
          variantId: option?._id || "",
          variantLabel: option?.label || "",
          stock,
          quantity: Math.min(Number(quantity) || 1, stock),
        },
      ];
    });
  };

  const update = (key, quantity) => {
    setCart((old) =>
      old.map((item) =>
        item.cartKey === key
          ? {
              ...item,
              quantity: Math.max(
                1,
                Math.min(Number(quantity) || 1, Number(item.stock) || 1)
              ),
            }
          : item
      )
    );
  };

  const remove = (key) => {
    setCart((old) => old.filter((item) => item.cartKey !== key));
  };

  const clear = () => setCart([]);

  const value = useMemo(
    () => ({
      cart,
      add,
      update,
      remove,
      clear,
      count: cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
      subtotal: cart.reduce(
        (sum, item) =>
          sum + Number(item.price || 0) * Number(item.quantity || 0),
        0
      ),
    }),
    [cart]
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export const useShop = () => useContext(ShopContext);
