import { X } from "lucide-react";
import { useEffect } from "react";
import type { AuthState } from "../types";

interface AuthModalProps {
  authState: AuthState;
  onClose: () => void;
  onModeChange: (mode: AuthState["mode"]) => void;
  onFieldChange: (field: "name" | "identifier" | "password", value: string) => void;
  onSubmit: () => void;
  onGoogleSignIn: () => void;
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" className="auth-google-button__icon" viewBox="0 0 24 24">
      <path
        d="M21.8 12.23c0-.76-.07-1.49-.2-2.2H12v4.16h5.49a4.7 4.7 0 0 1-2.04 3.09v2.57h3.3c1.93-1.77 3.05-4.38 3.05-7.62Z"
        fill="#4285F4"
      />
      <path
        d="M12 22c2.76 0 5.08-.92 6.77-2.49l-3.3-2.57c-.92.62-2.09.99-3.47.99-2.67 0-4.94-1.8-5.74-4.22H2.86v2.65A10.23 10.23 0 0 0 12 22Z"
        fill="#34A853"
      />
      <path
        d="M6.26 13.71a6.16 6.16 0 0 1 0-3.41V7.65H2.86a10.01 10.01 0 0 0 0 8.71l3.4-2.65Z"
        fill="#FBBC05"
      />
      <path
        d="M12 6.07c1.5 0 2.85.52 3.91 1.54l2.93-2.93C17.07 3.03 14.75 2 12 2a10.23 10.23 0 0 0-9.14 5.65l3.4 2.65c.8-2.42 3.07-4.23 5.74-4.23Z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function AuthModal({
  authState,
  onClose,
  onModeChange,
  onFieldChange,
  onSubmit,
  onGoogleSignIn,
}: AuthModalProps) {
  useEffect(() => {
    if (!authState.isOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [authState.isOpen, onClose]);

  if (!authState.isOpen) {
    return null;
  }

  const isRegister = authState.mode === "register";

  return (
    <div className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
      <button className="auth-modal__backdrop" type="button" aria-label="סגירת החלון" onClick={onClose} />
      <div className="auth-modal__panel">
        <div className="auth-modal__header">
          <div>
            <p className="drawer__eyebrow">אזור אישי</p>
            <h2 id="auth-modal-title">{isRegister ? "פתיחת חשבון מוכר" : "התחברות למערכת"}</h2>
          </div>
          <button className="icon-button" type="button" aria-label="סגירה" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="auth-tabs" aria-label="בחירת מצב התחברות">
          <button
            className={isRegister ? "sort-pill" : "sort-pill sort-pill--active"}
            type="button"
            onClick={() => onModeChange("login")}
          >
            התחברות
          </button>
          <button
            className={isRegister ? "sort-pill sort-pill--active" : "sort-pill"}
            type="button"
            onClick={() => onModeChange("register")}
          >
            הרשמה
          </button>
        </div>

        <div className="auth-form">
          <button className="auth-google-button" type="button" onClick={onGoogleSignIn}>
            <GoogleIcon />
            <span>{isRegister ? "הרשמה עם Google" : "המשך עם Google"}</span>
          </button>

          <p className="auth-note">Google הוא אופציה נוספת. אפשר להמשיך גם עם שם משתמש, אימייל וסיסמה.</p>

          <div className="auth-divider" aria-hidden="true">
            <span>או</span>
          </div>

          <form
            className="auth-form__manual"
            onSubmit={(event) => {
              event.preventDefault();
              onSubmit();
            }}
          >
            {isRegister ? (
              <label className="auth-field">
                <span>שם מלא</span>
                <input
                  type="text"
                  value={authState.name}
                  onChange={(event) => onFieldChange("name", event.target.value)}
                />
              </label>
            ) : null}

            <label className="auth-field">
              <span>{isRegister ? "שם משתמש" : "אימייל או שם משתמש"}</span>
              <input
                type="text"
                autoCapitalize="none"
                autoCorrect="off"
                value={authState.identifier}
                onChange={(event) => onFieldChange("identifier", event.target.value)}
              />
            </label>

            <label className="auth-field">
              <span>סיסמה</span>
              <input
                type="password"
                value={authState.password}
                onChange={(event) => onFieldChange("password", event.target.value)}
              />
            </label>

            <button className="button button--primary button--full" type="submit">
              {isRegister ? "יצירת חשבון" : "כניסה לזירה"}
            </button>
          </form>

          <button className="button button--secondary button--full" type="button" onClick={onClose}>
            המשך כאורח
          </button>
        </div>
      </div>
    </div>
  );
}
