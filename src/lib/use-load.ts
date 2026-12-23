import { useCallback, useEffect, useState } from "react";

export type LoadState<T> =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; data: T };

/**
 * Carrega dados ao exibir a tela.
 * `retry` tenta de novo depois de uma falha; `refresh` atualiza os dados sem
 * esconder os que já estão na tela.
 * `load` precisa ser estável entre renderizações.
 */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<LoadState<T>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    load().then(
      (data) => active && setState({ status: "ready", data }),
      () => active && setState({ status: "error" }),
    );
    return () => {
      active = false;
    };
  }, [load, attempt]);

  const refresh = useCallback(() => setAttempt((current) => current + 1), []);
  const retry = useCallback(() => {
    setState({ status: "loading" });
    refresh();
  }, [refresh]);

  return { state, retry, refresh };
}
