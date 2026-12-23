"use client";

import { ConfirmDelete } from "@/components/confirm-delete";
import { formatRecordedAt } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import {
  deleteTransaction,
  NegativeBalanceError,
  type Transaction,
} from "@/lib/transactions";

type TransactionHistoryProps = {
  transactions: Transaction[];
  onDeleted: () => void;
};

function deleteErrorMessage(error: unknown): string {
  return error instanceof NegativeBalanceError
    ? "Sem este aporte, o saldo ficaria negativo. Exclua antes uma retirada."
    : "Não foi possível excluir. Tente de novo.";
}

export function TransactionHistory(props: TransactionHistoryProps) {
  const { transactions, onDeleted } = props;
  return (
    <section aria-labelledby="history-title">
      <h2 id="history-title" className="text-lg font-semibold">
        Histórico
      </h2>
      {transactions.length === 0 ? (
        <p className="mt-3 text-muted">
          Nenhuma movimentação ainda. Registre seu primeiro aporte.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {transactions.map((transaction) => {
            const isDeposit = transaction.type === "deposit";
            const type = isDeposit ? "Aporte" : "Retirada";
            const amount = formatMoney(transaction.cents);
            const date = formatRecordedAt(
              transaction.date,
              transaction.recordedAt,
            );
            return (
              <li key={transaction.id} className="animate-enter py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <p className="font-medium">{type}</p>
                  <p className="font-semibold tabular-nums">
                    {isDeposit ? "+" : "−"} {amount}
                  </p>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <p className="text-sm text-muted">{date}</p>
                  <div className="ml-auto text-right">
                    <ConfirmDelete
                      // Um aviso de saldo deixa de valer quando o histórico muda.
                      key={transactions.length}
                      label="Excluir"
                      description={`Excluir ${type.toLowerCase()} de ${amount} em ${date}`}
                      question="Excluir este registro?"
                      errorMessage={deleteErrorMessage}
                      onConfirm={async () => {
                        await deleteTransaction(transaction.id);
                        onDeleted();
                      }}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
