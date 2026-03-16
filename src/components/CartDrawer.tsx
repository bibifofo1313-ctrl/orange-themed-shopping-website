import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import type { CartItem } from "../types";

interface CartDrawerProps {
  cartItems: CartItem[];
  isOpen: boolean;
  onClose: () => void;
  onRemoveItem: (productId: string) => void;
  onSubmitInquiry: () => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
}

export function CartDrawer({
  cartItems,
  isOpen,
  onClose,
  onRemoveItem,
  onSubmitInquiry,
  onUpdateQuantity,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) {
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
  }, [isOpen, onClose]);

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const formattedTotal = new Intl.NumberFormat("he-IL").format(totalPrice);

  return (
    <div className={isOpen ? "drawer drawer--open" : "drawer"} aria-hidden={!isOpen}>
      <button className="drawer__backdrop" type="button" aria-label="סגירת סל פניות" onClick={onClose} />
      <aside className="drawer__panel" aria-label="סל פניות" role="dialog" aria-modal="true">
        <div className="drawer__header">
          <div>
            <p className="drawer__eyebrow">סל פניות</p>
            <h2>{totalItems} פריטים בבדיקה</h2>
          </div>
          <button className="icon-button" type="button" aria-label="סגירת הסל" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {cartItems.length === 0 ? (
          <div className="drawer__empty">
            <div className="drawer__empty-icon">
              <ShoppingBag size={28} />
            </div>
            <h3>עדיין לא בחרת ציוד</h3>
            <p>הוסף פריטים כדי לרכז פניות למוכרים במקום אחד.</p>
            <button className="button button--primary" type="button" onClick={onClose}>
              חזרה לשוק
            </button>
          </div>
        ) : (
          <>
            <div className="drawer__items">
              {cartItems.map((item) => (
                <article className="cart-item" key={item.productId}>
                  <img src={item.images[0]} alt={`${item.brand} ${item.title}`} />
                  <div className="cart-item__content">
                    <div className="cart-item__topline">
                      <div>
                        <h3>
                          {item.brand} {item.title}
                        </h3>
                        <p>{item.type === "blade" ? "עץ" : "גומיה"} · {item.condition}</p>
                      </div>
                      <button
                        className="icon-button icon-button--danger"
                        type="button"
                        aria-label={`הסרת ${item.brand} ${item.title}`}
                        onClick={() => onRemoveItem(item.productId)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="cart-item__footer">
                      <strong>₪{new Intl.NumberFormat("he-IL").format(item.price)}</strong>
                      <div className="stepper">
                        <button
                          className="stepper__button"
                          type="button"
                          aria-label={`הפחתת כמות עבור ${item.brand} ${item.title}`}
                          onClick={() => onUpdateQuantity(item.productId, Math.max(0, item.quantity - 1))}
                        >
                          <Minus size={14} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          className="stepper__button"
                          type="button"
                          aria-label={`הגדלת כמות עבור ${item.brand} ${item.title}`}
                          onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="drawer__summary">
              <div className="summary-row">
                <span>שווי פניות</span>
                <strong>₪{formattedTotal}</strong>
              </div>
              <div className="summary-row">
                <span>אימות</span>
                <span>כלול בפלטפורמה</span>
              </div>
              <div className="summary-row summary-row--total">
                <span>סה"כ</span>
                <strong>₪{formattedTotal}</strong>
              </div>
              <button className="button button--primary button--full" type="button" onClick={onSubmitInquiry}>
                שליחת בקשת רכישה
              </button>
              <button className="button button--secondary button--full" type="button" onClick={onClose}>
                המשך עיון
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
