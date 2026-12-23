import { isValidDate } from "./dates.ts";
import { MAX_CENTS, parseMoney } from "./money.ts";

const MAX_NAME_LENGTH = 80;

export type GoalInput = {
  name: string;
  targetCents: number;
  deadline: string;
};

export type GoalFields = { name: string; target: string; deadline: string };
export type GoalErrors = Partial<Record<keyof GoalFields, string>>;

type Result =
  | { ok: true; goal: GoalInput }
  | { ok: false; errors: GoalErrors };

/**
 * Confere os campos da meta. Na edição, `currentDeadline` permite manter um
 * prazo que já passou, para dar para corrigir só o nome ou o valor.
 */
export function validateGoal(
  fields: GoalFields,
  today: string,
  currentDeadline?: string,
): Result {
  const errors: GoalErrors = {};

  const name = fields.name.trim();
  if (!name) {
    errors.name = "Dê um nome para a meta.";
  } else if ([...name].length > MAX_NAME_LENGTH) {
    errors.name = `Use no máximo ${MAX_NAME_LENGTH} caracteres.`;
  }

  const targetCents = parseMoney(fields.target);
  if (!fields.target.trim()) {
    errors.target = "Informe quanto você quer juntar.";
  } else if (targetCents === null) {
    errors.target = "Digite um valor como 5.000,00.";
  } else if (targetCents === 0) {
    errors.target = "O valor precisa ser maior que zero.";
  } else if (targetCents > MAX_CENTS) {
    errors.target = "Esse valor é alto demais.";
  }

  if (!isValidDate(fields.deadline)) {
    errors.deadline = "Informe uma data válida.";
  } else if (fields.deadline <= today && fields.deadline !== currentDeadline) {
    errors.deadline = "Escolha uma data depois de hoje.";
  }

  if (targetCents === null || Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  return { ok: true, goal: { name, targetCents, deadline: fields.deadline } };
}
