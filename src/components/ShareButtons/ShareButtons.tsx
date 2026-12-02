import { useEffect, useState } from 'react';
import styles from './ShareButtons.module.scss';

interface Props {
  title: string;
  text: string;
  // За замовчуванням ділимось поточною сторінкою
  url?: string;
}

type CopyStatus = 'idle' | 'copied' | 'error';

const getShareLinks = (url: string, text: string) => {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(text);

  return [
    { name: 'Telegram', href: `https://t.me/share/url?url=${u}&text=${t}` },
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    },
    { name: 'X', href: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
    { name: 'Viber', href: `viber://forward?text=${t}%20${u}` },
  ];
};

export const ShareButtons = ({ title, text, url }: Props) => {
  const shareUrl = url || window.location.href;
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');
  const canUseNativeShare = typeof navigator.share === 'function';

  // Повертаємо підпис кнопки "Copy link" через 2 секунди
  useEffect(() => {
    if (copyStatus === 'idle') {
      return undefined;
    }

    const timerId = window.setTimeout(() => setCopyStatus('idle'), 2000);

    return () => window.clearTimeout(timerId);
  }, [copyStatus]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('error');
    }
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({ title, text, url: shareUrl });
    } catch (error) {
      // AbortError — користувач просто закрив меню "Поділитися"
      if (error instanceof Error && error.name !== 'AbortError') {
        setCopyStatus('error');
      }
    }
  };

  const copyLabel = {
    idle: 'Copy link',
    copied: 'Copied!',
    error: 'Failed to share',
  }[copyStatus];

  return (
    <div className={styles.share}>
      <span className={styles.share__label}>Share</span>

      <div className={styles.share__list}>
        {canUseNativeShare && (
          <button
            type="button"
            className={styles.share__button}
            onClick={handleNativeShare}
          >
            Share...
          </button>
        )}

        {getShareLinks(shareUrl, text).map(link => (
          <a
            key={link.name}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.share__button}
            aria-label={`Share on ${link.name}`}
          >
            {link.name}
          </a>
        ))}

        <button
          type="button"
          className={styles.share__button}
          onClick={handleCopy}
          aria-live="polite"
        >
          {copyLabel}
        </button>
      </div>
    </div>
  );
};
