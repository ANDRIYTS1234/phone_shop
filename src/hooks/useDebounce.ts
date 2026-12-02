import { useEffect, useState } from 'react';

// Повертає значення із затримкою: поки користувач друкує,
// важка логіка (фільтрація, запис в URL) не виконується на кожну літеру.
export const useDebounce = <T>(value: T, delay = 300): T => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timerId = window.setTimeout(() => setDebouncedValue(value), delay);

    return () => window.clearTimeout(timerId);
  }, [value, delay]);

  return debouncedValue;
};
