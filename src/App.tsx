import type { Session } from "@supabase/supabase-js";
import { startTransition, useDeferredValue, useEffect, useMemo, useState } from "react";
import { DottedSurface } from "@/components/ui/dotted-surface";
import { AuthModal } from "./components/AuthModal";
import { CartDrawer } from "./components/CartDrawer";
import { FavoritesDrawer } from "./components/FavoritesDrawer";
import { FeatureHighlights } from "./components/FeatureHighlights";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { InfoModal } from "./components/InfoModal";
import { ProductCard } from "./components/ProductCard";
import { ProductFilters } from "./components/ProductFilters";
import { SellModal } from "./components/SellModal";
import { StatusToast } from "./components/StatusToast";
import { marketplaceFeatures } from "./data/products";
import {
  buildSyntheticEmail,
  buildUsersFromProducts,
  defaultConditionLabels,
  ensureCurrentProfile,
  fetchCurrentProfile,
  fetchFavoriteIds,
  fetchMarketplaceProducts,
  getAuthErrorMessage,
  getErrorMessage,
  normalizeIdentifier,
  normalizeUsername,
  productImageFallback,
  resolveLoginEmail,
  toDatabaseCondition,
} from "./lib/marketplace";
import { supabase } from "./lib/supabase";
import type {
  AuthState,
  CartItem,
  CurrentProfile,
  FilterState,
  MarketplaceState,
  Product,
  SellFormState,
} from "./types";

type LegalDocType = "cookies" | "privacy" | "terms";
type PendingAction = "sell" | null;
const oauthProviderStorageKey = "tt-open-market.oauth-provider";
type AuthSettings = {
  external?: {
    google?: boolean;
  };
};
type InfoDialogState =
  | {
    type: "checkout";
    items: number;
    total: number;
    userName: string | null;
  }
  | {
    type: "legal";
    doc: LegalDocType;
  }
  | {
    type: "sell-guide";
  }
  | null;

