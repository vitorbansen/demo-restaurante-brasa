// Camadas do hambúrguer animado (de baixo para cima).
// s = largura relativa ao pão, y = posição fechado (em larguras de pão), r = proporção altura/largura da foto
export type Layer = {
  key: string;
  s: number;
  y: number;
  r: number;
  name: string;
  desc: string;
};

export const LAYERS: Layer[] = [
  { key: "botbun", s: 0.98, y: 0, r: 0.4833, name: "Pão brioche", desc: "Assado todo dia e tostado na manteiga." },
  { key: "patty", s: 1.0, y: 0.14, r: 0.5278, name: "Blend 180 g + cheddar", desc: "Peito e costela moídos na hora, selados na brasa, com cheddar derretido." },
  { key: "pickles", s: 0.84, y: 0.36, r: 0.3567, name: "Picles da casa", desc: "Pepino curtido por 7 dias na nossa salmoura." },
  { key: "onion", s: 0.92, y: 0.37, r: 0.4911, name: "Cebola roxa", desc: "Em anéis finos, crocantes e frescos." },
  { key: "tomato", s: 0.96, y: 0.41, r: 0.3511, name: "Tomate", desc: "Italiano, maduro, fatiado na hora." },
  { key: "lettuce", s: 1.12, y: 0.4, r: 0.55, name: "Alface crespa", desc: "Crocante, lavada e gelada." },
  { key: "topbun", s: 1.02, y: 0.56, r: 0.4722, name: "Pão com gergelim", desc: "Macio por dentro, dourado por fora, com gergelim tostado." },
];

export type MenuKey = "classico" | "duplo" | "salada" | "simples";

export const MENU: Record<MenuKey, { name: string; desc: string; price: number }> = {
  classico: { name: "Brasa Clássico", desc: "Blend 180 g, cheddar, picles, cebola roxa, tomate e alface crespa.", price: 38 },
  duplo: { name: "Duplo Cheddar", desc: "Dois blends de 180 g, cheddar em dobro, picles e cebola roxa.", price: 46 },
  salada: { name: "Brasa Salada", desc: "Blend 180 g, cheddar, tomate e alface crespa. O mais leve da casa.", price: 39 },
  simples: { name: "Smash Simples", desc: "Blend 180 g, cheddar e picles. Sem mais nada no caminho.", price: 32 },
};

export const EXTRAS = [
  { name: "Batata rústica extra", price: 14 },
  { name: "Milkshake de doce de leite", price: 19 },
  { name: "Refrigerante lata", price: 7 },
  { name: "Chope da casa 400 ml", price: 16 },
];

// "Monte o seu"
export const BUILDER_BASE = 29;

export type OptKey = "patty2" | "pickles" | "onion" | "tomato" | "lettuce";

export const BUILDER_OPTS: { key: OptKey; name: string; price: number; on: boolean }[] = [
  { key: "patty2", name: "Mais um blend 180 g + cheddar", price: 12, on: false },
  { key: "pickles", name: "Picles da casa", price: 2, on: true },
  { key: "onion", name: "Cebola roxa", price: 2, on: true },
  { key: "tomato", name: "Tomate", price: 3, on: true },
  { key: "lettuce", name: "Alface crespa", price: 2, on: true },
];

// s = largura, r = proporção, t = quanto a camada "levanta" a próxima
export const BUILDER_GEO: Record<string, { img: string; s: number; r: number; t: number }> = {
  botbun: { img: "botbun", s: 0.98, r: 0.4833, t: 0.14 },
  patty: { img: "patty", s: 1, r: 0.5278, t: 0.22 },
  patty2: { img: "patty", s: 1, r: 0.5278, t: 0.22 },
  pickles: { img: "pickles", s: 0.84, r: 0.3567, t: 0.015 },
  onion: { img: "onion", s: 0.92, r: 0.4911, t: 0.04 },
  tomato: { img: "tomato", s: 0.96, r: 0.3511, t: 0 },
  lettuce: { img: "lettuce", s: 1.12, r: 0.55, t: 0.16 },
  topbun: { img: "topbun", s: 1.02, r: 0.4722, t: 0 },
};

export const BUILDER_ORDER = ["botbun", "patty", "patty2", "pickles", "onion", "tomato", "lettuce", "topbun"] as const;

// getDay(): 0 = domingo
export const HOURS = [
  { day: 1, label: "Segunda", time: "Fechado", closed: true },
  { day: 2, label: "Terça", time: "18h às 23h" },
  { day: 3, label: "Quarta", time: "18h às 23h" },
  { day: 4, label: "Quinta", time: "18h às 23h" },
  { day: 5, label: "Sexta", time: "18h à 0h30" },
  { day: 6, label: "Sábado", time: "12h à 0h30" },
  { day: 0, label: "Domingo", time: "12h às 22h" },
];
