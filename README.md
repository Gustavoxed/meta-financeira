# Meta Financeira

Aplicação web para acompanhar uma meta financeira: quanto guardar por mês, quais aportes já foram feitos e quanto falta para chegar lá.

**Acesse:** [meta-financeira-bice.vercel.app](https://meta-financeira-bice.vercel.app)

> Em construção. O andamento está nas [atividades do projeto](https://github.com/Gustavoxed/meta-financeira/issues).

## Tecnologias

Next.js, TypeScript, Tailwind CSS e Supabase, com publicação na Vercel.

## Como rodar

É preciso ter o Node.js instalado e um projeto no Supabase.

1. No Supabase, ative **Allow anonymous sign-ins** nas configurações de autenticação.
2. No SQL Editor, execute os arquivos de `supabase/migrations` em ordem.
3. Copie `.env.example` para `.env.local` e preencha a URL e a chave pública (*publishable key*) do projeto.
4. Instale as dependências e inicie o site:

```bash
npm install
npm run dev
```

Depois, abra [http://localhost:3000](http://localhost:3000).

Para rodar os testes automáticos, use `npm test` (Node.js 22.18 ou mais recente).
