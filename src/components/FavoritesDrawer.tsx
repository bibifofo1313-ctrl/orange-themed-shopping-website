import { Heart, ShoppingCart, X } from "lucide-react";
import { useEffect } from "react";
import type { Product } from "../types";

interface FavoritesDrawerProps {
  favoriteProducts: Product[];
  isOpen: boolean;
  onAddToCart: (product: Product) => void;
  onClose: () => void;
  onRemoveFavorite: (productId: string) => void;
}

export function FavoritesDrawer({
  favoriteProducts,
  isOpen,
  onAddToCart,
  onClose,
  onRemoveFavorite,
}: FavoritesDrawerProps) {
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

  return (
    <div className={isOpen ? "drawer drawer--open" : "drawer"} aria-hidden={!isOpen}>
      <button className="drawer__backdrop" type="button" aria-label="סגירת מועדפים" onClick={onClose} />
      <aside className="drawer__panel drawer__panel--right" aria-label="מועדפים">
        <div className="drawer__header">
          <div>
            <p className="drawer__eyebrow">רשימת מעקב</p>
            <h2>{favoriteProducts.length} פריטים שמורים</h2>
          </div>
          <button className="icon-button" type="button" aria-label="סגירת מועדפים" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {favoriteProducts.length === 0 ? (
          <div className="drawer__empty">
            <div className="drawer__empty-icon">
              <Heart size={28} />
            </div>
            <h3>עדיין לא שמרת פריטים</h3>
            <p>שמור עצים וגומיות שמעניינים אותך, וחזור אליהם מכל מקום באתר.</p>
            <button className="button button--primary" type="button" onClick={onClose}>
              חזרה ללוח המודעות
            </button>
          </div>
        ) : (
          <div className="favorites-list">
            {favoriteProducts.map((product) => (
              <article className="favorite-item" key={product.productId}>
                <img src={product.images[0]} alt={`${product.brand} ${product.title}`} />
                <div className="favorite-item__content">
                  <div>
                    <p className="product-card__category">{product.brand}</p>
                    <h3>{product.title}</h3>
                    <p>{product.description}</p>
                  </div>

                  <div className="favorite-item__footer">
                    <strong>₪{new Intl.NumberFormat("he-IL").format(product.price)}</strong>
                    <div className="favorite-item__actions">
                      <button
                        className="button button--primary"
                        type="button"
                        onClick={() => onAddToCart(product)}
                      >
                        <ShoppingCart size={16} />
                        שלח פנייה
                      </button>
                      <button
                        className="button button--secondary"
                        type="button"
                        onClick={() => onRemoveFavorite(product.productId)}
                      >
                        הסר
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}
