import { useEffect, useRef, useState } from 'react';
import { useDebounce } from '../../hooks/useDebounce';
import styles from '../Select/Select.module.scss';

interface Props {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'search' | 'number';
  placeholder?: string;
  delay?: number;
}

// Поле, яке одразу показує введений текст, але повідомляє батька
// (наприклад, записує в URL і запускає фільтрацію) лише після паузи.
export const DebouncedInput = ({
  id,
  label,
  value,
  onChange,
  type = 'search',
  placeholder,
  delay = 300,
}: Props) => {
  const [text, setText] = useState(value);
  const debouncedText = useDebounce(text, delay);

  // Зберігаємо актуальні value/onChange без перезапуску ефекту нижче
  const latest = useRef({ value, onChange });

  latest.current = { value, onChange };

  // Зовнішня зміна (кнопка "Reset", кнопка "Назад" у браузері)
  useEffect(() => {
    setText(value);
  }, [value]);

  useEffect(() => {
    if (debouncedText !== latest.current.value) {
      latest.current.onChange(debouncedText);
    }
  }, [debouncedText]);

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.field__label}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        min={type === 'number' ? 0 : undefined}
        value={text}
        placeholder={placeholder}
        onChange={event => setText(event.target.value)}
        className={styles.field__input}
      />
    </div>
  );
};
