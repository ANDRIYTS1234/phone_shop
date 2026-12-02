// Повертає шлях до файлу з папки public з урахуванням base:
// локально це "/", на GitHub Pages — "/phone_shop/" (homepage у package.json).
export const getImageUrl = (path?: string) => {
  if (!path) {
    return '';
  }

  const cleanPath = path.startsWith('/') ? path.slice(1) : path;

  return `${import.meta.env.BASE_URL}${cleanPath}`;
};
