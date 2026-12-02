import styles from './Loader.module.scss';

export const Loader = () => (
  <div className={styles.loader} role="status" aria-live="polite">
    <span className={styles.loader__spinner} />
    <span className={styles.loader__text}>Loading...</span>
  </div>
);
