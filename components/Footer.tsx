export function Footer() {
  return (
    <footer className="bg-kraft-d text-sm text-ink">
      <div
        className="mx-auto flex max-w-[1160px] flex-wrap justify-between gap-3 px-5 pt-[22px]"
        style={{ paddingBottom: "calc(22px + env(safe-area-inset-bottom))" }}
      >
        <span>Brasa smash burger — marca fictícia, site de demonstração.</span>
        <span>© 2026 · Desenvolvido por Vitor Bansen</span>
      </div>
    </footer>
  );
}
