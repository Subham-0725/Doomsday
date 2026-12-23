import styles from "./DeadpoolAnnotations.module.css";

export default function DeadpoolAnnotations({ message }) {
  if (!message) return null;

  return (
    <div aria-hidden="true" className={styles.layer}>
      {/* Single contextual torn-paper note at any given moment */}
      <div key={message} className={styles.tapeNote}>
        <span>{message}</span>
      </div>
    </div>
  );
}
