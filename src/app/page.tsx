import { ExamplePanel } from "@/components/example-panel";
import { StartLink } from "@/components/start-link";
import { VisitTracker } from "@/components/visit-tracker";

const QUESTIONS = [
  {
    question: "O dinheiro fica no site?",
    answer:
      "Não. Ele continua onde você já guarda. O site só faz as contas com os valores que você registra.",
  },
  {
    question: "Dá para mudar a meta depois?",
    answer:
      "Sim. Você pode trocar o nome, o valor e o prazo quando quiser, sem perder o histórico.",
  },
  {
    question: "Outras pessoas veem minhas metas?",
    answer: "Não. Cada conta só tem acesso às próprias metas e movimentações.",
  },
];

export default function Home() {
  return (
    <main className="flex-1">
      <VisitTracker />

      <div className="bg-ink pb-48 text-white sm:pb-56">
        <div className="mx-auto max-w-4xl px-6 pt-14 sm:pt-20">
          <h1 className="max-w-3xl font-display text-5xl leading-[1.05] font-bold tracking-tight text-balance sm:text-7xl">
            Sua meta tem data.{" "}
            <span className="block text-accent">Quanto guardar até lá?</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-on-ink">
            Diga quanto quer juntar e até quando. A gente mostra quanto
            guardar por dia, semana ou mês e refaz a conta a cada aporte.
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
          Registre o que guardou e o que precisou retirar. Os valores mudam
          na hora, para você sempre saber o próximo passo.
        </p>
        <StartLink>Começar agora</StartLink>
      </section>

      <section
        aria-labelledby="questions-title"
        className="border-t border-line bg-surface"
      >
        <div className="mx-auto max-w-4xl px-6 py-14">
          <h2
            id="questions-title"
            className="font-display text-2xl font-bold tracking-tight"
          >
            Antes de começar
          </h2>
          <dl className="mt-6 grid gap-8 md:grid-cols-3">
            {QUESTIONS.map(({ question, answer }) => (
              <div key={question}>
                <dt className="font-semibold">{question}</dt>
                <dd className="mt-2 text-muted">{answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </main>
  );
}
