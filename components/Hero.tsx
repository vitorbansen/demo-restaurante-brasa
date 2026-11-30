"use client";

import { useEffect, useRef, useState } from "react";
import { LAYERS, MENU } from "@/lib/data";
import { useOrder } from "./OrderProvider";

// ---------- helpers ----------
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Linha do tempo da rolagem (0 → 1 dentro da seção)
const O0 = 0.05, O1 = 0.3; // abre
const C0 = 0.62; // começa a fechar
const F0 = 0.78, F1 = 0.95; // card final
const GAP = 0.34; // espaço entre as camadas abertas (em larguras de pão)

const ROT = [-1.5, 2.5, -4, 3.5, -3, 2, -2.5];
const DX = [-0.04, 0.05, -0.07, 0.06, -0.05, 0.04, -0.03];
const N = LAYERS.length;
const CLOSED_H = Math.max(...LAYERS.map((L) => L.y + L.s * L.r));

export function Hero() {
  const { add } = useOrder();
  const [ready, setReady] = useState(false);

  const heroRef = useRef<HTMLDivElement>(null);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const tagRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shadowRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLCanvasElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const finalRef = useRef<HTMLDivElement>(null);
  const progRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current!;
    const imgs = imgRefs.current as HTMLImageElement[];
    const tags = tagRefs.current as HTMLDivElement[];
    const shadow = shadowRef.current!;
    const halo = haloRef.current!;
    const intro = introRef.current!;
    const fin = finalRef.current!;
    const prog = progRef.current!;
    const shade = shadeRef.current!;

    let pT = 0, p = 0, raf = 0, last = performance.now(), alive = true;
    const cam = { W: 300, cy: 0.6, cx: 0, ok: false };

    const scrollP = () => {
      const r = hero.getBoundingClientRect();
      return clamp(-r.top / (r.height - innerHeight));
    };
    const onScroll = () => { pT = scrollP(); };
    window.addEventListener("scroll", onScroll, { passive: true });

    // ---------- faíscas (canvas 2D) ----------
    const fx = fxRef.current!;
    const g = fx.getContext("2d")!;
    type Ember = { x: number; y: number; v: number; r: number; a: number };
    let embers: Ember[] = [];
    const fxSize = () => {
      const d = Math.min(devicePixelRatio, 2);
      fx.width = fx.clientWidth * d;
      fx.height = fx.clientHeight * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      embers = Array.from({ length: Math.round(fx.clientWidth / 9) }, () => ({
        x: Math.random() * fx.clientWidth,
        y: Math.random() * fx.clientHeight,
        v: 12 + Math.random() * 30,
        r: 0.6 + Math.random() * 1.6,
        a: Math.random() * 6,
      }));
    };
    fxSize();
    window.addEventListener("resize", fxSize);
    const drawEmbers = (t: number, dt: number) => {
      const w = fx.clientWidth, h = fx.clientHeight;
      g.clearRect(0, 0, w, h);
      g.globalCompositeOperation = "lighter";
      for (const e of embers) {
        e.y -= e.v * dt;
        e.x += Math.sin(t + e.a) * 8 * dt;
        if (e.y < -10) { e.y = h + 10; e.x = Math.random() * w; }
        const al = 0.35 + 0.35 * Math.sin(t * 2 + e.a);
        g.fillStyle = `rgba(255,${120 + Math.round(e.r * 30)},40,${al})`;
        g.beginPath();
        g.arc(e.x, e.y, e.r, 0, 7);
        g.fill();
      }
    };

    // ---------- um quadro da animação ----------
    const frame = (t: number, dt: number) => {
      const vw = innerWidth, vh = innerHeight, mobile = vw <= 760;
      let topY = 0, eAll = 0;
      const pos: { y: number; e: number }[] = [];
      LAYERS.forEach((L, i) => {
        const o = sm(O0 + (N - 1 - i) * 0.012, O1, p); // abre de cima para baixo
        const c = sm(C0 + i * 0.012, C0 + i * 0.012 + 0.1, p); // fecha de baixo para cima
        const e = o * (1 - c);
        eAll = Math.max(eAll, e);
        const y = L.y + i * GAP * e;
        pos.push({ y, e });
        topY = Math.max(topY, y + L.s * L.r);
      });
      const done = sm(F0, F1, p);

      // área da tela usada pelo hambúrguer; no celular ele vai para a esquerda quando abre
      const areaTop = mobile ? mix(vh * 0.1, vh * 0.08, eAll) : vh * 0.1;
      const areaH = mobile ? mix(vh * 0.5, vh * 0.86, eAll * (1 - done)) : vh * 0.8;
      const areaCx = mobile ? mix(vw / 2, vw * 0.36, eAll) : mix(mix(vw * 0.6, vw / 2, sm(0, 0.12, p)), vw * 0.33, done);
      let tW = Math.min(mobile ? mix(vw * 0.78, vw * 0.56, eAll) : Math.min(vw * 0.34, 520), (areaH * 0.94) / Math.max(topY, CLOSED_H));
      const tcy = topY / 2;
      if (done > 0) tW = mix(tW, Math.min(mobile ? vw * 0.72 : Math.min(vw * 0.36, 560), (areaH * 0.95) / CLOSED_H), done);

      const f = cam.ok ? Math.min(1, dt * 4.5) : 1;
      cam.ok = true;
      cam.W += (tW - cam.W) * f;
      cam.cy += (tcy - cam.cy) * f;
      cam.cx += (areaCx - cam.cx) * f;
      const W = cam.W, midY = areaTop + areaH / 2;
      const bob = Math.sin(t * 1.2) * 4 * (1 - done * 0.5);

      LAYERS.forEach((L, i) => {
        const { y, e } = pos[i];
        const w = W * L.s, h = w * L.r;
        const x = cam.cx - w / 2 + DX[i] * W * e * 0.6;
        const yy = midY - (y - cam.cy) * W - h + bob * (0.4 + e * 0.6) + Math.sin(t * 1.1 + i) * 3 * e;
        const img = imgs[i];
        img.style.width = `${w}px`;
        img.style.transform = `translate3d(${x.toFixed(1)}px,${yy.toFixed(1)}px,0) rotate(${(ROT[i] * e * 0.7).toFixed(2)}deg)`;

        // etiqueta: no celular todas à direita; no computador alternando os lados
        const tg = tags[i];
        const right = mobile || i % 2 === 0;
        tg.className = `tag ${right ? "r" : "l"}`;
        const op = sm(0.55, 0.95, e) * (1 - done);
        tg.style.opacity = op.toFixed(3);
        tg.style.visibility = op > 0.01 ? "visible" : "hidden";
        const yc = yy + h * 0.5 - 11;
        let tx: number;
        if (right) {
          tx = x + w * (L.key === "lettuce" ? 0.94 : 0.98) + 6;
          tg.style.maxWidth = `${Math.max(90, mobile ? vw - tx - 10 : 240)}px`;
        } else {
          const tw = tg.offsetWidth || 200;
          tx = x + w * 0.02 - tw - 6;
        }
        tg.style.transform = `translate3d(${tx.toFixed(1)}px,${yc.toFixed(1)}px,0) translateX(${((1 - op) * (right ? -12 : 12)).toFixed(1)}px)`;
      });

      const sw = W * 1.1;
      shadow.style.width = `${sw}px`;
      shadow.style.height = `${sw * 0.16}px`;
      shadow.style.transform = `translate3d(${cam.cx - sw / 2}px,${midY + cam.cy * W - sw * 0.07 + bob * 0.4}px,0)`;
      shadow.style.opacity = (1 - eAll * 0.6).toFixed(2);
      const hs = Math.max(W * 2.4, 300);
      halo.style.width = halo.style.height = `${hs}px`;
      halo.style.transform = `translate3d(${cam.cx - hs / 2}px,${midY - hs / 2}px,0)`;

      const io = 1 - sm(0.012, 0.05, p);
      intro.style.opacity = String(io);
      intro.style.transform = `${mobile ? "" : "translateY(-50%) "}translateY(${(1 - io) * -30}px)`;
      fin.style.opacity = String(done);
      fin.style.pointerEvents = done > 0.6 ? "auto" : "none";
      fin.style.transform = `${mobile ? "" : "translateY(-50%) "}translateY(${(1 - done) * 30}px)`;
      prog.style.width = `${p * 100}%`;
      shade.style.opacity = Math.max(io, done).toFixed(3);
    };

    const loop = (now: number) => {
      if (!alive) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = now / 1000;
      p += (pT - p) * Math.min(1, dt * 3.5);
      if (Math.abs(pT - p) < 1e-5) p = pT;
      if (hero.getBoundingClientRect().bottom > 0) {
        frame(t, dt);
        drawEmbers(t, dt);
      }
      raf = requestAnimationFrame(loop);
    };

    // espera as fotos das camadas para começar
    Promise.all(imgs.map((im) => (im.decode ? im.decode().catch(() => undefined) : Promise.resolve()))).then(() => {
      if (!alive) return;
      pT = p = scrollP();
      setReady(true);
      raf = requestAnimationFrame(loop);
    });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", fxSize);
    };
  }, []);

  const classico = MENU.classico;

  return (
    <div id="hero" ref={heroRef} className="relative h-[480vh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-[radial-gradient(90%_70%_at_50%_45%,#2a160b_0%,var(--color-brasa)_70%)]">
        <div
          ref={haloRef}
          className="pointer-events-none absolute left-0 top-0 size-[600px] rounded-full bg-[radial-gradient(closest-side,rgba(255,110,30,.22),rgba(255,110,30,0))] will-change-transform"
        />
        <canvas ref={fxRef} className="pointer-events-none absolute inset-0 block size-full" />

        <div className="absolute inset-0">
          <div
            ref={shadowRef}
            className="absolute left-0 top-0 h-[30px] w-[100px] rounded-full bg-[radial-gradient(closest-side,rgba(0,0,0,.6),rgba(0,0,0,0))] will-change-transform"
          />
          {LAYERS.map((L, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={L.key}
              ref={(el) => { imgRefs.current[i] = el; }}
              src={`/img/${L.key}.webp`}
              alt={L.name}
              draggable={false}
              decoding="async"
              className="pointer-events-none absolute left-0 top-0 origin-[50%_60%] select-none will-change-transform"
              style={{ zIndex: i + 1 }}
            />
          ))}
          {LAYERS.map((L, i) => (
            <div key={L.key} ref={(el) => { tagRefs.current[i] = el; }} className="tag r" style={{ opacity: 0, visibility: "hidden" }}>
              <b>{L.name}</b>
              <span>{L.desc}</span>
            </div>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-0 z-20">
          {/* fundo escuro atrás dos textos no celular */}
          <div
            ref={shadeRef}
            className="absolute inset-x-0 bottom-0 h-[42%] bg-[linear-gradient(rgba(22,13,8,0),rgba(22,13,8,.94)_38%)] md:hidden"
          />

          <div
            ref={introRef}
            className="absolute inset-x-5 bottom-[calc(5vh+env(safe-area-inset-bottom))] transition-[opacity,transform] duration-500 md:inset-x-auto md:bottom-auto md:left-[clamp(20px,6vw,90px)] md:top-1/2 md:w-[min(430px,34vw)]"
          >
            <h1 className="cond text-[54px] md:text-[clamp(52px,6.4vw,104px)]">Um smash, sete camadas.</h1>
            <p className="mt-[18px] max-w-[30ch] text-cream/70">
              Role a página para abrir o Brasa Clássico e ver tudo o que vai dentro.
            </p>
            <div className="mt-[26px] inline-flex items-center gap-2.5 text-sm text-cream/60">
              <i className="h-[34px] w-px animate-drip bg-[linear-gradient(var(--color-cream),transparent)]" />
              Role para baixo
            </div>
          </div>

          <div
            ref={finalRef}
            className="absolute inset-x-5 bottom-[calc(5vh+env(safe-area-inset-bottom))] opacity-0 transition-[opacity,transform] duration-500 md:inset-x-auto md:bottom-auto md:right-[clamp(20px,7vw,110px)] md:top-1/2 md:w-[min(400px,42vw)]"
            style={{ pointerEvents: "none" }}
          >
            <h2 className="cond mb-2 text-[64px] md:mb-3.5 md:text-[clamp(60px,7vw,112px)]">{classico.name}</h2>
            <p className="max-w-[36ch] text-[15px] text-cream/70 md:text-[17px]">
              Blend de 180 g selado na chapa, cheddar derretido, picles da casa, cebola roxa, tomate e alface crespa no brioche tostado.
            </p>
            <div className="mt-4 flex items-center gap-[18px] md:mt-6">
              <b className="narrow text-[42px] font-extrabold">
                <small className="mr-1 align-[.7em] text-[.45em] font-medium">R$</small>
                {classico.price}
              </b>
              <button
                onClick={() => add(classico.name, classico.price)}
                className="pointer-events-auto cursor-pointer rounded-md bg-mustard px-5 py-[13px] font-semibold text-ink hover:bg-mustard-hi"
              >
                Adicionar ao pedido
              </button>
            </div>
          </div>
        </div>

        <div ref={progRef} className="absolute bottom-0 left-0 h-[3px] w-0 bg-mustard" />
      </div>

      {/* tela de carregamento enquanto as fotos chegam */}
      <div
        aria-hidden={ready}
        className={`wide fixed inset-0 z-50 flex items-center justify-center bg-brasa text-[30px] font-black transition-opacity duration-700 ${
          ready ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        BRASA
      </div>
    </div>
  );
}
