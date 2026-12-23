# Meta Financeira

Aplicação web para acompanhar uma meta financeira: quanto guardar por dia, semana ou mês, quais aportes já foram feitos e quanto falta para chegar lá.

**Acesse:** [meta-financeira-bice.vercel.app](https://meta-financeira-bice.vercel.app)

![Página inicial com um exemplo do painel da meta](docs/painel.jpg)

## O que dá para fazer

- **Cadastrar metas** com valor objetivo e data limite.
- **Editar a meta** sem perder o histórico de movimentações.
- **Ver quanto guardar por mês, por semana e por dia.** Os valores são refeitos a cada movimentação.
- **Registrar aportes e retiradas**, com histórico, data e horário.
- **Acompanhar a evolução** com indicador de progresso, gráfico do valor guardado e depósitos por dia.
- **Saber se a meta está em dia**, adiantada ou atrasada em relação ao planejado.
- **Simular outro valor** por dia, semana ou mês, ver em que data a meta seria alcançada e usar essa data como prazo.
- **Criar uma conta** com e-mail e senha para abrir as metas em qualquer aparelho.
- **Medir a divulgação.** O site guarda os parâmetros UTM do link e mostra quantas visitas viraram meta cadastrada.

## Tecnologias

- [Next.js](https://nextjs.org) e TypeScript
- [Supabase](https://supabase.com): banco de dados Postgres e contas
- [Tailwind CSS](https://tailwindcss.com)
- [Vercel](https://vercel.com): publicação automática a cada mudança na `main`

Os gráficos são feitos em SVG, sem biblioteca adicional.

## Como rodar

É preciso ter o Node.js 22.18 ou mais recente e um projeto no Supabase.

1. No Supabase, em **Authentication**, desligue **Confirm email** nas opções de e-mail.
2. No **SQL Editor**, execute os arquivos de `supabase/migrations`, em ordem e uma vez cada.
3. Copie `.env.example` para `.env.local` e preencha a URL e a chave pública (*publishable key*) do projeto. A chave secreta não é usada.
4. Instale as dependências e inicie o site:

```bash
npm install
npm run dev
```

Depois, abra [http://localhost:3000](http://localhost:3000).

Para ver os resultados por campanha, crie uma conta pelo site e torne-a admin no SQL Editor:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'email-da-conta';
```

### Verificações

```bash
npm run lint
npm test
npm run build
```

O GitHub executa as três a cada proposta de mudança.

## Decisões

### Quanto guardar

- O valor por mês é o que falta dividido pelos meses até o prazo. Os dias que sobram contam como mais um mês.
- Os valores por semana e por dia seguem a mesma regra e aparecem juntos, para cada pessoa usar o ritmo em que recebe.
- Com menos de um mês, o destaque passa a ser o valor por dia. Uma meta de R$ 1.000 em 20 dias pede R$ 50 por dia.
- O resultado é arredondado para cima, para a meta não terminar com centavos a menos.
- Os valores são tratados em centavos inteiros, para evitar erros de arredondamento.
- O cálculo tem mensagens próprias para meta atingida, prazo vencido e último dia.

### Aviso de ritmo

- O valor guardado é comparado com parcelas mensais iguais, da criação da meta até o prazo.
- A comparação é por mês completo. Comparar dia a dia acusaria atraso logo na primeira semana de quem guarda uma vez por mês.
- Ao editar o valor ou o prazo, o planejado é refeito desde a criação da meta.

### Segurança dos dados

- O navegador fala direto com o Supabase, e quem protege os dados é o banco: com Row Level Security, cada pessoa só lê e altera as próprias metas.
- O banco também recusa uma retirada maior que o saldo, mesmo em pedidos simultâneos.
- Nenhuma chave secreta é usada no projeto nem guardada no repositório.

### Contas

- É preciso ter conta para cadastrar metas, para elas já nascerem guardadas e abrirem em qualquer aparelho.
- A página inicial tem uma simulação do painel, para a pessoa experimentar antes de se cadastrar.
- Nas primeiras versões, dava para cadastrar metas sem conta. Quem fez isso continua com acesso a elas e pode levá-las para uma conta.

### Visitas e campanhas

Exemplo de link com a origem da divulgação:

```text
https://meta-financeira-bice.vercel.app/?utm_source=instagram&utm_medium=social&utm_campaign=ano-novo
```

- Recarregar a página não conta outra visita. Uma nova começa depois de 30 minutos sem acesso à página inicial ou quando a pessoa chega por outro link de campanha.
- Quem volta sem UTM mantém a última origem até cadastrar uma meta.
- O banco marca a visita como convertida quando a meta é salva. Cada visita conta uma vez, mesmo com várias metas.
- Nenhum dado pessoal é guardado na visita, e o site só recebe os totais.
- Quantas visitas viraram meta, no total e por campanha, aparece em `/resultados`, uma página para contas de admin. O detalhe por campanha é protegido pelo próprio banco.

## Limitações conhecidas

- Não há confirmação de e-mail nem recuperação de senha, porque dependem de um serviço de envio de e-mails.

## Organização

```text
src/app         páginas
src/components  partes de tela reutilizadas
src/lib         regras, cálculos e acesso ao banco, com testes
supabase        estrutura e permissões do banco
```

O trabalho foi dividido em [atividades](https://github.com/Gustavoxed/meta-financeira/issues?q=is%3Aissue), cada uma com seus critérios de aceite e entregue em uma [proposta de mudança](https://github.com/Gustavoxed/meta-financeira/pulls?q=is%3Apr) própria.
