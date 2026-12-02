import styles from './Select.module.scss';

export interface SelectOption {
  value: string;
  label: string;
}

interface Props {
  id: string;
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
}

export const Select = ({ id, label, value, options, onChange }: Props) => (
  <div className={styles.field}>
    <label htmlFor={id} className={styles.field__label}>
      {label}
    </label>
    <select
      id={id}
      value={value}
      onChange={event => onChange(event.target.value)}
      className={styles.field__select}
    >
      {options.map(option => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </div>
);
