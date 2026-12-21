import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";

import { listarDadosPublicos } from "@/lib/api/publico.functions";
import { Footer } from "@/components/site/Footer";
import { Navbar } from "@/components/site/Navbar";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { BenefitsSection } from "@/components/site/landing/BenefitsSection";
import { ComoFuncionaSection } from "@/components/site/landing/ComoFuncionaSection";
import { ContactSection } from "@/components/site/landing/ContactSection";
import { FinalCtaSection } from "@/components/site/landing/FinalCtaSection";
import { HeroSection } from "@/components/site/landing/HeroSection";
import { PlansSection, type PlanoPublico } from "@/components/site/landing/PlansSection";
import { ServicesSection, type ServicoPublico } from "@/components/site/landing/ServicesSection";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

function LandingPage() {
  const listarDados = useServerFn(listarDadosPublicos);

  const [servicos, setServicos] = useState<ServicoPublico[]>([]);
  const [planos, setPlanos] = useState<PlanoPublico[]>([]);
  const [carregando, setCarregando] = useState(true);

  async function carregarDados() {
    setCarregando(true);

    try {
      const resultado = await listarDados();

      setServicos(resultado.servicos as ServicoPublico[]);
      setPlanos(resultado.planos as PlanoPublico[]);
    } catch (error) {
      console.error(error);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    void carregarDados();
  }, []);

  return (
    <div className="landing-page min-h-screen bg-background text-foreground">
      <Navbar />

      <main id="conteudo-principal">
        <HeroSection />
        <ServicesSection servicos={servicos} carregando={carregando} />
        <ComoFuncionaSection />
        <BenefitsSection />
        <PlansSection planos={planos} />
        <ContactSection />
        <FinalCtaSection />
      </main>

      <Footer />
      <WhatsAppButton />
    </div>
  );
}
