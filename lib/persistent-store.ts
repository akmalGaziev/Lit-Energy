/**
 * Крошечный внешний стор поверх localStorage.
 *
 * Нужен, чтобы React читал данные через useSyncExternalStore, а не через
 * связку useState + useEffect: так нет каскадных ререндеров при гидратации
 * и нет расхождения разметки сервера и клиента — на сервере отдаётся
 * серверный снимок, на клиенте настоящее содержимое хранилища.
 *
 * Заодно это готовая точка подмены: под тем же интерфейсом может оказаться
 * не localStorage, а запрос к API.
 */
export interface PersistentStore<T> {
  /** Снимок для клиента. Ссылка стабильна, пока данные не менялись. */
  getSnapshot(): T;
  /** Снимок для SSR и первого рендера. */
  getServerSnapshot(): T;
  set(next: T | ((prev: T) => T)): void;
  subscribe(listener: () => void): () => void;
}

/**
 * Тот же интерфейс, но без записи на диск — для эфемерного состояния
 * (текст ошибки ввода, счётчик анимаций), которое незачем переживать
 * перезагрузку страницы.
 */
export function createMemoryStore<T>(initial: T): PersistentStore<T> {
  const listeners = new Set<() => void>();
  let value = initial;

  return {
    getSnapshot: () => value,
    getServerSnapshot: () => initial,
    set(next) {
      value = typeof next === "function" ? (next as (p: T) => T)(value) : next;
      for (const listener of listeners) listener();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener) as unknown as void;
    },
  };
}

export function createPersistentStore<T>({
  key,
  fallback,
  parse,
}: {
  /** Ключ в localStorage. */
  key: string;
  /** Значение, когда в хранилище пусто или лежит мусор. */
  fallback: T;
  /** Разбор и починка сохранённого значения. */
  parse: (raw: unknown) => T | null;
}): PersistentStore<T> {
  const listeners = new Set<() => void>();

  // Кэш снимка: useSyncExternalStore требует стабильной ссылки между
  // вызовами, иначе React уходит в бесконечный ререндер.
  let cache: T | null = null;
  let hydrated = false;

  const read = (): T => {
    if (typeof window === "undefined") return fallback;
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return parse(JSON.parse(raw)) ?? fallback;
    } catch {
      return fallback;
    }
  };

  const write = (value: T) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Приватный режим или переполненная квота: данные живут в памяти вкладки.
    }
  };

  const emit = () => {
    for (const listener of listeners) listener();
  };

  return {
    getSnapshot() {
      if (!hydrated) {
        cache = read();
        hydrated = true;
      }
      return cache as T;
    },

    getServerSnapshot() {
      return fallback;
    },

    set(next) {
      const prev = this.getSnapshot();
      const value =
        typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      cache = value;
      hydrated = true;
      write(value);
      emit();
    },

    subscribe(listener) {
      listeners.add(listener);

      // Изменения из соседней вкладки подхватываем без перезагрузки.
      const onStorage = (event: StorageEvent) => {
        if (event.key !== key) return;
        cache = read();
        hydrated = true;
        emit();
      };
      if (listeners.size === 1 && typeof window !== "undefined") {
        window.addEventListener("storage", onStorage);
      }

      return () => {
        listeners.delete(listener);
        if (typeof window !== "undefined") {
          window.removeEventListener("storage", onStorage);
        }
      };
    },
  };
}
