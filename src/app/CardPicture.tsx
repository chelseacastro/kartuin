import Image from 'next/image';
import styles from './kartuin.module.css';

/** The bank's own picture of the card. Files are public/cards/<card id>.webp. */
export default function CardPicture({ id, width }: { id: string; width: number }) {
  return (
    <span className={styles.picture}>
      <Image src={`/cards/${id}.webp`} alt="" fill sizes={`${width}px`} loading="eager" draggable={false} />
    </span>
  );
}
