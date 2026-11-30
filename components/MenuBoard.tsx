"use client";

import { useEffect, useRef, useState } from "react";
import { EXTRAS, MENU, type MenuKey } from "@/lib/data";
import { useOrder } from "./OrderProvider";

const KEYS = Object.keys(MENU) as MenuKey[];

export function MenuBoard() {
  const { add } = useOrder();
  const [sel, setSel] = useState<MenuKey>("classico");
  const plateRef = useRef<HTMLDivElement>(null);
  const item = MENU[sel];

  // pré-carrega as fotos do cardápio
  useEffect(() => {
    KEYS.forEach((k) => {
      const i = new Image();
      i.src = `/img/m_${k}.webp`;
    });
  }, []);

  const pick = (k: MenuKey) => {
    setSel(k);
    // no celular a foto fica acima do quadro: rola até ela se estiver fora da tela
    const pl = plateRef.current;
    if (!pl) return;
    const r = pl.getBoundingClientRect();
    if (r.bottom < 80 || r.top > innerHeight * 0.5) {
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: scrollY + r.top - 70, behavior: reduce ? "auto" : "smooth" });
    }
  };

  return (
    <section id="cardapio" data-paper className="paper pb-[120px] pt-[110px]">
      <div className="relative mx-auto max-w-[1160px] px-5">
        <h2 className="cond text-[clamp(56px,9vw,128px)]">Cardápio</h2>
        <p className="mt-4 max-w-[46ch] text-lg text-ink-2">
          Quatro lanches, todos no brioche da casa e com batata rústica. Toque num nome do quadro para ver o lanche.
        </p>

        <div className="mt-12 grid items-start gap-7 lg:grid-cols-[1fr_1.05fr] lg:gap-12">
          <div ref={plateRef} aria-live="polite" className="lg:sticky lg:top-[90px]">
            <figure className="mx-auto flex aspect-square max-w-[420px] items-center justify-center lg:max-w-none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={sel}
                src={`/img/m_${sel}.webp`}
                alt={item.name}
                className="size-[92%] animate-swap object-contain drop-shadow-[0_26px_22px_rgba(35,22,13,.38)]"
              />
            </figure>
            <h3 className="cond mt-1 text-[44px]">{item.name}</h3>
            <p className="mt-2 max-w-[40ch] text-ink-2">{item.desc}</p>
            <div className="mt-[18px] flex items-center gap-[18px]">
              <b className="narrow text-4xl font-extrabold">R$ {item.price}</b>
              <button
                onClick={() => add(item.name, item.price)}
                className="cursor-pointer rounded-md bg-mustard px-5 py-[13px] font-semibold text-ink hover:bg-mustard-hi"
              >
                Adicionar ao pedido
              </button>
            </div>
          </div>

          <div className="letterboard narrow rounded-[10px] border-8 border-[#3a2a1c] px-4 pb-[22px] pt-[26px] font-semibold uppercase tracking-[.06em] text-letter lg:border-[10px] lg:px-[30px] lg:pb-[30px] lg:pt-[34px]">
            <h3 className="mb-[22px] text-center text-[15px] font-semibold tracking-[.3em] opacity-85">Brasa smash burger</h3>
            <ul>
              {KEYS.map((k) => (
                <li key={k}>
                  <button
                    onClick={() => pick(k)}
                    aria-pressed={sel === k}
                    className={`flex w-full cursor-pointer items-baseline gap-2.5 rounded px-1 py-[9px] text-left text-base font-semibold uppercase tracking-[.06em] hover:bg-white/5 lg:px-1.5 lg:text-[19px] ${
                      sel === k ? "text-mustard" : ""
                    }`}
                  >
                    {MENU[k].name}
                    <span className="leader" />
                    {MENU[k].price}
                  </button>
                </li>
              ))}
            </ul>
            <h4 className="mb-2.5 mt-7 text-[13px] font-semibold tracking-[.25em] opacity-60">Acompanha</h4>
            <ul>
              {EXTRAS.map((x) => (
                <li key={x.name} className="flex items-baseline gap-2.5 px-1.5 py-1.5 text-base opacity-85">
                  {x.name}
                  <span className="leader" />
                  {x.price}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-center text-xs tracking-[.14em] opacity-55">Pão sem glúten: +R$ 4</p>
          </div>
        </div>
      </div>
    </section>
  );
}
