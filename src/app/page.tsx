const steps = [
  {
    title: "Defina a meta",
    text: "Escolha o valor que quer juntar e até quando.",
  },
  {
    title: "Saiba quanto guardar",
    text: "Veja o valor necessário por mês para cumprir o prazo.",
  },
  {
    title: "Acompanhe o progresso",
    text: "Registre seus aportes e veja quanto falta.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-6 py-16">
      <p className="font-semibold text-brand">Meta Financeira</p>
      <h1 className="mt-4 max-w-2xl text-4xl font-bold tracking-tight text-balance sm:text-5xl">
        Descubra quanto guardar por mês para chegar lá.
      </h1>
      <p className="mt-5 max-w-xl text-lg text-muted">
        Transforme um objetivo em um plano mensal e acompanhe cada passo até a
        data que você escolheu.
      </p>

      <ol className="mt-12 grid gap-8 border-t border-line pt-8 sm:grid-cols-3">
        {steps.map((step) => (
          <li key={step.title}>
            <h2 className="font-semibold">{step.title}</h2>
            <p className="mt-1 text-muted">{step.text}</p>
          </li>
        ))}
      </ol>

      <p className="mt-12 text-sm text-muted">
        Em construção: o cadastro de metas chega nas próximas versões.
      </p>
    </main>
  );
}
