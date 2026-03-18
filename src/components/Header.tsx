import { Heart, Menu, Search, ShoppingCart, X } from "lucide-react";
import { useState } from "react";

interface HeaderProps {
  cartItemCount: number;
  currentUserName: string | null;
  favoriteCount: number;
  searchValue: string;
  onAuthClick: () => void;
  onCartClick: () => void;
  onFavoritesClick: () => void;
  onSearchChange: (value: string) => void;
}

const navLinks = [
  { label: "שוק", href: "#catalog" },
  { label: "פרסום מודעה", href: "#sell" },
  { label: "קהילה", href: "#community" }, // #community id is on the feature-strip section
  { label: "אודות", href: "#footer" },
];

export function Header({
  cartItemCount,
  currentUserName,
  favoriteCount,
  searchValue,
  onAuthClick,
  onCartClick,
  onFavoritesClick,
  onSearchChange,
}: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="top-strip">
        <div className="container top-strip__content">
          <p>TT Open Market היא פלטפורמת מסחר קהילתית לציוד טניס שולחן בישראל</p>
          <div className="top-strip__links" aria-label="קישורי קהילה">
            <a href="#new-arrivals">נכנס עכשיו</a>
            <a href="#sell">פרסום מודעה</a>
            <button className="text-button" type="button" onClick={onAuthClick}>
              {currentUserName ?? "התחברות/הרשמה"}
            </button>
          </div>
        </div>
      </div>

      <div className="container header-main">
        <a className="brand" href="#top" aria-label="TT Open Market">
          <span className="brand__mark" />
          <span className="brand__wordmark">TT Open Market</span>
        </a>

        <nav className="desktop-nav" aria-label="ניווט ראשי">
          {navLinks.map((item) => (
            <a key={item.label} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <button className="button button--secondary auth-trigger" type="button" onClick={onAuthClick}>
            {currentUserName ?? "התחברות/הרשמה"}
          </button>

          <label className="search-field" aria-label="חיפוש ציוד">
            <Search size={16} />
            <input
              type="search"
              placeholder="חיפוש לפי מותג, דגם או סוג ציוד"
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </label>

          <button className="icon-button" type="button" aria-label="מועדפים" onClick={onFavoritesClick}>
            <Heart size={18} />
            {favoriteCount > 0 ? <span className="icon-badge">{favoriteCount}</span> : null}
          </button>

          <button className="icon-button" type="button" aria-label="פתיחת סל פניות" onClick={onCartClick}>
            <ShoppingCart size={18} />
            {cartItemCount > 0 ? <span className="icon-badge">{cartItemCount}</span> : null}
          </button>

          <button
            className="icon-button mobile-menu-button"
            type="button"
            aria-expanded={isMenuOpen}
            aria-label="פתיחת תפריט"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            {isMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {isMenuOpen ? (
        <div className="mobile-menu">
          <div className="container mobile-menu__content">
            <button
              className="button button--secondary button--full mobile-auth-trigger"
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                onAuthClick();
              }}
            >
              {currentUserName ?? "התחברות/הרשמה"}
            </button>
            <label className="search-field search-field--mobile" aria-label="חיפוש ציוד">
              <Search size={16} />
              <input
                type="search"
                placeholder="חיפוש ציוד"
                value={searchValue}
                onChange={(event) => onSearchChange(event.target.value)}
              />
            </label>
            <nav aria-label="ניווט מובייל">
              {navLinks.map((item) => (
                <a key={item.label} href={item.href} onClick={() => setIsMenuOpen(false)}>
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      ) : null}
    </header>
  );
}
