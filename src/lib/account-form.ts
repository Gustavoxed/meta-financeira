export type AccountMode = "sign-in" | "sign-up";

export type Credentials = { email: string; password: string };

export type CredentialErrors = Partial<Record<keyof Credentials, string>>;

export const MIN_PASSWORD_LENGTH = 8;

export function validateCredentials(
  fields: Credentials,
  mode: AccountMode,
):
  | { ok: true; credentials: Credentials }
  | { ok: false; errors: CredentialErrors } {
  const errors: CredentialErrors = {};

  const email = fields.email.trim();
  if (!email) {
    errors.email = "Digite seu e-mail.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Digite um e-mail válido, como nome@exemplo.com.";
  }

  const { password } = fields;
  if (!password) {
    errors.password = "Digite sua senha.";
  } else if (mode === "sign-up" && password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Use pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  }

  return Object.keys(errors).length > 0
    ? { ok: false, errors }
    : { ok: true, credentials: { email, password } };
}

/** Explica em linguagem simples uma recusa do serviço de contas. */
export function accountErrorMessage(code: string | undefined): string {
  switch (code) {
    case "invalid_credentials":
      return "E-mail ou senha incorretos.";
    case "email_exists":
    case "user_already_exists":
      return "Já existe uma conta com este e-mail. Entre com a sua senha.";
    case "email_address_invalid":
      return "Este e-mail não foi aceito. Confira o endereço.";
    case "weak_password":
      return "Esta senha é fácil de adivinhar. Escolha outra.";
    case "over_request_rate_limit":
      return "Muitas tentativas seguidas. Aguarde alguns minutos.";
    default:
      return "Não foi possível concluir. Verifique sua conexão e tente de novo.";
  }
}
