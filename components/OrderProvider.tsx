"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

type OrderContextValue = {
  count: number;
  bumpKey: number;
  add: (name: string, price: number) => void;
};

const OrderContext = createContext<OrderContextValue | null>(null);

export function useOrder() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error("useOrder precisa estar dentro de <OrderProvider>");
  return ctx;
}

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [count, setCount] = useState(0);
  const [bumpKey, setBumpKey] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const countRef = useRef(0);

  const add = useCallback((name: string, price: number) => {
    const next = ++countRef.current;
    setCount(next);
    setToast(`${name} (R$ ${price}) adicionado. ${next} ${next > 1 ? "itens" : "item"} no pedido.`);
    setBumpKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (!toast) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2400);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [toast]);

  return (
    <OrderContext.Provider value={{ count, bumpKey, add }}>
      {children}
      <div
        role="status"
        className={`fixed left-1/2 z-40 max-w-[90vw] -translate-x-1/2 rounded-md bg-ink px-[18px] py-3 text-[15px] text-cream transition-transform duration-300 ${
          toast ? "visible translate-y-0" : "invisible translate-y-[calc(100%+60px)]"
        }`}
        style={{ bottom: "calc(22px + env(safe-area-inset-bottom))" }}
      >
        {toast}
      </div>
    </OrderContext.Provider>
  );
}
