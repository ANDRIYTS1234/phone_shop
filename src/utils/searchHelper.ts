export type SearchParamsUpdate = Record<string, string | null | undefined>;

// Повертає нові URLSearchParams з оновленими ключами.
// Порожнє значення / null / undefined видаляє ключ з URL.
export const getSearchWith = (
  currentParams: URLSearchParams,
  update: SearchParamsUpdate,
): URLSearchParams => {
  const params = new URLSearchParams(currentParams);

  Object.entries(update).forEach(([key, value]) => {
    if (value === null || value === undefined || value === '') {
      params.delete(key);
    } else {
      params.set(key, value);
    }
  });

  return params;
};
