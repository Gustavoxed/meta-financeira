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

/** Converte 2027-12-01 em 01/12/2027. */
export function formatDate(date: string): string {
  return date.split("-").reverse().join("/");
}
