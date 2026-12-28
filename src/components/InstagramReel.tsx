import styles from "./reel.module.css";

/** A post shown with Instagram's own player, so a link is all it needs. */
export default function InstagramReel({ link, label, className = "" }: { link: string; label: string; className?: string }) {
  return (
    <div className={`${styles.reel} ${styles.instagram} ${className}`}>
      <iframe src={`${link}embed/`} title={label} loading="lazy" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
    </div>
  );
}
