import { ConversionSummary } from "@/components/conversion-summary";
import { ExamplePanel } from "@/components/example-panel";
import { StartLink } from "@/components/start-link";
import { VisitTracker } from "@/components/visit-tracker";

export default function Home() {
  return (
    <main className="flex-1">
      <VisitTracker />

      <div className="bg-ink pb-48 text-white sm:pb-56">
        <div className="mx-auto max-w-4xl px-6 pt-14 sm:pt-20">
          <h1 className="max-w-3xl font-display text-5xl leading-[1.05] font-bold tracking-tight text-balance sm:text-7xl">
            Sua meta tem data.{" "}
            <span className="block text-accent">Quanto guardar por mês?</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-on-ink">
            Diga quanto quer juntar e até quando. A gente faz a conta e refaz a
            cada aporte.
          </p>
          <StartLink>Criar minha meta</StartLink>
          <p className="mt-3 text-sm text-on-ink">Grátis. Basta um e-mail e uma senha.</p>
        </div>
      </div>

      <div className="mx-auto -mt-32 max-w-4xl px-3 sm:-mt-40 sm:px-6">
        <ExamplePanel />
      </div>

      <section className="mx-auto max-w-4xl px-6 py-20">
        <h2 className="max-w-2xl font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl">
          Atrasou um mês? O plano se ajusta.
        </h2>
        <p className="mt-4 max-w-xl text-lg text-muted">
          Registre o que guardou e o que precisou retirar. O valor mensal muda
          na hora, para você sempre saber o próximo passo.
        </p>
        <StartLink>Começar agora</StartLink>
      </section>

      <ConversionSummary />
    </main>
  );
}
