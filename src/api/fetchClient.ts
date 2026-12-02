// Відносний шлях працює і локально, і на GitHub Pages (/phone_shop/)
const BASE_URL = './api';

// Окремий тип помилки, щоб сторінки відрізняли "не знайдено" від "немає мережі"
export class NotFoundError extends Error {
  constructor(message = 'Not found') {
    super(message);
    this.name = 'NotFoundError';
  }
}

export const client = {
  // Дженерик <T> означає, що функція поверне дані того типу, який ми попросимо
  async get<T>(url: string): Promise<T> {
    const response = await fetch(`${BASE_URL}${url}`);

    if (response.status === 404) {
      throw new NotFoundError(`Resource not found: ${url}`);
    }

    if (!response.ok) {
      throw new Error(`Request failed (${response.status}): ${url}`);
    }

    return response.json() as Promise<T>;
  },
};
