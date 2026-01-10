export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          auth_id: string | null
          name: string
          email: string
          phone: string | null
          company_name: string | null
          avatar_url: string | null
          role: Database["public"]["Enums"]["user_role"]
          whatsapp_number: string | null
          status: Database["public"]["Enums"]["specialist_status"] | null
          google_calendar_token: string | null
          google_calendar_id: string | null
          call_interval_minutes: number | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          auth_id?: string | null
          name: string
          email: string
          phone?: string | null
          company_name?: string | null
          avatar_url?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          whatsapp_number?: string | null
          status?: Database["public"]["Enums"]["specialist_status"] | null
          google_calendar_token?: string | null
          google_calendar_id?: string | null
          call_interval_minutes?: number | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          auth_id?: string | null
          name?: string
          email?: string
          phone?: string | null
          company_name?: string | null
          avatar_url?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          whatsapp_number?: string | null
          status?: Database["public"]["Enums"]["specialist_status"] | null
          google_calendar_token?: string | null
          google_calendar_id?: string | null
          call_interval_minutes?: number | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Enums: {
      user_role: "client" | "specialist" | "admin"
      specialist_status: "available" | "temporarily_unavailable" | "suspended"
    }
  }
}
