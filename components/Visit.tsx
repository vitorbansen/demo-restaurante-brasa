"use client";

import { useEffect, useState } from "react";
import { HOURS } from "@/lib/data";
import { useOrder } from "./OrderProvider";

export function Visit() {
  const { count } = useOrder();
  const [today, setToday] = useState<number | null>(null);
  const [note, setNote] = useState("");

  // o dia de hoje é calculado no navegador para não divergir do servidor
  useEffect(() => setToday(new Date().getDay()), []);

  const openWhatsApp = () => {
    // Troque pelo link real, ex.: window.open("https://wa.me/55DDDNUMERO?text=...")
    setNote(
      count
        ? `Demonstração: abriria o WhatsApp da loja com ${count} ${count > 1 ? "itens" : "item"} no pedido.`
        : "Demonstração: abriria o WhatsApp da loja.",
    );
  };

  return (
    <section id="visite" data-paper className="paper pb-[90px] pt-[110px]">
      <div className="relative mx-auto max-w-[1160px] px-5">
        <h2 className="cond text-[clamp(56px,9vw,128px)]">Passa aqui</h2>
        <div className="mt-10 grid items-start gap-[34px] md:grid-cols-[1.1fr_1fr] md:gap-14">
          <div>
            <p className="narrow text-[clamp(34px,4.4vw,56px)] font-extrabold leading-none" style={{ fontVariationSettings: '"wdth" 70' }}>
              Rua do Fogo, 280
              <small className="mt-3 block text-[17px] font-normal leading-normal text-ink-2" style={{ fontVariationSettings: '"wdth" 100' }}>
                Centro. Balcão e 22 lugares, sem reserva. Delivery até 5 km.
              </small>
            </p>
            <div className="mt-[30px] flex flex-wrap items-center gap-3.5">
              <button
                onClick={openWhatsApp}
                className="cursor-pointer rounded-md bg-mustard px-5 py-[13px] font-semibold text-ink hover:bg-mustard-hi"
              >
                Pedir pelo WhatsApp
              </button>
              <a href="#cardapio" className="font-semibold text-ink">Ver o cardápio</a>
            </div>
            <p role="status" className="mt-3.5 min-h-[22px] text-[15px] font-semibold text-pickle">{note}</p>
          </div>

          <table className="w-full border-collapse tabular-nums">
            <caption className="mb-2.5 text-left text-[17px] font-bold">Horário</caption>
            <tbody>
              {HOURS.map((h) => (
                <tr key={h.day} className={`${h.closed ? "text-ink-2" : ""} ${today === h.day ? "font-bold" : ""}`}>
                  <td className="border-b border-ink/20 py-[11px]">{h.label}</td>
                  <td className="border-b border-ink/20 py-[11px] text-right">{h.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
