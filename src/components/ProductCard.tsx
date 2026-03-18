import { Heart, ShoppingCart, User } from "lucide-react";
import type { Product } from "../types";

interface ProductCardProps {
  isFavorite: boolean;
  onAddToCart: (product: Product) => void;
  onToggleFavorite: (productId: string) => void;
  product: Product;
}

function relativeDate(dateStr: string): string {
  const listed = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - listed.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "היום";
  if (diffDays === 1) return "אתמול";
  if (diffDays < 7) return `לפני ${diffDays} ימים`;
  if (diffDays < 14) return "לפני שבוע";
  if (diffDays < 30) return `לפני ${Math.floor(diffDays / 7)} שבועות`;
  return `לפני ${Math.floor(diffDays / 30)} חודשים`;
}

export function ProductCard({
  isFavorite,
  onAddToCart,
  onToggleFavorite,
  product,
}: ProductCardProps) {
  const discountPercentage = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;
  const typeLabel = product.type === "blade" ? "עץ" : "גומי";
  const formattedPrice = new Intl.NumberFormat("he-IL").format(product.price);
  const formattedOriginalPrice = product.originalPrice
    ? new Intl.NumberFormat("he-IL").format(product.originalPrice)
    : null;

  return (
    <article className="product-card">
      <div className="product-card__image">
        <img src={product.images[0]} alt={`${product.brand} ${product.title}`} />
        <div className="product-card__badges">
          <span className="badge badge--primary">{typeLabel}</span>
          <span className="badge badge--secondary">{product.condition}</span>
          {product.isFeaturedDeal && discountPercentage > 0 ? (
            <span className="badge badge--sale">-{discountPercentage}%</span>
          ) : null}
        </div>
        <button
          className={isFavorite ? "favorite-button favorite-button--active" : "favorite-button"}
          type="button"
          aria-label={isFavorite ? "הסרה מהמועדפים" : "שמירה למועדפים"}
          onClick={() => onToggleFavorite(product.productId)}
        >
          <Heart size={16} />
        </button>
        <button className="quick-cart-button" type="button" onClick={() => onAddToCart(product)}>
          <ShoppingCart size={16} />
          שלח פנייה
        </button>
      </div>

      <div className="product-card__body">
        <p className="product-card__category">{product.brand}</p>
        <h3>{product.title}</h3>
        <p className="product-card__description">{product.description}</p>

        <div className="stats-row" aria-label="נתונים טכניים">
          <div className="stat-chip">
            <span>מהירות</span>
            <strong>{product.stats.speed}<small>/10</small></strong>
          </div>
          <div className="stat-chip">
            <span>סיבוב</span>
            <strong>{product.stats.spin}<small>/10</small></strong>
          </div>
          <div className="stat-chip">
            <span>שליטה</span>
            <strong>{product.stats.control}<small>/10</small></strong>
          </div>
        </div>

        <div className="price-row">
          <strong>₪{formattedPrice}</strong>
          {formattedOriginalPrice && product.originalPrice && product.originalPrice > product.price ? (
            <span>₪{formattedOriginalPrice}</span>
          ) : null}
        </div>

        <div className="product-card__meta">
          {product.sellerName ? (
            <span className="product-card__seller">
              <User size={12} />
              {product.sellerName}
            </span>
          ) : null}
          <span className="product-card__date">{relativeDate(product.listedAt)}</span>
        </div>
      </div>
    </article>
  );
}
