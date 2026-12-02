import styles from './ErrorMessage.module.scss';

interface Props {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorMessage = ({
  title = 'Something went wrong',
  message = 'Please check your internet connection and try again.',
  onRetry,
}: Props) => (
  <div className={styles.error} role="alert">
    <h2 className={styles.error__title}>{title}</h2>
    <p className={styles.error__text}>{message}</p>

    {onRetry && (
      <button type="button" className={styles.error__button} onClick={onRetry}>
        Try again
      </button>
    )}
  </div>
);
