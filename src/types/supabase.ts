export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      call_evaluations: {
        Row: {
          call_id: string
          comment: string | null
          created_at: string | null
          id: string
          rating: number
        }
        Insert: {
          call_id: string
          comment?: string | null
          created_at?: string | null
          id?: string
          rating: number
        }
        Update: {
          call_id?: string
          comment?: string | null
          created_at?: string | null
          id?: string
          rating?: number
        }
        Relationships: [
          {
            foreignKeyName: "call_evaluations_call_id_fkey"
            columns: ["call_id"]
            isOneToOne: true
            referencedRelation: "calls"
            referencedColumns: ["id"]
          },
        ]
      }
      calls: {
        Row: {
          client_notes: string | null
          completed_at: string | null
          created_at: string | null
          google_event_id: string | null
          id: string
          is_client_participating: boolean | null
          participant_email: string
          participant_name: string
          scheduled_at: string
          specialist_id: string
          specialist_notes: string | null
          status: Database["public"]["Enums"]["call_status"] | null
          subscription_id: string
          topic: string | null
          updated_at: string | null
        }
        Insert: {
          client_notes?: string | null
          completed_at?: string | null
          created_at?: string | null
          google_event_id?: string | null
          id?: string
          is_client_participating?: boolean | null
          participant_email: string
          participant_name: string
          scheduled_at: string
          specialist_id: string
          specialist_notes?: string | null
          status?: Database["public"]["Enums"]["call_status"] | null
          subscription_id: string
          topic?: string | null
          updated_at?: string | null
        }
        Update: {
          client_notes?: string | null
          completed_at?: string | null
          created_at?: string | null
          google_event_id?: string | null
          id?: string
          is_client_participating?: boolean | null
          participant_email?: string
          participant_name?: string
          scheduled_at?: string
          specialist_id?: string
          specialist_notes?: string | null
          status?: Database["public"]["Enums"]["call_status"] | null
          subscription_id?: string
          topic?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "calls_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calls_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          total_calls: number
          type: Database["public"]["Enums"]["product_type"]
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          total_calls: number
          type: Database["public"]["Enums"]["product_type"]
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          total_calls?: number
          type?: Database["public"]["Enums"]["product_type"]
        }
        Relationships: []
      }
      specialist_availability: {
        Row: {
          created_at: string | null
          day_of_week: Database["public"]["Enums"]["day_of_week"]
          end_time: string
          id: string
          is_available: boolean | null
          specialist_id: string
          start_time: string
        }
        Insert: {
          created_at?: string | null
          day_of_week: Database["public"]["Enums"]["day_of_week"]
          end_time: string
          id?: string
          is_available?: boolean | null
          specialist_id: string
          start_time: string
        }
        Update: {
          created_at?: string | null
          day_of_week?: Database["public"]["Enums"]["day_of_week"]
          end_time?: string
          id?: string
          is_available?: boolean | null
          specialist_id?: string
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialist_availability_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      specialist_substitutes: {
        Row: {
          created_at: string | null
          id: string
          priority: number
          specialist_id: string
          substitute_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          priority?: number
          specialist_id: string
          substitute_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          priority?: number
          specialist_id?: string
          substitute_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialist_substitutes_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_substitutes_substitute_id_fkey"
            columns: ["substitute_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          client_id: string
          created_at: string | null
          end_date: string | null
          id: string
          product_id: string
          remaining_calls: number
          specialist_id: string
          start_date: string
          status: Database["public"]["Enums"]["subscription_status"] | null
          total_calls: number
          updated_at: string | null
        }
        Insert: {
          client_id: string
          created_at?: string | null
          end_date?: string | null
          id?: string
          product_id: string
          remaining_calls: number
          specialist_id: string
          start_date?: string
          status?: Database["public"]["Enums"]["subscription_status"] | null
          total_calls: number
          updated_at?: string | null
        }
        Update: {
          client_id?: string
          created_at?: string | null
          end_date?: string | null
          id?: string
          product_id?: string
          remaining_calls?: number
          specialist_id?: string
          start_date?: string
          status?: Database["public"]["Enums"]["subscription_status"] | null
          total_calls?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          auth_id: string | null
          avatar_url: string | null
          call_interval_minutes: number | null
          created_at: string | null
          email: string
          google_calendar_id: string | null
          google_calendar_token: string | null
          id: string
          name: string
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          status: Database["public"]["Enums"]["specialist_status"] | null
          updated_at: string | null
          whatsapp_number: string | null
        }
        Insert: {
          auth_id?: string | null
          avatar_url?: string | null
          call_interval_minutes?: number | null
          created_at?: string | null
          email: string
          google_calendar_id?: string | null
          google_calendar_token?: string | null
          id?: string
          name: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          status?: Database["public"]["Enums"]["specialist_status"] | null
          updated_at?: string | null
          whatsapp_number?: string | null
        }
        Update: {
          auth_id?: string | null
          avatar_url?: string | null
          call_interval_minutes?: number | null
          created_at?: string | null
          email?: string
          google_calendar_id?: string | null
          google_calendar_token?: string | null
          id?: string
          name?: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          status?: Database["public"]["Enums"]["specialist_status"] | null
          updated_at?: string | null
          whatsapp_number?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      change_my_password: { Args: { new_password: string }; Returns: Json }
      current_user_id: { Args: Record<string, never>; Returns: string }
      is_admin: { Args: Record<string, never>; Returns: boolean }
    }
    Enums: {
      call_status:
        | "scheduled"
        | "confirmed"
        | "completed"
        | "cancelled"
        | "no_show"
      day_of_week:
        | "monday"
        | "tuesday"
        | "wednesday"
        | "thursday"
        | "friday"
        | "saturday"
        | "sunday"
      product_type: "individual" | "business"
      specialist_status: "available" | "temporarily_unavailable" | "suspended"
      subscription_status: "active" | "paused" | "completed" | "cancelled"
      user_role: "client" | "specialist" | "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
