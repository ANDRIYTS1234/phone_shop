import { DependencyList, useCallback, useEffect, useState } from 'react';

interface FetchState<T> {
  data: T | null;
  isLoading: boolean;
  error: Error | null;
  retry: () => void;
}

// Завантажує дані, віддає стан loading/error і функцію retry.
// Відповіді застарілих запитів (після зміни deps або розмонтування) ігноруються.
export const useFetch = <T>(
  fetcher: () => Promise<T>,
  deps: DependencyList,
): FetchState<T> => {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => setAttempt(prev => prev + 1), []);

  useEffect(() => {
    let isCancelled = false;

    setIsLoading(true);
    setError(null);

    fetcher()
      .then(result => {
        if (!isCancelled) {
          setData(result);
        }
      })
      .catch((err: unknown) => {
        if (!isCancelled) {
          setData(null);
          setError(err instanceof Error ? err : new Error(String(err)));
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
    // fetcher залежить лише від deps, які передає викликаючий код
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  return { data, isLoading, error, retry };
};
