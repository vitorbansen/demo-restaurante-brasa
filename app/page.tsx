import { OrderProvider } from "@/components/OrderProvider";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { MenuBoard } from "@/components/MenuBoard";
import { Builder } from "@/components/Builder";
import { Visit } from "@/components/Visit";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <OrderProvider>
      <Nav />
      <main>
        <Hero />
        <MenuBoard />
        <Builder />
        <Visit />
      </main>
      <Footer />
    </OrderProvider>
  );
}
