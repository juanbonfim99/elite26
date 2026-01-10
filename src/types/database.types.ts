export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          auth_id: string | null
          name: string
          email: string
          phone: string | null
          avatar_url: string | null
          role: 'client' | 'specialist' | 'admin'
          whatsapp_number: string | null
          status: 'available' | 'temporarily_unavailable' | 'suspended' | null
          google_calendar_token: string | null
          google_calendar_id: string | null
          call_interval_minutes: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          auth_id?: string | null
          name: string
          email: string
          phone?: string | null
          avatar_url?: string | null
          role?: 'client' | 'specialist' | 'admin'
          whatsapp_number?: string | null
          status?: 'available' | 'temporarily_unavailable' | 'suspended' | null
          google_calendar_token?: string | null
          google_calendar_id?: string | null
          call_interval_minutes?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          auth_id?: string | null
          name?: string
          email?: string
          phone?: string | null
          avatar_url?: string | null
          role?: 'client' | 'specialist' | 'admin'
          whatsapp_number?: string | null
          status?: 'available' | 'temporarily_unavailable' | 'suspended' | null
          google_calendar_token?: string | null
          google_calendar_id?: string | null
          call_interval_minutes?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      products: {
        Row: {
          id: string
          name: string
          type: 'individual' | 'business'
          total_calls: number
          description: string | null
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          type: 'individual' | 'business'
          total_calls: number
          description?: string | null
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          type?: 'individual' | 'business'
          total_calls?: number
          description?: string | null
          is_active?: boolean
          created_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          client_id: string
          product_id: string
          specialist_id: string
          total_calls: number
          remaining_calls: number
          status: 'active' | 'paused' | 'completed' | 'cancelled'
          start_date: string
          end_date: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_id: string
          product_id: string
          specialist_id: string
          total_calls: number
          remaining_calls: number
          status?: 'active' | 'paused' | 'completed' | 'cancelled'
          start_date?: string
          end_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          product_id?: string
          specialist_id?: string
          total_calls?: number
          remaining_calls?: number
          status?: 'active' | 'paused' | 'completed' | 'cancelled'
          start_date?: string
          end_date?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      calls: {
        Row: {
          id: string
          subscription_id: string
          specialist_id: string
          participant_name: string
          participant_email: string
          is_client_participating: boolean
          scheduled_at: string
          google_event_id: string | null
          status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'
          topic: string | null
          client_notes: string | null
          specialist_notes: string | null
          created_at: string
          updated_at: string
          completed_at: string | null
        }
        Insert: {
          id?: string
          subscription_id: string
          specialist_id: string
          participant_name: string
          participant_email: string
          is_client_participating?: boolean
          scheduled_at: string
          google_event_id?: string | null
          status?: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'
          topic?: string | null
          client_notes?: string | null
          specialist_notes?: string | null
          created_at?: string
          updated_at?: string
          completed_at?: string | null
        }
        Update: {
          id?: string
          subscription_id?: string
          specialist_id?: string
          participant_name?: string
          participant_email?: string
          is_client_participating?: boolean
          scheduled_at?: string
          google_event_id?: string | null
          status?: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'
          topic?: string | null
          client_notes?: string | null
          specialist_notes?: string | null
          created_at?: string
          updated_at?: string
          completed_at?: string | null
        }
      }
      call_evaluations: {
        Row: {
          id: string
          call_id: string
          rating: number
          comment: string | null
          created_at: string
        }
        Insert: {
          id?: string
          call_id: string
          rating: number
          comment?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          call_id?: string
          rating?: number
          comment?: string | null
          created_at?: string
        }
      }
      specialist_availability: {
        Row: {
          id: string
          specialist_id: string
          day_of_week: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'
          start_time: string
          end_time: string
          is_available: boolean
          created_at: string
        }
        Insert: {
          id?: string
          specialist_id: string
          day_of_week: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'
          start_time: string
          end_time: string
          is_available?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          specialist_id?: string
          day_of_week?: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'
          start_time?: string
          end_time?: string
          is_available?: boolean
          created_at?: string
        }
      }
      specialist_substitutes: {
        Row: {
          id: string
          specialist_id: string
          substitute_id: string
          priority: number
          created_at: string
        }
        Insert: {
          id?: string
          specialist_id: string
          substitute_id: string
          priority?: number
          created_at?: string
        }
        Update: {
          id?: string
          specialist_id?: string
          substitute_id?: string
          priority?: number
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
