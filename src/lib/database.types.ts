// Generiert aus Supabase (generate_typescript_types). Bei Schemaänderungen neu erzeugen:
// npx supabase gen types typescript --project-id <ref> > src/lib/database.types.ts

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      products: {
        Row: {
          alert_sent_at: string | null;
          archived: boolean;
          category: Database["public"]["Enums"]["product_category"];
          counted_at: string;
          counted_stock: number;
          created_at: string;
          daily_usage: number;
          id: string;
          name: string;
          note: string | null;
          pack_size: number;
          reorder_at_packs: number;
          shop_url: string | null;
          source_name: string | null;
          source_type: Database["public"]["Enums"]["source_type"] | null;
          tracking_mode: Database["public"]["Enums"]["tracking_mode"];
          unit: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          alert_sent_at?: string | null;
          archived?: boolean;
          category: Database["public"]["Enums"]["product_category"];
          counted_at?: string;
          counted_stock?: number;
          created_at?: string;
          daily_usage?: number;
          id?: string;
          name: string;
          note?: string | null;
          pack_size: number;
          reorder_at_packs?: number;
          shop_url?: string | null;
          source_name?: string | null;
          source_type?: Database["public"]["Enums"]["source_type"] | null;
          tracking_mode?: Database["public"]["Enums"]["tracking_mode"];
          unit?: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: Partial<Database["public"]["Tables"]["products"]["Insert"]>;
        Relationships: [];
      };
      push_subscriptions: {
        Row: { auth: string; created_at: string; endpoint: string; id: string; p256dh: string; user_id: string };
        Insert: { auth: string; created_at?: string; endpoint: string; id?: string; p256dh: string; user_id?: string };
        Update: Partial<Database["public"]["Tables"]["push_subscriptions"]["Insert"]>;
        Relationships: [];
      };
      stock_events: {
        Row: {
          created_at: string;
          id: string;
          product_id: string;
          quantity: number;
          stock_after: number;
          type: Database["public"]["Enums"]["stock_event_type"];
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          product_id: string;
          quantity: number;
          stock_after: number;
          type: Database["public"]["Enums"]["stock_event_type"];
          user_id?: string;
        };
        Update: Partial<Database["public"]["Tables"]["stock_events"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "stock_events_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      user_settings: {
        Row: {
          created_at: string;
          email_enabled: boolean;
          notify_email: string | null;
          push_enabled: boolean;
          timezone: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          email_enabled?: boolean;
          notify_email?: string | null;
          push_enabled?: boolean;
          timezone?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["user_settings"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      compute_is_low: {
        Args: {
          p_counted: number;
          p_counted_at: string;
          p_daily: number;
          p_mode: Database["public"]["Enums"]["tracking_mode"];
          p_reorder_at: number;
        };
        Returns: boolean;
      };
      compute_stock: {
        Args: {
          p_counted: number;
          p_counted_at: string;
          p_daily: number;
          p_mode: Database["public"]["Enums"]["tracking_mode"];
        };
        Returns: number;
      };
      record_stock: {
        Args: {
          p_product_id: string;
          p_quantity: number;
          p_type: Database["public"]["Enums"]["stock_event_type"];
        };
        Returns: number;
      };
    };
    Enums: {
      product_category: "medication" | "catheter" | "care";
      source_type: "pharmacy" | "online";
      stock_event_type: "created" | "count" | "delivery" | "opened";
      tracking_mode: "daily" | "packages";
    };
    CompositeTypes: { [_ in never]: never };
  };
};

type PublicSchema = Database["public"];
export type Tables<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Row"];
export type TablesInsert<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Update"];
export type Enums<T extends keyof PublicSchema["Enums"]> = PublicSchema["Enums"][T];

export type Product = Tables<"products">;
export type StockEvent = Tables<"stock_events">;
export type UserSettings = Tables<"user_settings">;
