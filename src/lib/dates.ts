// Datas sem horário são tratadas como texto AAAA-MM-DD, para que o fuso
// horário não mude o dia.

/** Dia de hoje no fuso da pessoa. */
export function today(now = new Date()): string {
  const year = String(now.getFullYear()).padStart(4, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isValidDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date);
}

const DAY_IN_MS = 24 * 60 * 60 * 1000;

/** Converte a data em um número de dias, para calcular distâncias. */
export function toDayNumber(date: string): number {
  return Date.parse(`${date}T00:00:00Z`) / DAY_IN_MS;
}

export function fromDayNumber(day: number): string {
  return new Date(day * DAY_IN_MS).toISOString().slice(0, 10);
}

/** Soma meses a um mês no formato AAAA-MM. */
export function addMonths(month: string, amount: number): string {
  const [year, number] = month.split("-").map(Number);
  return new Date(Date.UTC(year, number - 1 + amount, 1))
    .toISOString()
    .slice(0, 7);
}

/**
 * Soma meses a uma data no formato AAAA-MM-DD. Se o mês não tem aquele dia,
 * usa o último: 31/01 mais um mês vira 28/02.
 */
export function addMonthsToDate(date: string, amount: number): string {
  const month = addMonths(date.slice(0, 7), amount);
  const lastDay = fromDayNumber(toDayNumber(`${addMonths(month, 1)}-01`) - 1);
  const sameDay = `${month}-${date.slice(8)}`;
  return sameDay < lastDay ? sameDay : lastDay;
}

/** Converte 2026-12 em "dezembro de 2026". */
export function formatMonth(month: string): string {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Converte 2027-12-01 em 01/12/2027. */
export function formatDate(date: string): string {
  return date.split("-").reverse().join("/");
}

/**
 * Data da movimentação com o horário em que foi registrada, no fuso da pessoa.
 * Se o registro foi feito em outro dia, mostra as duas datas.
 */
export function formatRecordedAt(date: string, recordedAt: string): string {
  const recorded = new Date(recordedAt);
  const time = recorded.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const recordedDate = today(recorded);
  return recordedDate === date
    ? `${formatDate(date)} às ${time}`
    : `${formatDate(date)}, registrado em ${formatDate(recordedDate)} às ${time}`;
}
