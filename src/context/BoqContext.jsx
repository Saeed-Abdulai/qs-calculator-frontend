import { createContext, useContext, useState } from "react";

const BoqContext = createContext(null);

let nextId = 1;

export function BoqProvider({ children }) {
  const [items, setItems] = useState([]); // { id, trade, material, unit, quantity }

  const addLineItems = (trade, lineItems) => {
    const withIds = lineItems.map((li) => ({ id: nextId++, trade, ...li }));
    setItems((prev) => [...prev, ...withIds]);
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateQuantity = (id, quantity) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity } : i)));
  };

  const clearItems = () => setItems([]);

  return (
    <BoqContext.Provider value={{ items, addLineItems, removeItem, updateQuantity, clearItems }}>
      {children}
    </BoqContext.Provider>
  );
}

export function useBoq() {
  const ctx = useContext(BoqContext);
  if (!ctx) throw new Error("useBoq must be used within a BoqProvider");
  return ctx;
}
