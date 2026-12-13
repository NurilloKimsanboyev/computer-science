/** Dars sahifasi tayyorlanayotganda: sahifa tuzilishiga mos skelet (bosilgan zahoti ko'rinadi). */
export default function LessonLoading() {
  return (
    <div className="lsk" role="status" aria-live="polite" aria-label="Dars yuklanmoqda">
      <div className="lsk-b lsk-crumb" />
      <div className="lsk-b lsk-title" />
      <div className="lsk-row">
        <div className="lsk-b lsk-chip" />
        <div className="lsk-b lsk-chip" />
        <div className="lsk-b lsk-chip" />
      </div>
      <div className="lsk-b lsk-line" />
      <div className="lsk-b lsk-line short" />
      <div className="lsk-b lsk-card" />
      <div className="lsk-b lsk-line" />
      <div className="lsk-b lsk-line mid" />
      <div className="lsk-b lsk-card sm" />
      <span className="lsk-sr">Dars yuklanmoqda…</span>
    </div>
  );
}
