type LoadErrorProps = { message: string; onRetry: () => void };

export function LoadError({ message, onRetry }: LoadErrorProps) {
  return (
    <div role="alert" className="mt-8">
      <p>{message} Verifique sua conexão.</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 font-semibold text-brand underline underline-offset-4"
      >
        Tentar de novo
      </button>
    </div>
  );
}
