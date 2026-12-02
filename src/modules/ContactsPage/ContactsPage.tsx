import { Breadcrumbs } from '../../components/Breadcrumbs/Breadcrumbs';
import styles from './ContactsPage.module.scss';

// Розташування магазину (центр Києва). Змініть на свою адресу за потреби.
const STORE = {
  address: 'Khreshchatyk St, 22, Kyiv, Ukraine',
  phone: '+380 44 000 00 00',
  email: 'support@nicegadgets.store',
  hours: 'Mon–Sun, 10:00–21:00',
  lat: 50.4475,
  lng: 30.5225,
};

const DELTA = 0.006;
const bbox = [
  STORE.lng - DELTA,
  STORE.lat - DELTA / 2,
  STORE.lng + DELTA,
  STORE.lat + DELTA / 2,
].join(',');

const MAP_EMBED_URL = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${STORE.lat},${STORE.lng}`;
const MAP_LINK_URL = `https://www.openstreetmap.org/?mlat=${STORE.lat}&mlon=${STORE.lng}#map=17/${STORE.lat}/${STORE.lng}`;

export const ContactsPage = () => {
  return (
    <div className={styles.page}>
      <Breadcrumbs category="contacts" />

      <h1 className={styles.page__title}>Contacts</h1>

      <div className={styles.page__content}>
        <ul className={styles.info}>
          <li className={styles.info__item}>
            <span className={styles.info__label}>Address</span>
            <span className={styles.info__value}>{STORE.address}</span>
          </li>
          <li className={styles.info__item}>
            <span className={styles.info__label}>Phone</span>
            <a
              href={`tel:${STORE.phone.replace(/\s/g, '')}`}
              className={styles.info__value}
            >
              {STORE.phone}
            </a>
          </li>
          <li className={styles.info__item}>
            <span className={styles.info__label}>Email</span>
            <a href={`mailto:${STORE.email}`} className={styles.info__value}>
              {STORE.email}
            </a>
          </li>
          <li className={styles.info__item}>
            <span className={styles.info__label}>Working hours</span>
            <span className={styles.info__value}>{STORE.hours}</span>
          </li>
        </ul>

        <div className={styles.map}>
          <iframe
            title="Nice Gadgets store location"
            src={MAP_EMBED_URL}
            className={styles.map__frame}
            loading="lazy"
          />
          <a
            href={MAP_LINK_URL}
            target="_blank"
            rel="noreferrer"
            className={styles.map__link}
          >
            Open larger map
          </a>
        </div>
      </div>
    </div>
  );
};
