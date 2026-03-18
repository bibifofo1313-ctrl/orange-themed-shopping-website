import type { AuthError, PostgrestError, SupabaseClient, User } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import type { CurrentProfile, Product, ProductCondition, ProductType, UserSchema } from "../types";

type ListingConditionValue = Database["public"]["Enums"]["listing_condition"];
type MarketplaceListingRow = Database["public"]["Views"]["marketplace_listing_feed"]["Row"];
type MarketplaceClient = SupabaseClient<Database>;

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

function pickMetadataString(
  metadata: User["user_metadata"] | undefined,
  keys: string[],
): string | null {
  for (const key of keys) {
    const value = metadata?.[key];

    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }

  return null;
}

export function normalizeIdentifier(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizeUsername(value: string): string {
  return normalizeIdentifier(value).replace(/[^a-z0-9._-]/g, "");
}

export function buildSyntheticEmail(username: string): string {
  return `${normalizeUsername(username)}@users.ttopenmarket.app`;
}

export const conditionLabelByValue: Record<ListingConditionValue, ProductCondition> = {
  new_in_box: "חדש מהקופסה",
  used_excellent: "משומש במצב מצוין",
  good: "מצב טוב",
};

export const conditionValueByLabel = Object.fromEntries(
  Object.entries(conditionLabelByValue).map(([value, label]) => [label, value]),
) as Record<ProductCondition, ListingConditionValue>;

export const defaultConditionLabels = [
  conditionLabelByValue.new_in_box,
  conditionLabelByValue.used_excellent,
  conditionLabelByValue.good,
] as ProductCondition[];

export const productImageFallback: Record<ProductType, string> = {
  blade: "https://images.unsplash.com/photo-1662386392847-8849cf0e6189?auto=format&fit=crop&w=900&q=80",
  rubber: "https://images.unsplash.com/photo-1770189993552-04e03bc324a0?auto=format&fit=crop&w=900&q=80",
  table: "https://images.unsplash.com/photo-1516703713542-594d741f66c1?auto=format&fit=crop&w=900&q=80",
  shoes: "https://images.unsplash.com/photo-1662386392847-8849cf0e6189?auto=format&fit=crop&w=900&q=80",
  bag: "https://images.unsplash.com/photo-1770189993552-04e03bc324a0?auto=format&fit=crop&w=900&q=80",
  accessories: "https://images.unsplash.com/photo-1516703713542-594d741f66c1?auto=format&fit=crop&w=900&q=80",
};

export function toDatabaseCondition(condition: ProductCondition): ListingConditionValue {
  return conditionValueByLabel[condition];
}

export function mapListingRowToProduct(row: MarketplaceListingRow): Product {
  const type = row.product_type ?? "blade";
  const images =
    row.images && row.images.length > 0
      ? row.images
      : [row.primary_image_url ?? productImageFallback[type]];

  return {
    productId: row.id ?? row.legacy_product_id ?? crypto.randomUUID(),
    title: row.title ?? "Untitled listing",
    brand: row.brand ?? "Unknown brand",
    type,
    price: row.price ?? 0,
    originalPrice: row.original_price ?? undefined,
    condition: conditionLabelByValue[row.condition ?? "used_excellent"],
    stats: {
      speed: row.speed ?? 8,
      spin: row.spin ?? 8,
      control: row.control ?? 8,
    },
    description: row.description ?? "",
    images,
    sellerId: row.seller_profile_id ?? "",
    sellerName: row.seller_name ?? "TT Open Market",
    sellerRating: row.seller_rating ?? 5,
    listedAt: row.listed_at ?? new Date().toISOString().slice(0, 10),
    isFeaturedDeal: Boolean(row.is_featured_deal),
    isNewArrival: Boolean(row.is_new_arrival),
  };
}

export async function fetchMarketplaceProducts(client: MarketplaceClient): Promise<Product[]> {
  const { data, error } = await client
    .from("marketplace_listing_feed")
    .select("*")
    .order("listed_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map(mapListingRowToProduct);
}

export async function fetchCurrentProfile(
  client: MarketplaceClient,
  authUser: User,
): Promise<CurrentProfile | null> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const { data: profileId, error: profileIdError } = await client.rpc("current_profile_id");

    if (profileIdError) {
      throw profileIdError;
    }

    if (profileId) {
      const [{ data: profile, error: profileError }, { data: contact, error: contactError }] =
        await Promise.all([
          client
            .from("profiles")
            .select("id, display_name, rating_average, rating_count")
            .eq("id", profileId)
            .maybeSingle(),
          client.from("profile_contacts").select("email").eq("profile_id", profileId).maybeSingle(),
        ]);

      if (profileError) {
        throw profileError;
      }

      if (contactError) {
        throw contactError;
      }

      if (profile) {
        return {
          profileId: profile.id,
          name: profile.display_name,
          email: contact?.email ?? authUser.email ?? "",
          rating: Number(profile.rating_average),
          ratingCount: profile.rating_count,
        };
      }
    }

    await wait(300 * (attempt + 1));
  }

  return null;
}

