import { Hero } from "@/components/hero";
import { Features } from "@/components/features";
import { Demo } from "@/components/demo";
import { Commands } from "@/components/commands";
import { Install } from "@/components/install";
import { Footer } from "@/components/footer";

export default function Home() {
  return (
    <main className="min-h-screen">
      <Hero />
      <Demo />
      <Features />
      <Commands />
      <Install />
      <Footer />
    </main>
  );
}
