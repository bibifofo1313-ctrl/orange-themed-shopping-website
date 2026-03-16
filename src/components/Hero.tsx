import { heroImage } from "../data/products";

export function Hero() {
  return (
    <section className="hero" id="top">
      <div className="container hero__layout">
        <div className="hero__copy">
          <p className="hero__eyebrow">TT Open Market</p>
          <h1>
            פלטפורמת המסחר
            <span>לציוד טניס שולחן</span>
          </h1>
          <p className="hero__summary">
            כמו יד שנייה לפינג פונג, רק מדויק יותר. מעלים מודעות, פותחים חשבון, יוצרים קשר
            עם מוכרים ורוכשים ציוד מקצועי של שחקנים אחרים מכל רחבי ישראל.
          </p>
          <div className="hero__actions">
            <a className="button button--primary" href="#catalog">
              לחיפוש ציוד
            </a>
            <a className="button button--secondary" href="#sell">
              פרסום מודעה
            </a>
          </div>
        </div>

        <div className="hero__visual" aria-hidden="true">
          <div className="hero__image-shell">
            <img src={heroImage} alt="שחקן טניס שולחן בפעולה" />
          </div>
          <div className="hero__glow hero__glow--large" />
          <div className="hero__glow hero__glow--small" />
        </div>
      </div>
    </section>
  );
}
