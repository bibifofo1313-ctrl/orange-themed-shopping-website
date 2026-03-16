export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  __InternalSupabase: {
    PostgrestVersion: "12";
  };
  public: {
    Tables: {
      favorites: {
        Row: {
          created_at: string;
          listing_id: string;
          user_profile_id: string;
        };
        Insert: {
          created_at?: string;
          listing_id: string;
          user_profile_id: string;
        };
        Update: {
          created_at?: string;
          listing_id?: string;
          user_profile_id?: string;
        };
        Relationships: [];
      };
      listing_images: {
        Row: {
          created_at: string;
          id: string;
          image_url: string;
          listing_id: string;
          sort_order: number;
        };
        Insert: {
          created_at?: string;
          id?: string;
          image_url: string;
          listing_id: string;
          sort_order?: number;
        };
        Update: {
          created_at?: string;
          id?: string;
          image_url?: string;
          listing_id?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      listings: {
        Row: {
          brand: string;
          condition: Database["public"]["Enums"]["listing_condition"];
          control: number;
          created_at: string;
          description: string;
          id: string;
          is_featured_deal: boolean;
          is_new_arrival: boolean;
          legacy_product_id: string | null;
          listed_at: string;
          original_price: number | null;
          price: number;
          primary_image_url: string | null;
          product_type: Database["public"]["Enums"]["listing_type"];
          seller_profile_id: string;
          speed: number;
          spin: number;
          status: Database["public"]["Enums"]["listing_status"];
          title: string;
          updated_at: string;
        };
        Insert: {
          brand: string;
          condition: Database["public"]["Enums"]["listing_condition"];
          control: number;
          created_at?: string;
          description: string;
          id?: string;
          is_featured_deal?: boolean;
          is_new_arrival?: boolean;
          legacy_product_id?: string | null;
          listed_at?: string;
          original_price?: number | null;
          price: number;
          primary_image_url?: string | null;
          product_type: Database["public"]["Enums"]["listing_type"];
          seller_profile_id: string;
          speed: number;
          spin: number;
          status?: Database["public"]["Enums"]["listing_status"];
          title: string;
          updated_at?: string;
        };
        Update: {
          brand?: string;
          condition?: Database["public"]["Enums"]["listing_condition"];
          control?: number;
          created_at?: string;
          description?: string;
          id?: string;
          is_featured_deal?: boolean;
          is_new_arrival?: boolean;
          legacy_product_id?: string | null;
          listed_at?: string;
          original_price?: number | null;
          price?: number;
          primary_image_url?: string | null;
          product_type?: Database["public"]["Enums"]["listing_type"];
          seller_profile_id?: string;
          speed?: number;
          spin?: number;
          status?: Database["public"]["Enums"]["listing_status"];
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      newsletter_subscriptions: {
        Row: {
          created_at: string;
          email: string;
          id: string;
          status: Database["public"]["Enums"]["newsletter_status"];
          updated_at: string;
          user_profile_id: string | null;
        };
        Insert: {
          created_at?: string;
          email: string;
          id?: string;
          status?: Database["public"]["Enums"]["newsletter_status"];
          updated_at?: string;
          user_profile_id?: string | null;
        };
        Update: {
          created_at?: string;
          email?: string;
          id?: string;
          status?: Database["public"]["Enums"]["newsletter_status"];
          updated_at?: string;
          user_profile_id?: string | null;
        };
        Relationships: [];
      };
      profile_contacts: {
        Row: {
          created_at: string;
          email: string;
          profile_id: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          email: string;
          profile_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          profile_id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          auth_user_id: string | null;
          avatar_url: string | null;
          city: string | null;
          created_at: string;
          display_name: string;
          id: string;
          legacy_user_id: string | null;
          rating_average: number;
          rating_count: number;
          updated_at: string;
        };
        Insert: {
          auth_user_id?: string | null;
          avatar_url?: string | null;
          city?: string | null;
          created_at?: string;
          display_name: string;
          id?: string;
          legacy_user_id?: string | null;
          rating_average?: number;
          rating_count?: number;
          updated_at?: string;
        };
        Update: {
          auth_user_id?: string | null;
          avatar_url?: string | null;
          city?: string | null;
          created_at?: string;
          display_name?: string;
          id?: string;
          legacy_user_id?: string | null;
          rating_average?: number;
          rating_count?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      marketplace_listing_feed: {
        Row: {
          brand: string | null;
          condition: Database["public"]["Enums"]["listing_condition"] | null;
          control: number | null;
          created_at: string | null;
          description: string | null;
          id: string | null;
          images: string[] | null;
          is_featured_deal: boolean | null;
          is_new_arrival: boolean | null;
          legacy_product_id: string | null;
          listed_at: string | null;
          original_price: number | null;
          price: number | null;
          primary_image_url: string | null;
          product_type: Database["public"]["Enums"]["listing_type"] | null;
          seller_legacy_user_id: string | null;
          seller_name: string | null;
          seller_profile_id: string | null;
          seller_rating: number | null;
          seller_rating_count: number | null;
          speed: number | null;
          spin: number | null;
          status: Database["public"]["Enums"]["listing_status"] | null;
          title: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      create_inquiry: {
        Args: {
          p_items: Json;
          p_notes?: string;
        };
        Returns: {
          inquiry_id: string;
          status: Database["public"]["Enums"]["inquiry_status"];
          submitted_at: string;
          total_amount: number;
          total_items: number;
        }[];
      };
      current_profile_id: {
        Args: Record<string, never>;
        Returns: string | null;
      };
      ensure_current_profile: {
        Args: {
          p_display_name?: string | null;
          p_email?: string | null;
          p_username?: string | null;
        };
        Returns: string | null;
      };
      resolve_login_email: {
        Args: {
          p_identifier: string;
        };
        Returns: string | null;
      };
    };
    Enums: {
      inquiry_status: "pending" | "in_review" | "completed" | "cancelled";
      listing_condition: "new_in_box" | "used_excellent" | "good";
      listing_status: "draft" | "active" | "reserved" | "sold" | "archived";
      listing_type: "blade" | "rubber";
      newsletter_status: "subscribed" | "unsubscribed";
    };
    CompositeTypes: {};
  };
}
