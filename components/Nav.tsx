"use client";

import { useEffect, useState } from "react";
import { useOrder } from "./OrderProvider";

export function Nav() {
  const { count, bumpKey } = useOrder();
  const [onPaper, setOnPaper] = useState(false);

  // A barra fica cor de papel quando passa por cima das seções kraft
  useEffect(() => {
    const papers = Array.from(document.querySelectorAll<HTMLElement>("[data-paper]"));
    const check = () => {
      const y = 40;
      setOnPaper(papers.some((s) => {
        const r = s.getBoundingClientRect();
        return r.top <= y && r.bottom > y;
      }));
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-30 flex items-center justify-between px-5 pb-3 transition-colors duration-300 ${
        onPaper ? "bg-kraft text-ink shadow-[0_1px_0_rgba(35,22,13,.15)]" : "text-cream"
      }`}
      style={{ paddingTop: "calc(12px + env(safe-area-inset-top))" }}
    >
      <a href="#hero" className="wide text-[26px] font-black tracking-[-0.02em] no-underline">
        BRASA
      </a>
      <div className="hidden gap-[26px] text-[15px] md:flex">
        <a href="#cardapio" className="opacity-80 hover:underline hover:underline-offset-4 hover:opacity-100">Cardápio</a>
        <a href="#monte" className="opacity-80 hover:underline hover:underline-offset-4 hover:opacity-100">Monte o seu</a>
        <a href="#visite" className="opacity-80 hover:underline hover:underline-offset-4 hover:opacity-100">Endereço</a>
      </div>
      <a
        key={bumpKey}
        href="#visite"
        className={`rounded-md bg-mustard px-4 py-2.5 text-[15px] font-semibold text-ink no-underline ${bumpKey ? "animate-bump" : ""}`}
      >
        Pedido
        {count > 0 && (
          <b className="ml-1.5 inline-block min-w-[1.4em] rounded bg-ink px-1.5 text-center text-[13px] text-mustard">{count}</b>
        )}
      </a>
    </nav>
  );
}
