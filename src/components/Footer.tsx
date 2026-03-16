import { Mail, MapPin, Phone } from "lucide-react";

type LegalDocType = "cookies" | "privacy" | "terms";

interface FooterProps {
  isNewsletterSubscribed: boolean;
  newsletterEmail: string;
  onLegalClick: (doc: LegalDocType) => void;
  onNewsletterEmailChange: (value: string) => void;
  onNewsletterSubmit: () => void;
}

export function Footer({
  isNewsletterSubscribed,
  newsletterEmail,
  onLegalClick,
  onNewsletterEmailChange,
  onNewsletterSubmit,
}: FooterProps) {
  return (
    <footer className="site-footer" id="footer">
      <div className="container footer-grid">
        <section>
          <h2>TT Open Market</h2>
          <p>
            לוח מסחר קהילתי לציוד טניס שולחן. האתר מחבר בין שחקנים שרוצים למכור, לקנות
            ולפרסם ציוד מקצועי חדש או יד שנייה.
          </p>
        </section>

        <section>
          <h3>ניווט מהיר</h3>
          <a href="#catalog">שוק</a>
          <a href="#sell">פרסום מודעה</a>
          <a href="#community">קהילה</a>
          <a href="#footer">אודות</a>
          <a href="#new-arrivals">חדש בזירה</a>
          <a href="#sale">בחירות מומלצות</a>
        </section>

        <section>
          <h3>קטגוריות</h3>
          <a href="#catalog">עצים</a>
          <a href="#catalog">גומיות</a>
          <a href="#catalog">ציוד תחרותי</a>
          <a href="#catalog">יד שנייה</a>
          <a href="#catalog">חדש מהקופסה</a>
          <a href="#catalog">ציוד מאומת</a>
        </section>

        <section>
          <h3>צור קשר</h3>
          <p className="footer-contact">
            <Mail size={16} />
            <span>team@ttopenmarket.co.il</span>
          </p>
          <p className="footer-contact">
            <Phone size={16} />
            <span>03-555-2026</span>
          </p>
          <p className="footer-contact">
            <MapPin size={16} />
            <span>תל אביב, ישראל</span>
          </p>

          <form
            className="newsletter"
            onSubmit={(event) => {
              event.preventDefault();
              onNewsletterSubmit();
            }}
          >
            <label htmlFor="newsletter-email">קבל עדכוני ציוד</label>
            <div className="newsletter__row">
              <input
                id="newsletter-email"
                type="email"
                placeholder="כתובת אימייל"
                value={newsletterEmail}
                onChange={(event) => onNewsletterEmailChange(event.target.value)}
              />
              <button className="button button--primary" type="submit">
                {isNewsletterSubscribed ? "עודכן" : "הצטרפות"}
              </button>
            </div>
            <p className="newsletter__status" aria-live="polite">
              {isNewsletterSubscribed
                ? "העדכונים שלך פעילים. תקבל מייל כשעולים פריטים חדשים לשוק."
                : "מייל אחד בשבוע עם ציוד חדש, ירידות מחיר ובחירות מומלצות."}
            </p>
          </form>
        </section>
      </div>

      <div className="container footer-bottom">
        <p>© 2026 TT Open Market. כל הזכויות שמורות.</p>
        <div>
          <button className="footer-link-button" type="button" onClick={() => onLegalClick("privacy")}>
            מדיניות פרטיות
          </button>
          <button className="footer-link-button" type="button" onClick={() => onLegalClick("terms")}>
            תנאי שימוש
          </button>
          <button className="footer-link-button" type="button" onClick={() => onLegalClick("cookies")}>
            מדיניות עוגיות
          </button>
        </div>
      </div>
    </footer>
  );
}
