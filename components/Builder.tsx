"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { BUILDER_BASE, BUILDER_GEO, BUILDER_OPTS, BUILDER_ORDER, type OptKey } from "@/lib/data";
import { useOrder } from "./OrderProvider";

type Picks = Record<OptKey, boolean>;
const DEFAULTS = Object.fromEntries(BUILDER_OPTS.map((o) => [o.key, o.on])) as Picks;

export function Builder() {
  const { add } = useOrder();
  const [picks, setPicks] = useState<Picks>(DEFAULTS);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRefs = useRef<Record<string, HTMLImageElement | null>>({});
  const lastY = useRef<Record<string, number>>({});
  const first = useRef(true);
  const added = useRef<OptKey | null>(null);

  const total = BUILDER_BASE + BUILDER_OPTS.reduce((a, o) => a + (picks[o.key] ? o.price : 0), 0);

  // Posiciona cada camada; a que acabou de ser marcada cai de cima
  const layout = useCallback((state: Picks) => {
    const stage = stageRef.current;
    if (!stage) return;
    const S = stage.clientWidth, W = S * 0.66, base = S * 0.93;
    const ys: Record<string, number> = {};
    let y = 0;
    let last = "botbun";
    for (const k of BUILDER_ORDER) {
      const present = k === "botbun" || k === "patty" || k === "topbun" || state[k as OptKey];
      if (!present) continue;
      if (k === "topbun") y += last === "lettuce" ? 0 : 0.09;
      ys[k] = y;
      y += BUILDER_GEO[k].t;
      last = k;
    }
    const drop = added.current;
    for (const k of BUILDER_ORDER) {
      const el = imgRefs.current[k];
      if (!el) continue;
      const geo = BUILDER_GEO[k];
      const w = W * geo.s, h = w * geo.r, x = (S - w) / 2;
      el.style.width = `${w}px`;
      if (first.current) el.style.transition = "none";
      if (k in ys) {
        const top = base - ys[k] * W - h;
        if (k === drop) {
          el.style.transition = "none";
          el.style.opacity = "0";
          el.style.transform = `translate3d(${x}px,${top - S * 0.25}px,0)`;
          void el.offsetWidth;
          el.style.transition = "";
        }
        el.style.opacity = "1";
        el.style.transform = `translate3d(${x}px,${top}px,0)`;
        lastY.current[k] = top;
      } else {
        const prev = lastY.current[k] ?? base - 0.5 * W - h;
        el.style.opacity = "0";
        el.style.transform = `translate3d(${x}px,${prev - S * 0.18}px,0)`;
      }
    }
    added.current = null;
    if (first.current) {
      void stage.offsetWidth;
      for (const k of BUILDER_ORDER) {
        const el = imgRefs.current[k];
        if (el) el.style.transition = "";
      }
      first.current = false;
    }
  }, []);

  useLayoutEffect(() => {
    layout(picks);
  }, [picks, layout]);

  useEffect(() => {
    const onResize = () => {
      first.current = true;
      layout(picks);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [picks, layout]);

  const toggle = (k: OptKey, on: boolean) => {
    if (on) added.current = k;
    setPicks((p) => ({ ...p, [k]: on }));
  };

  return (
    <section id="monte" className="bg-brasa py-[110px] text-cream">
      <div className="relative mx-auto max-w-[1160px] px-5">
        <h2 className="cond text-[clamp(56px,9vw,128px)]">Monte o seu</h2>
        <p className="mt-4 max-w-[46ch] text-lg text-cream/70">
          Pão brioche, blend de 180 g e cheddar já vêm. O resto você escolhe.
        </p>

        <div className="mt-9 grid items-center gap-3 lg:grid-cols-[1.1fr_.9fr] lg:gap-14">
          {/* no celular o lanche fica preso no topo enquanto você marca as opções */}
          <div className="sticky top-0 z-[3] -mx-5 bg-brasa px-5 pb-1.5 pt-[58px] shadow-[0_14px_14px_-10px_var(--color-brasa)] lg:static lg:m-0 lg:p-0 lg:shadow-none">
            <div
              ref={stageRef}
              aria-hidden="true"
              className="relative mx-auto aspect-square w-full max-w-[min(300px,40vh)] lg:max-w-[540px]"
            >
              <div className="absolute inset-x-[12%] bottom-[3%] h-[9%] rounded-full bg-[radial-gradient(closest-side,rgba(0,0,0,.65),rgba(0,0,0,0))]" />
              {BUILDER_ORDER.map((k, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={k}
                  ref={(el) => { imgRefs.current[k] = el; }}
                  src={`/img/${BUILDER_GEO[k].img}.webp`}
                  alt=""
                  onLoad={() => layout(picks)}
                  className="pointer-events-none absolute left-0 top-0 transition-[transform,opacity] duration-[550ms] ease-[cubic-bezier(.2,.85,.25,1.05)] will-change-transform"
                  style={{ zIndex: i + 1, opacity: 0 }}
                />
              ))}
            </div>
          </div>

          <div>
            <ul className="border-t border-cream/15">
              <li className="flex items-baseline gap-3.5 border-b border-cream/15 px-0.5 py-[15px] text-cream/60">
                <span className="text-lg font-semibold">Brioche, blend 180 g e cheddar</span>
                <span className="ml-auto tabular-nums">R$ {BUILDER_BASE}</span>
              </li>
              {BUILDER_OPTS.map((o) => (
                <li key={o.key} className="border-b border-cream/15">
                  <label className="flex cursor-pointer items-center gap-3.5 px-0.5 py-[13px]">
                    <input
                      type="checkbox"
                      className="check"
                      checked={picks[o.key]}
                      onChange={(e) => toggle(o.key, e.target.checked)}
                    />
                    <span className="text-lg font-semibold">{o.name}</span>
                    <span className="ml-auto tabular-nums text-cream/60">+ R$ {o.price}</span>
                  </label>
                </li>
              ))}
            </ul>

            <div className="mt-[26px] flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="block text-[15px] text-cream/60">Seu lanche</span>
                <b className="narrow text-[46px] font-extrabold tabular-nums">
                  <small className="mr-1 align-[.8em] text-[.42em] font-medium">R$</small>
                  {total}
                </b>
              </div>
              <button
                onClick={() => add("Seu lanche", total)}
                className="cursor-pointer rounded-md bg-mustard px-5 py-[13px] font-semibold text-ink hover:bg-mustard-hi"
              >
                Adicionar ao pedido
              </button>
            </div>
            <button
              onClick={() => setPicks(DEFAULTS)}
              className="mt-3.5 cursor-pointer text-[15px] text-cream/60 underline underline-offset-[3px]"
            >
              Voltar para o Brasa Clássico
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
