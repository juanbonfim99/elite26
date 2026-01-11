export type UserRole = 'client' | 'specialist' | 'admin'
export type ProductType = 'individual' | 'business'
export type SubscriptionStatus = 'active' | 'paused' | 'completed' | 'cancelled'
export type CallStatus = 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'
export type SpecialistStatus = 'available' | 'temporarily_unavailable' | 'suspended'
export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'

export interface User {
  id: string
  auth_id: string | null
  name: string
  email: string
  phone: string | null
  company_name: string | null
  avatar_url: string | null
  role: UserRole
  whatsapp_number: string | null
  status: SpecialistStatus | null
  google_calendar_token: string | null
  google_calendar_id: string | null
  call_interval_minutes: number | null
  created_at: string | null
  updated_at: string | null
}

export interface Product {
  id: string
  name: string
  type: ProductType
  total_calls: number
  description: string | null
  is_active: boolean
  days_between_calls: number // Dias mínimos entre uma call e outra
  availability_window_days: number // Dias de antecedência que pode agendar
  created_at: string
}

export interface Subscription {
  id: string
  client_id: string
  product_id: string
  specialist_id: string
  total_calls: number
  remaining_calls: number
  status: SubscriptionStatus
  start_date: string
  end_date: string | null
  specialist_notes: string | null
  created_at: string
  updated_at: string
  // Joined data
  client?: User
  product?: Product
  specialist?: User
}

export interface Call {
  id: string
  subscription_id: string
  specialist_id: string
  participant_name: string
  participant_email: string
  is_client_participating: boolean
  scheduled_at: string
  google_event_id: string | null
  meet_link: string | null
  status: CallStatus
  topic: string | null
  client_notes: string | null
  specialist_notes: string | null
  created_at: string
  updated_at: string
  completed_at: string | null
  // Joined data
  subscription?: Subscription
  specialist?: User
  evaluation?: CallEvaluation
}

export interface CallEvaluation {
  rating: number
  comment: string | null
  evaluated_at: string
}

export interface SpecialistAvailability {
  id: string
  specialist_id: string
  day_of_week: DayOfWeek
  start_time: string
  end_time: string
  is_available: boolean | null
  created_at: string | null
  last_updated_by: string | null
  last_updated_at: string | null
}

export interface SpecialistSubstitute {
  id: string
  specialist_id: string
  substitute_id: string
  priority: number
  created_at: string
  substitute?: User
}