const defaultPriceBounds: [number, number] = [0, 2000];
const supabaseAuthSettingsUrl = `${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const initialFilters: FilterState = {
  brands: [],
  conditions: [],
  priceRange: defaultPriceBounds,
  query: "",
  sortBy: "featured",
};

const initialAuthState: AuthState = {
  isOpen: false,
  mode: "login",
  name: "",
  identifier: "",
  password: "",
};

const initialSellForm: SellFormState = {
  brand: "Butterfly",
  title: "",
  type: "blade",
  condition: defaultConditionLabels[1] ?? defaultConditionLabels[0],
  price: "",
  description: "",
};

const legalDocuments: Record<
  LegalDocType,
  { eyebrow: string; title: string; sections: Array<{ heading: string; items: string[] }> }
> = {
  privacy: {
    eyebrow: "Legal",
    title: "מדיניות פרטיות",
    sections: [
      {
        heading: "איזה מידע נשמר",
        items: [
          "המערכת שומרת מידע הדרוש להפעלת החשבון, פרסום מודעות ושליחת פניות למוכרים.",
          "כתובת האימייל שלך משמשת להתחברות ולתקשורת הקשורה לפעילות שלך בזירה.",
        ],
      },
      {
        heading: "איך משתמשים במידע",
        items: [
          "שיפור התאמת המודעות, ניהול פניות רכישה ושמירת מוצרים מועדפים.",
          "האתר אינו מבצע סליקה ולכן אינו שומר אמצעי תשלום.",
        ],
      },
    ],
  },
  terms: {
    eyebrow: "Legal",
    title: "תנאי שימוש",
    sections: [
      {
        heading: "אחריות מוכרים וקונים",
        items: [
          "כל מודעה חייבת לשקף מצב אמיתי של הציוד, כולל בלאי, תיקונים ושימוש קודם.",
          "הקונה אחראי לוודא התאמה מקצועית לפני סגירת עסקה.",
        ],
      },
      {
        heading: "התנהלות בזירה",
        items: [
          "יש לנהל שיח מכבד ושקוף בין קונים למוכרים.",
          "המערכת שומרת לעצמה את הזכות להסיר מודעות שגויות, כפולות או לא רלוונטיות.",
        ],
      },
    ],
  },
  cookies: {
    eyebrow: "Legal",
    title: "מדיניות עוגיות",
    sections: [
      {
        heading: "למה משתמשים בעוגיות",
        items: [
          "שמירת העדפות חיפוש, זיהוי משתמשים חוזרים ושמירת פעולות בתהליך.",
          "מדידת שימוש בסיסית כדי להבין אילו מסכים וקטגוריות דורשים שיפור.",
        ],
      },
      {
        heading: "שליטה בהעדפות",
        items: [
          "אפשר למחוק עוגיות מהדפדפן בכל שלב.",
          "מחיקת עוגיות עלולה לאפס חיפושים שמורים או חיבור פעיל.",
        ],
      },
    ],
  },
};

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [currentProfile, setCurrentProfile] = useState<CurrentProfile | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [authState, setAuthState] = useState<AuthState>(initialAuthState);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [isNewsletterSubscribed, setIsNewsletterSubscribed] = useState(false);
  const [activeInfoDialog, setActiveInfoDialog] = useState<InfoDialogState>(null);
  const [isSellModalOpen, setIsSellModalOpen] = useState(false);
  const [sellForm, setSellForm] = useState<SellFormState>(initialSellForm);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [toastState, setToastState] = useState<{ id: number; message: string } | null>(null);
  const [isCatalogLoading, setIsCatalogLoading] = useState(true);
  const deferredQuery = useDeferredValue(filters.query.trim().toLowerCase());

  const users = useMemo(
    () => buildUsersFromProducts(products, currentProfile),
    [currentProfile, products],
  );

  const marketplaceState = useMemo<MarketplaceState>(
    () => ({
      users,
      products,
      transactions: [],
      currentUserId: currentProfile?.profileId ?? null,
    }),
    [currentProfile, products, users],
  );

  const showToast = (message: string) => {
    setToastState({ id: Date.now(), message });
  };

  const currentUserName = currentProfile?.name ?? null;

  const closeAuthModal = () => {
    setAuthState(initialAuthState);
  };

  const openAuthModal = (mode: AuthState["mode"] = "login") => {
    setAuthState({ ...initialAuthState, isOpen: true, mode });
  };

  const refreshProducts = async () => {
    setIsCatalogLoading(true);

    try {
      const nextProducts = await fetchMarketplaceProducts(supabase);
      startTransition(() => {
        setProducts(nextProducts);
      });
    } catch (error) {
      showToast(getErrorMessage(error, "לא הצלחנו לטעון את המודעות כרגע."));
    } finally {
      setIsCatalogLoading(false);
    }
  };

  const syncAuthState = async (session: Session | null) => {
    if (!session?.user) {
      startTransition(() => {
        setCurrentProfile(null);
        setFavoriteIds([]);
      });
      return;
    }

    try {
      await ensureCurrentProfile(supabase, session.user);

      const [nextProfile, nextFavoriteIds] = await Promise.all([
        fetchCurrentProfile(supabase, session.user),
        fetchFavoriteIds(supabase),
      ]);

      startTransition(() => {
        setCurrentProfile(nextProfile);
        setFavoriteIds(nextFavoriteIds);
      });

      if (window.sessionStorage.getItem(oauthProviderStorageKey) === "google") {
        window.sessionStorage.removeItem(oauthProviderStorageKey);
        closeAuthModal();
        showToast(nextProfile ? `התחברת בהצלחה עם Google, ${nextProfile.name}.` : "התחברת בהצלחה עם Google.");
      }

      if (!nextProfile) {
        showToast("החשבון התחבר, אבל הפרופיל עדיין בהקמה. נסה שוב בעוד רגע.");
      }
    } catch (error) {
      showToast(getErrorMessage(error, "לא הצלחנו לטעון את פרטי החשבון."));
    }
  };

  useEffect(() => {
    document.documentElement.lang = "he";
    document.documentElement.dir = "rtl";

    void refreshProducts();
    void supabase.auth.getSession().then(({ data }) => syncAuthState(data.session));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void syncAuthState(session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const brands = useMemo(
    () => Array.from(new Set(marketplaceState.products.map((product) => product.brand))).sort(),
    [marketplaceState.products],
  );

  const conditions = defaultConditionLabels;

  const priceBounds = useMemo<[number, number]>(
    () =>
      marketplaceState.products.length > 0
        ? [
          Math.min(...marketplaceState.products.map((product) => product.price)),
          Math.max(...marketplaceState.products.map((product) => product.price)),
        ]
        : defaultPriceBounds,
    [marketplaceState.products],
  );

  useEffect(() => {
    if (marketplaceState.products.length === 0) {
      return;
    }

    setFilters((current) => {
      const isUsingDefaultBounds =
        current.priceRange[0] === defaultPriceBounds[0] &&
        current.priceRange[1] === defaultPriceBounds[1];

      return isUsingDefaultBounds ? { ...current, priceRange: priceBounds } : current;
    });
  }, [marketplaceState.products.length, priceBounds]);

  useEffect(() => {
    if (pendingAction === "sell" && currentProfile) {
      setPendingAction(null);
      setIsSellModalOpen(true);
    }
  }, [currentProfile, pendingAction]);

  const filteredProducts = useMemo(() => {
    const nextProducts = marketplaceState.products.filter((product) => {
      const matchesBrand =
        filters.brands.length === 0 || filters.brands.includes(product.brand);
      const matchesCondition =
        filters.conditions.length === 0 || filters.conditions.includes(product.condition);
      const matchesPrice =
        product.price >= filters.priceRange[0] && product.price <= filters.priceRange[1];
      const matchesQuery =
        deferredQuery.length === 0 ||
        product.title.toLowerCase().includes(deferredQuery) ||
        product.brand.toLowerCase().includes(deferredQuery) ||
        product.type.toLowerCase().includes(deferredQuery);

      return matchesBrand && matchesCondition && matchesPrice && matchesQuery;
    });

    switch (filters.sortBy) {
      case "price-low":
        return nextProducts.sort((a, b) => a.price - b.price);
      case "price-high":
        return nextProducts.sort((a, b) => b.price - a.price);
      case "speed":
        return nextProducts.sort((a, b) => b.stats.speed - a.stats.speed);
      case "newest":
        return nextProducts.sort(
          (a, b) => new Date(b.listedAt).getTime() - new Date(a.listedAt).getTime(),
        );
      case "featured":
      default:
        return nextProducts.sort((a, b) => {
          const featuredDelta =
            Number(Boolean(b.isFeaturedDeal)) - Number(Boolean(a.isFeaturedDeal));

          if (featuredDelta !== 0) {
            return featuredDelta;
          }

          return new Date(b.listedAt).getTime() - new Date(a.listedAt).getTime();
        });
    }
  }, [deferredQuery, filters, marketplaceState.products]);

  const newArrivalProducts = useMemo(
    () => marketplaceState.products.filter((product) => product.isNewArrival).slice(0, 3),
    [marketplaceState.products],
  );

  const featuredProducts = useMemo(
    () => marketplaceState.products.filter((product) => product.isFeaturedDeal).slice(0, 3),
    [marketplaceState.products],
  );

  const favoriteProducts = useMemo(
    () =>
      marketplaceState.products.filter((product) => favoriteIds.includes(product.productId)),
    [favoriteIds, marketplaceState.products],
  );

  const currentUser = marketplaceState.users.find(
    (user) => user.userId === marketplaceState.currentUserId,
  );

  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleAuthClick = async () => {
    if (!currentProfile) {
      openAuthModal();
      return;
    }

    const { error } = await supabase.auth.signOut();

    if (error) {
      showToast(getErrorMessage(error, "לא הצלחנו להתנתק כרגע."));
      return;
    }

    setIsCartOpen(false);
    setIsFavoritesOpen(false);
    setIsSellModalOpen(false);
    showToast(`התנתקת מהחשבון ${currentProfile.name}.`);
  };

  const handleGoogleAuth = async () => {
    try {
      const authSettingsResponse = await fetch(supabaseAuthSettingsUrl, {
        headers: {
          apikey: supabasePublishableKey,
        },
      });

      if (authSettingsResponse.ok) {
        const authSettings = (await authSettingsResponse.json()) as AuthSettings;

        if (!authSettings.external?.google) {
          showToast("התחברות עם Google עדיין לא הופעלה בפרויקט Supabase הזה.");
          return;
        }
      }

      const redirectUrl = new URL(window.location.href);
      redirectUrl.search = "";
      redirectUrl.hash = "";
      if (redirectUrl.hostname === "127.0.0.1") {
        redirectUrl.hostname = "localhost";
      }

      window.sessionStorage.setItem(oauthProviderStorageKey, "google");

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirectUrl.toString(),
        },
      });

      if (error) {
        throw error;
      }

      closeAuthModal();
    } catch (error) {
      window.sessionStorage.removeItem(oauthProviderStorageKey);
      showToast(getErrorMessage(error, "לא הצלחנו להתחיל התחברות עם Google."));
    }
  };

  const addToCart = (product: Product) => {
    setCartItems((current) => {
      const existing = current.find((entry) => entry.productId === product.productId);

      if (!existing) {
        return [...current, { ...product, quantity: 1 }];
      }

      return current.map((entry) =>
        entry.productId === product.productId
          ? { ...entry, quantity: entry.quantity + 1 }
          : entry,
      );
    });

    setIsFavoritesOpen(false);
    setIsCartOpen(true);
    showToast(`הפנייה עבור ${product.brand} ${product.title} נוספה לסל.`);
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCartItems((current) => current.filter((item) => item.productId !== productId));
      return;
    }

    setCartItems((current) =>
      current.map((item) => (item.productId === productId ? { ...item, quantity } : item)),
    );
  };

  const removeFromCart = (productId: string) => {
    const removedProduct = cartItems.find((item) => item.productId === productId);
    setCartItems((current) => current.filter((item) => item.productId !== productId));

    if (removedProduct) {
      showToast(`הסרנו מהסל את ${removedProduct.brand} ${removedProduct.title}.`);
    }
  };

  const toggleFavorite = async (productId: string) => {
    const product = marketplaceState.products.find((entry) => entry.productId === productId);
    const previousFavoriteIds = favoriteIds;

    if (!currentProfile) {
      openAuthModal("login");
      showToast("צריך להתחבר כדי לשמור מועדפים.");
      return;
    }

    const isFavorite = previousFavoriteIds.includes(productId);
    const nextFavoriteIds = isFavorite
      ? previousFavoriteIds.filter((entry) => entry !== productId)
      : [...previousFavoriteIds, productId];

    setFavoriteIds(nextFavoriteIds);

    try {
      if (isFavorite) {
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("listing_id", productId)
          .eq("user_profile_id", currentProfile.profileId);

        if (error) {
          throw error;
        }

        if (product) {
          showToast(`הסרנו את ${product.brand} ${product.title} מהמועדפים.`);
        }

        return;
      }

      const { error } = await supabase.from("favorites").insert({
        listing_id: productId,
        user_profile_id: currentProfile.profileId,
      });

      if (error) {
        throw error;
      }

      if (product) {
        showToast(`שמנו את ${product.brand} ${product.title} במועדפים.`);
      }
    } catch (error) {
      setFavoriteIds(previousFavoriteIds);
      showToast(getErrorMessage(error, "לא הצלחנו לעדכן את המועדפים כרגע."));
    }
  };

  const handleSubmitInquiry = async () => {
    if (cartItems.length === 0) {
      return;
    }

    if (!currentProfile) {
      openAuthModal("login");
      showToast("צריך להתחבר כדי לשלוח פנייה לרכישה.");
      return;
    }

    try {
      const { data, error } = await supabase.rpc("create_inquiry", {
        p_items: cartItems.map((item) => ({
          listing_id: item.productId,
          quantity: item.quantity,
        })),
      });

      if (error) {
        throw error;
      }

      const checkout = data?.[0];
      const total =
        checkout?.total_amount ??
        cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const items =
        checkout?.total_items ?? cartItems.reduce((sum, item) => sum + item.quantity, 0);

      setCartItems([]);
      setIsCartOpen(false);
      setActiveInfoDialog({
        type: "checkout",
        items,
        total,
        userName: currentUser?.name ?? null,
      });
      showToast("פניית הרכישה נשלחה למוכרים.");
    } catch (error) {
      showToast(getErrorMessage(error, "לא הצלחנו לשלוח את הפנייה כרגע."));
    }
  };

  const handleNewsletterSubmit = async () => {
    const normalizedEmail = newsletterEmail.trim().toLowerCase();

    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      showToast("צריך להזין כתובת אימייל תקינה.");
      return;
    }

    try {
      const { error } = await supabase.from("newsletter_subscriptions").insert({
        email: normalizedEmail,
        user_profile_id: currentProfile?.profileId ?? null,
      });

      if (error && error.code !== "23505") {
        throw error;
      }

      setNewsletterEmail(normalizedEmail);
      setIsNewsletterSubscribed(true);
      showToast("נרשמת לעדכוני ציוד חדשים.");
    } catch (error) {
      showToast(getErrorMessage(error, "לא הצלחנו לעדכן את הניוזלטר."));
    }
  };

  const openSellFlow = () => {
    if (!currentProfile) {
      setPendingAction("sell");
      openAuthModal("register");
      showToast("כדי לפרסם מודעה צריך לפתוח חשבון מוכר.");
      return;
    }

    setIsSellModalOpen(true);
  };

  const submitSellForm = async () => {
    const normalizedTitle = sellForm.title.trim();
    const normalizedBrand = sellForm.brand.trim();
    const normalizedDescription = sellForm.description.trim();
    const price = Number(sellForm.price);

    if (
      normalizedTitle.length === 0 ||
      normalizedBrand.length === 0 ||
      normalizedDescription.length < 16 ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      showToast("יש להשלים כותרת, מותג, מחיר ותיאור לפני פרסום.");
      return;
    }

    if (!currentProfile) {
      setPendingAction("sell");
      openAuthModal("register");
      showToast("צריך חשבון פעיל כדי לפרסם מודעה.");
      return;
    }

    try {
      const stats =
        sellForm.type === "blade"
          ? { speed: 8, spin: 7, control: 8 }
          : { speed: 8, spin: 9, control: 8 };

      const dbProductType = (sellForm.type === "rubber" ? "rubber" : "blade") as "blade" | "rubber";

      const { data: insertedListing, error: insertError } = await supabase
        .from("listings")
        .insert({
          brand: normalizedBrand,
          condition: toDatabaseCondition(sellForm.condition),
          control: stats.control,
          description: normalizedDescription,
          is_featured_deal: price >= 900,
          is_new_arrival: true,
          listed_at: new Date().toISOString().slice(0, 10),
          price,
          primary_image_url: productImageFallback[sellForm.type],
          product_type: dbProductType,
          seller_profile_id: currentProfile.profileId,
          speed: stats.speed,
          spin: stats.spin,
          title: normalizedTitle,
        })
        .select("id")
        .single();

      if (insertError) {
        throw insertError;
      }

      const { error: imageError } = await supabase.from("listing_images").insert({
        image_url: productImageFallback[sellForm.type],
        listing_id: insertedListing.id,
        sort_order: 0,
      });

      if (imageError) {
        throw imageError;
      }

      await refreshProducts();
      setFilters((current) => ({ ...current, query: "", sortBy: "newest" }));
      setIsSellModalOpen(false);
      setSellForm(initialSellForm);
      showToast(`המודעה "${normalizedTitle}" פורסמה בהצלחה.`);
      window.location.hash = "catalog";
    } catch (error) {
      showToast(getErrorMessage(error, "לא הצלחנו לפרסם את המודעה כרגע."));
    }
  };

  const submitAuth = async () => {
    const normalizedIdentifier = normalizeIdentifier(authState.identifier);
    const normalizedPassword = authState.password.trim();
    const normalizedName = authState.name.trim();

    if (!normalizedIdentifier || normalizedPassword.length < 6) {
      showToast("צריך להזין שם משתמש או אימייל, יחד עם סיסמה של לפחות 6 תווים.");
      return;
    }

    if (authState.mode === "register") {
      if (!normalizedName) {
        showToast("צריך להזין שם מלא כדי לפתוח חשבון.");
        return;
      }

      const normalizedUsername = normalizeUsername(normalizedIdentifier);

      if (normalizedUsername.length < 3) {
        showToast("צריך לבחור שם משתמש באנגלית עם לפחות 3 תווים.");
        return;
      }

      try {
        const { data, error } = await supabase.auth.signUp({
          email: buildSyntheticEmail(normalizedUsername),
          password: normalizedPassword,
          options: {
            data: {
              name: normalizedName,
              username: normalizedUsername,
            },
            emailRedirectTo: window.location.origin,
          },
        });

        if (error) {
          throw error;
        }

        if (data.session) {
          await syncAuthState(data.session);
          closeAuthModal();
          showToast(`ברוך הבא ${normalizedName}, החשבון שלך מוכן.`);
          return;
        }

        setAuthState((current) => ({
          ...current,
          mode: "login",
          name: "",
          password: "",
          identifier: normalizedUsername,
        }));
        showToast("החשבון והפרופיל נוצרו. אפשר להיכנס מיד עם שם המשתמש שבחרת.");
        return;
      } catch (error) {
        showToast(getAuthErrorMessage(error, "register", "לא הצלחנו ליצור את החשבון."));
        return;
      }
    }

    try {
      const loginEmail = await resolveLoginEmail(supabase, normalizedIdentifier);

      if (!loginEmail) {
        showToast("לא מצאנו חשבון עם שם המשתמש או האימייל הזה.");
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password: normalizedPassword,
      });

      if (error) {
        throw error;
      }

      await syncAuthState(data.session);
      closeAuthModal();
      showToast("התחברת בהצלחה.");
      return;
    } catch (error) {
      showToast(getAuthErrorMessage(error, "login", "לא הצלחנו להתחבר עם הפרטים שהוזנו."));
      return;
    }

  };

  const activeLegalDoc =
    activeInfoDialog?.type === "legal" ? legalDocuments[activeInfoDialog.doc] : null;

  return (
    <div className="app-shell relative isolate" dir="rtl">
      <DottedSurface className="opacity-45" />

      <div className="relative z-10">
        <Header
          cartItemCount={cartItemCount}
          currentUserName={currentUserName ? `${currentUserName} · יציאה` : null}
          favoriteCount={favoriteIds.length}
          searchValue={filters.query}
          onAuthClick={() => {
            void handleAuthClick();
          }}
          onCartClick={() => {
            setIsFavoritesOpen(false);
            setIsCartOpen(true);
          }}
          onFavoritesClick={() => {
            setIsCartOpen(false);
            setIsFavoritesOpen(true);
          }}
          onSearchChange={(query) => setFilters((current) => ({ ...current, query }))}
        />

        <Hero />

        <FeatureHighlights features={marketplaceFeatures} />

        <section className="showcase-band" id="sell">
          <div className="container">
            <div className="showcase-band__header">
              <div>
                <p>פרסום מודעה</p>
                <h2>העלה מודעה חדשה לשוק הציוד הקהילתי</h2>
              </div>
              <a href="#catalog">עבור ללוח המודעות</a>
            </div>
            <div className="empty-state sell-state">
              <div className="sell-state__layout">
                <div>
                  <h3>רוצה למכור ציוד?</h3>
                  <p>
                    פרסם מודעה בקהילה, צור קשר עם קונים מכל הארץ, וסגור עסקה בתנאים שלך.
                  </p>
                  <div className="sell-state__actions">
                    <button className="button button--primary" type="button" onClick={openSellFlow}>
                      {currentProfile ? "פתח טופס מודעה" : "פתח חשבון מוכר"}
                    </button>
                    <button
                      className="button button--secondary"
                      type="button"
                      onClick={() => setActiveInfoDialog({ type: "sell-guide" })}
                    >
                      איך זה עובד
                    </button>
                  </div>
                </div>

                <ul className="sell-state__checklist">
                  <li>פותחים חשבון מוכר בחינם – עם Google או עם שם משתמש.</li>
                  <li>ממלאים כותרת, מצב, מחיר ותיאור מדויק לציוד שלכם.</li>
                  <li>המודעה עולה מיד ללוח הציבורי ומאפשרת לקונים לשלוח פנייה.</li>
                  <li>התקשורת עם הקונים נשמרת מסודרת ונגישה לכם בכל עת.</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="showcase-band" id="new-arrivals">
          <div className="container">
            <div className="showcase-band__header">
              <div>
                <p>נכנס עכשיו</p>
                <h2>מודעות חדשות שעלו לזירה</h2>
              </div>
              <a href="#catalog">לכל המודעות</a>
            </div>
            <div className="showcase-band__grid">
              {newArrivalProducts.map((product) => (
                <ProductCard
                  key={product.productId}
                  isFavorite={favoriteIds.includes(product.productId)}
                  onAddToCart={addToCart}
                  onToggleFavorite={(productId) => {
                    void toggleFavorite(productId);
                  }}
                  product={product}
                />
              ))}
            </div>
          </div>
        </section>

        <section className="showcase-band showcase-band--sale" id="sale">
          <div className="container">
            <div className="showcase-band__header">
              <div>
                <p>בחירות מומלצות</p>
                <h2>מודעות בולטות עם מפרט חזק ומחיר תחרותי</h2>
              </div>
              <a href="#catalog">פתח את השוק</a>
            </div>
            <div className="showcase-band__grid">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.productId}
                  isFavorite={favoriteIds.includes(product.productId)}
                  onAddToCart={addToCart}
                  onToggleFavorite={(productId) => {
                    void toggleFavorite(productId);
                  }}
                  product={product}
                />
              ))}
            </div>
          </div>
        </section>

        <main className="catalog" id="catalog">
          <div className="container catalog__layout">
            <ProductFilters
              brands={brands}
              conditions={conditions}
              filters={filters}
              priceBounds={priceBounds}
              onChange={setFilters}
            />

            <section className="catalog__content" aria-label="לוח המוצרים">
              <div className="catalog__heading">
                <div>
                  <h2>לוח המודעות</h2>
                  <p>
                    מציגים {filteredProducts.length} מתוך {marketplaceState.products.length} מודעות
                  </p>
                </div>
              </div>

              {isCatalogLoading ? (
                <div className="empty-state">
                  <h3>טוענים את הלוח</h3>
                  <p>מביאים את כל המודעות הפעילות...</p>
                </div>
              ) : filteredProducts.length > 0 ? (
                <div className="product-grid">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.productId}
                      isFavorite={favoriteIds.includes(product.productId)}
                      onAddToCart={addToCart}
                      onToggleFavorite={(productId) => {
                        void toggleFavorite(productId);
                      }}
                      product={product}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <h3>לא נמצאו פריטים</h3>
                  <p>נסה לשנות את החיפוש, הפילטרים, או טווח המחיר.</p>
                  <button
                    className="button button--secondary"
                    type="button"
                    style={{ marginTop: "16px" }}
                    onClick={() =>
                      setFilters((current) => ({
                        ...current,
                        brands: [],
                        conditions: [],
                        priceRange: priceBounds,
                        query: "",
                      }))
                    }
                  >
                    נקה פילטרים
                  </button>
                </div>
              )}
            </section>
          </div>
        </main>

        <Footer
          isNewsletterSubscribed={isNewsletterSubscribed}
          newsletterEmail={newsletterEmail}
          onLegalClick={(doc) => setActiveInfoDialog({ type: "legal", doc })}
          onNewsletterEmailChange={setNewsletterEmail}
          onNewsletterSubmit={() => {
            void handleNewsletterSubmit();
          }}
        />

        <FavoritesDrawer
          favoriteProducts={favoriteProducts}
          isOpen={isFavoritesOpen}
          onAddToCart={addToCart}
          onClose={() => setIsFavoritesOpen(false)}
          onRemoveFavorite={(productId) => {
            void toggleFavorite(productId);
          }}
        />

        <CartDrawer
          cartItems={cartItems}
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          onRemoveItem={removeFromCart}
          onSubmitInquiry={() => {
            void handleSubmitInquiry();
          }}
          onUpdateQuantity={updateQuantity}
        />

        <AuthModal
          authState={authState}
          onClose={closeAuthModal}
          onFieldChange={(field, value) => setAuthState((current) => ({ ...current, [field]: value }))}
          onModeChange={(mode) => setAuthState((current) => ({ ...current, mode }))}
          onSubmit={() => {
            void submitAuth();
          }}
          onGoogleSignIn={() => {
            void handleGoogleAuth();
          }}
        />

        <InfoModal
          eyebrow="Publishing"
          isOpen={isSellModalOpen}
          onClose={() => setIsSellModalOpen(false)}
          title="מודעה חדשה לשוק"
        >
          <SellModal
            conditions={conditions}
            currentUserName={currentUserName}
            isOpen={isSellModalOpen}
            onClose={() => setIsSellModalOpen(false)}
            onFieldChange={(field, value) => setSellForm((current) => ({ ...current, [field]: value }))}
            onSubmit={() => {
              void submitSellForm();
            }}
            sellForm={sellForm}
          />
        </InfoModal>

        <InfoModal
          eyebrow={
            activeInfoDialog?.type === "checkout"
              ? "Request sent"
              : activeInfoDialog?.type === "sell-guide"
                ? "Seller flow"
                : activeLegalDoc?.eyebrow
          }
          isOpen={activeInfoDialog !== null}
          onClose={() => setActiveInfoDialog(null)}
          title={
            activeInfoDialog?.type === "checkout"
              ? "פניית הרכישה הועברה"
              : activeInfoDialog?.type === "sell-guide"
                ? "איך מפרסמים מודעה מנצחת"
                : activeLegalDoc?.title ?? ""
          }
        >
          {activeInfoDialog?.type === "checkout" ? (
            <div className="info-stack">
              <p>
                {activeInfoDialog.userName
                  ? `${activeInfoDialog.userName}, הפנייה שלך הועברה למוכרים הרלוונטיים.`
                  : "הפנייה שלך הועברה למוכרים הרלוונטיים."}
              </p>
              <div className="info-summary">
                <div>
                  <span>סה״כ פריטים</span>
                  <strong>{activeInfoDialog.items}</strong>
                </div>
                <div>
                  <span>סה״כ לפנייה</span>
                  <strong>₪{new Intl.NumberFormat("he-IL").format(activeInfoDialog.total)}</strong>
                </div>
              </div>
              <ul className="info-list">
                <li>המוכרים יקבלו את רשימת הפריטים והכמויות שביקשת.</li>
                <li>פגישות, משלוח ומשא ומתן נשארים בשליטה שלך.</li>
                <li>אפשר לבנות סל חדש מיד ולהמשיך לעקוב אחרי מודעות נוספות.</li>
              </ul>
            </div>
          ) : null}

          {activeInfoDialog?.type === "sell-guide" ? (
            <div className="info-stack">
              <p>שלושה צעדים פשוטים הופכים מודעה כללית למודעה שמביאה פניות איכותיות.</p>
              <div className="info-grid">
                <article className="filters-card">
                  <h3>1. כותרת חדה</h3>
                  <p>שלב שם מותג, דגם ומצב. לדוגמה: Viscaria FL במצב מצוין.</p>
                </article>
                <article className="filters-card">
                  <h3>2. פירוט אמיתי</h3>
                  <p>ציין ידית, משקל, עובי גומיה, שנות שימוש וכל תיקון שנעשה.</p>
                </article>
                <article className="filters-card">
                  <h3>3. מחיר ריאלי</h3>
                  <p>מודעות עם מחיר ברור ומפרט מלא מקבלות תגובה מהירה יותר.</p>
                </article>
              </div>
            </div>
          ) : null}

          {activeLegalDoc ? (
            <div className="info-stack">
              {activeLegalDoc.sections.map((section) => (
                <section className="info-section" key={section.heading}>
                  <h3>{section.heading}</h3>
                  <ul className="info-list">
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : null}
        </InfoModal>

        <StatusToast
          key={toastState?.id ?? "toast-empty"}
          message={toastState?.message ?? null}
          onClose={() => setToastState(null)}
        />
      </div>
    </div>
  );
}
