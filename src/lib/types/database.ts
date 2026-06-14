export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export interface Database {
  public: {
    Tables: {
      patients: {
        Row: {
          id: string
          created_at: string
          name: string
          diagnosis: string
          stage: string | null
          date_of_birth: string | null
          treatment_start: string | null
          doctor_name: string | null
          hospital: string | null
          notes: string | null
          user_id: string
        }
        Insert: Omit<Database["public"]["Tables"]["patients"]["Row"], "id" | "created_at">
        Update: Partial<Database["public"]["Tables"]["patients"]["Insert"]>
        Relationships: []
      }
      medications: {
        Row: {
          id: string
          created_at: string
          patient_id: string
          name: string
          dosage: string
          frequency: string
          start_date: string
          end_date: string | null
          notes: string | null
          is_active: boolean
          times_per_day: number
        }
        Insert: Omit<Database["public"]["Tables"]["medications"]["Row"], "id" | "created_at">
        Update: Partial<Database["public"]["Tables"]["medications"]["Insert"]>
        Relationships: []
      }
      medication_logs: {
        Row: {
          id: string
          created_at: string
          medication_id: string
          taken_at: string
          taken: boolean
          notes: string | null
        }
        Insert: Omit<Database["public"]["Tables"]["medication_logs"]["Row"], "id" | "created_at">
        Update: Partial<Database["public"]["Tables"]["medication_logs"]["Insert"]>
        Relationships: []
      }
      resources: {
        Row: {
          id: string
          created_at: string
          title: string
          url: string
          description: string | null
          category: string
          is_pinned: boolean
          added_by: string | null
        }
        Insert: Omit<Database["public"]["Tables"]["resources"]["Row"], "id" | "created_at">
        Update: Partial<Database["public"]["Tables"]["resources"]["Insert"]>
        Relationships: []
      }
      success_stories: {
        Row: {
          id: string
          created_at: string
          author_name: string
          diagnosis: string
          story: string
          treatment_duration: string | null
          is_anonymous: boolean
          approved: boolean
          user_id: string | null
        }
        Insert: Omit<Database["public"]["Tables"]["success_stories"]["Row"], "id" | "created_at">
        Update: Partial<Database["public"]["Tables"]["success_stories"]["Insert"]>
        Relationships: []
      }
      lab_results: {
        Row: {
          id: string
          created_at: string
          patient_id: string
          test_date: string
          file_name: string | null
          extracted_data: Json
          notes: string | null
        }
        Insert: Omit<Database["public"]["Tables"]["lab_results"]["Row"], "id" | "created_at">
        Update: Partial<Database["public"]["Tables"]["lab_results"]["Insert"]>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

export type Patient = Database["public"]["Tables"]["patients"]["Row"]
export type Medication = Database["public"]["Tables"]["medications"]["Row"]
export type MedicationLog = Database["public"]["Tables"]["medication_logs"]["Row"]
export type Resource = Database["public"]["Tables"]["resources"]["Row"]
export type SuccessStory = Database["public"]["Tables"]["success_stories"]["Row"]
export type LabResult = Database["public"]["Tables"]["lab_results"]["Row"]