export async function ensureCurrentProfile(
  client: MarketplaceClient,
  authUser: Pick<User, "email" | "user_metadata">,
): Promise<string | null> {
  const displayName = pickMetadataString(authUser.user_metadata, [
    "name",
    "full_name",
    "preferred_username",
    "user_name",
  ]);
  const email = typeof authUser.email === "string" ? authUser.email.trim().toLowerCase() : null;
  const rawUsername = pickMetadataString(authUser.user_metadata, [
    "username",
    "preferred_username",
    "user_name",
  ]);
  const username = rawUsername ? normalizeUsername(rawUsername) : null;

  const { data, error } = await client.rpc("ensure_current_profile", {
    p_display_name: displayName && displayName.length > 0 ? displayName : null,
    p_email: email && email.length > 0 ? email : null,
    p_username: username && username.length > 0 ? username : null,
  });

  if (error) {
    throw error;
  }

  return data;
}

export async function resolveLoginEmail(
  client: MarketplaceClient,
  identifier: string,
): Promise<string | null> {
  const normalized = normalizeIdentifier(identifier);

  if (!normalized) {
    return null;
  }

  if (normalized.includes("@")) {
    return normalized;
  }

  const { data, error } = await client.rpc("resolve_login_email", {
    p_identifier: normalized,
  });

  if (error) {
    throw error;
  }

  return data;
}

export async function fetchFavoriteIds(client: MarketplaceClient): Promise<string[]> {
  const { data, error } = await client.from("favorites").select("listing_id");

  if (error) {
    throw error;
  }

  return (data ?? []).map((entry) => entry.listing_id);
}

export function buildUsersFromProducts(
  products: Product[],
  currentProfile: CurrentProfile | null,
): UserSchema[] {
  const userMap = new Map<string, UserSchema>();

  for (const product of products) {
    const existing = userMap.get(product.sellerId);

    if (existing) {
      existing.activeListings.push(product.productId);
      continue;
    }

    userMap.set(product.sellerId, {
      userId: product.sellerId,
      name: product.sellerName ?? "TT Open Market",
      email: currentProfile?.profileId === product.sellerId ? currentProfile.email : "",
      rating: product.sellerRating ?? 5,
      activeListings: [product.productId],
    });
  }

  if (currentProfile) {
    const existing = userMap.get(currentProfile.profileId);

    if (existing) {
      existing.name = currentProfile.name;
      existing.email = currentProfile.email;
      existing.rating = currentProfile.rating;
    } else {
      userMap.set(currentProfile.profileId, {
        userId: currentProfile.profileId,
        name: currentProfile.name,
        email: currentProfile.email,
        rating: currentProfile.rating,
        activeListings: [],
      });
    }
  }

  return Array.from(userMap.values());
}

export function getErrorMessage(error: unknown, fallback: string): string {
  const candidate = error as AuthError | PostgrestError | Error | null | undefined;

  if (candidate && typeof candidate === "object" && "message" in candidate && candidate.message) {
    return candidate.message;
  }

  return fallback;
}

export function getAuthErrorMessage(
  error: unknown,
  mode: "login" | "register",
  fallback: string,
): string {
  const rawMessage = getErrorMessage(error, fallback);
  const normalizedMessage = rawMessage.toLowerCase();

  if (normalizedMessage.includes("email not confirmed")) {
    return "צריך לאשר את כתובת המייל מההודעה שנשלחה אליך לפני שאפשר להיכנס לחשבון.";
  }

  if (normalizedMessage.includes("invalid login credentials")) {
    return mode === "login"
      ? "שם המשתמש, האימייל או הסיסמה לא נכונים."
      : fallback;
  }

  if (normalizedMessage.includes("email rate limit exceeded")) {
    return "Supabase חסם כרגע שליחת מיילי הרשמה בגלל מגבלת קצב. צריך להמתין מעט או להגדיר SMTP לפרויקט.";
  }

  if (normalizedMessage.includes("email address not authorized")) {
    return "Supabase של הפרויקט מוגדר כרגע לשלוח מיילים רק לכתובות מאושרות. כדי שהרשמה תעבוד לכל משתמש צריך להגדיר SMTP.";
  }

  return rawMessage;
}
