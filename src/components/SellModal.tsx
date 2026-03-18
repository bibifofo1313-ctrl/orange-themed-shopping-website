import type { SellFormState } from "../types";

interface SellModalProps {
  conditions: SellFormState["condition"][];
  currentUserName: string | null;
  isOpen: boolean;
  onClose: () => void;
  onFieldChange: <K extends keyof SellFormState>(field: K, value: SellFormState[K]) => void;
  onSubmit: () => void;
  sellForm: SellFormState;
}

const productTypeOptions: Array<{ value: SellFormState["type"]; label: string }> = [
  { value: "blade", label: "עץ (Blade)" },
  { value: "rubber", label: "גומיה (Rubber)" },
  { value: "table", label: "שולחן" },
  { value: "shoes", label: "נעליים" },
  { value: "bag", label: "תיק ציוד" },
  { value: "accessories", label: "אביזרים" },
];

export function SellModal({
  conditions,
  currentUserName,
  isOpen,
  onClose,
  onFieldChange,
  onSubmit,
  sellForm,
}: SellModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <form
      className="sell-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="sell-form__grid">
        <label className="auth-field">
          <span>מותג</span>
          <input
            type="text"
            value={sellForm.brand}
            onChange={(event) => onFieldChange("brand", event.target.value)}
          />
        </label>

        <label className="auth-field">
          <span>כותרת המודעה</span>
          <input
            type="text"
            value={sellForm.title}
            onChange={(event) => onFieldChange("title", event.target.value)}
          />
        </label>

        <label className="auth-field">
          <span>סוג מוצר</span>
          <select
            value={sellForm.type}
            onChange={(event) => onFieldChange("type", event.target.value as SellFormState["type"])}
          >
            {productTypeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="auth-field">
          <span>מצב</span>
          <select
            value={sellForm.condition}
            onChange={(event) =>
              onFieldChange("condition", event.target.value as SellFormState["condition"])
            }
          >
            {conditions.map((condition) => (
              <option key={condition} value={condition}>
                {condition}
              </option>
            ))}
          </select>
        </label>

        <label className="auth-field">
          <span>מחיר מבוקש (₪)</span>
          <input
            inputMode="numeric"
            type="text"
            value={sellForm.price}
            onChange={(event) => onFieldChange("price", event.target.value.replace(/[^\d]/g, ""))}
          />
        </label>

        <div className="sell-form__seller-card">
          <p className="drawer__eyebrow">פרופיל מוכר</p>
          <strong>{currentUserName}</strong>
          <span>המודעה תופיע מיד בלוח עם תווית "חדש בזירה".</span>
        </div>
      </div>

      <label className="auth-field">
        <span>תיאור קצר</span>
        <textarea
          rows={5}
          value={sellForm.description}
          onChange={(event) => onFieldChange("description", event.target.value)}
        />
      </label>

      <div className="sell-form__notes">
        <div>
          <strong>מה מקבל הקונה?</strong>
          <p>פרטי ציוד, מחיר, מצב, ודאטה טכני ראשוני כדי להתחיל שיחה רצינית.</p>
        </div>
        <div>
          <strong>טיפ למוכרים</strong>
          <p>תיאור מדויק של משטח, ידית או עובי גומיה מעלה משמעותית את הסיכוי לפנייה.</p>
        </div>
      </div>

      <div className="sell-form__actions">
        <button className="button button--primary" type="submit">
          פרסם מודעה
        </button>
        <button className="button button--secondary" type="button" onClick={onClose}>
          ביטול
        </button>
      </div>
    </form>
  );
}
