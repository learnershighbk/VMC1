// Database types generated from Supabase schema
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
      profiles: {
        Row: {
          id: string
          name: string
          phone: string
          email: string
          role: 'influencer' | 'advertiser'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          name: string
          phone: string
          email: string
          role: 'influencer' | 'advertiser'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          phone?: string
          email?: string
          role?: 'influencer' | 'advertiser'
          created_at?: string
          updated_at?: string
        }
      }
      terms_agreements: {
        Row: {
          id: string
          user_id: string
          terms_type: string
          agreed: boolean
          agreed_at: string
          ip_address: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          terms_type: string
          agreed?: boolean
          agreed_at?: string
          ip_address?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          terms_type?: string
          agreed?: boolean
          agreed_at?: string
          ip_address?: string | null
          created_at?: string
        }
      }
      influencer_profiles: {
        Row: {
          id: string
          user_id: string
          birth_date: string
          verification_status: 'pending' | 'verified' | 'rejected'
          verified_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          birth_date: string
          verification_status?: 'pending' | 'verified' | 'rejected'
          verified_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          birth_date?: string
          verification_status?: 'pending' | 'verified' | 'rejected'
          verified_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      influencer_channels: {
        Row: {
          id: string
          influencer_profile_id: string
          channel_type: string
          channel_name: string
          channel_url: string
          follower_count: number
          verification_status: 'pending' | 'verified' | 'rejected'
          verified_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          influencer_profile_id: string
          channel_type: string
          channel_name: string
          channel_url: string
          follower_count?: number
          verification_status?: 'pending' | 'verified' | 'rejected'
          verified_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          influencer_profile_id?: string
          channel_type?: string
          channel_name?: string
          channel_url?: string
          follower_count?: number
          verification_status?: 'pending' | 'verified' | 'rejected'
          verified_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      advertiser_profiles: {
        Row: {
          id: string
          user_id: string
          business_name: string
          location: string
          category: string
          business_registration_number: string
          phone: string | null
          representative_name: string | null
          birth_date: string | null
          verification_status: 'pending' | 'verified' | 'rejected'
          verified_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          business_name: string
          location: string
          category: string
          business_registration_number: string
          phone?: string | null
          representative_name?: string | null
          birth_date?: string | null
          verification_status?: 'pending' | 'verified' | 'rejected'
          verified_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          business_name?: string
          location?: string
          category?: string
          business_registration_number?: string
          phone?: string | null
          representative_name?: string | null
          birth_date?: string | null
          verification_status?: 'pending' | 'verified' | 'rejected'
          verified_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      campaigns: {
        Row: {
          id: string
          advertiser_profile_id: string
          title: string
          description: string | null
          store_name: string
          store_location: string
          benefits: string
          mission: string
          recruitment_start_date: string
          recruitment_end_date: string
          experience_start_date: string | null
          experience_end_date: string | null
          recruitment_count: number
          status: 'recruiting' | 'recruitment_closed' | 'selection_completed' | 'cancelled'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          advertiser_profile_id: string
          title: string
          description?: string | null
          store_name: string
          store_location: string
          benefits: string
          mission: string
          recruitment_start_date: string
          recruitment_end_date: string
          experience_start_date?: string | null
          experience_end_date?: string | null
          recruitment_count: number
          status?: 'recruiting' | 'recruitment_closed' | 'selection_completed' | 'cancelled'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          advertiser_profile_id?: string
          title?: string
          description?: string | null
          store_name?: string
          store_location?: string
          benefits?: string
          mission?: string
          recruitment_start_date?: string
          recruitment_end_date?: string
          experience_start_date?: string | null
          experience_end_date?: string | null
          recruitment_count?: number
          status?: 'recruiting' | 'recruitment_closed' | 'selection_completed' | 'cancelled'
          created_at?: string
          updated_at?: string
        }
      }
      applications: {
        Row: {
          id: string
          campaign_id: string
          influencer_profile_id: string
          message: string
          visit_date: string
          status: 'pending' | 'selected' | 'rejected'
          selected_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          campaign_id: string
          influencer_profile_id: string
          message: string
          visit_date: string
          status?: 'pending' | 'selected' | 'rejected'
          selected_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          campaign_id?: string
          influencer_profile_id?: string
          message?: string
          visit_date?: string
          status?: 'pending' | 'selected' | 'rejected'
          selected_at?: string | null
          created_at?: string
          updated_at?: string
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
