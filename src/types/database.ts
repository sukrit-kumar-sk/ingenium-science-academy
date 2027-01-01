/**
 * Supabase Database TypeScript definitions for Ingenium Science Academy.
 *
 * Matches migrations:
 * - supabase/migrations/20270101000001_enums_and_core_schema.sql
 * - supabase/migrations/20270101000002_helper_functions_and_rls.sql
 * - supabase/migrations/20270101000003_public_views_rpc_and_storage.sql
 *
 * Regenerate automatically once local Supabase is running:
 *   npx supabase gen types typescript --local > src/types/database.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "12";
  };
  public: {
    Tables: {
      announcements: {
        Row: {
          action_href: string | null;
          action_label: string | null;
          active: boolean;
          camp_year: number;
          created_at: string;
          created_by: string | null;
          division_id: number | null;
          expires_at: string | null;
          id: string;
          message: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          action_href?: string | null;
          action_label?: string | null;
          active?: boolean;
          camp_year?: number;
          created_at?: string;
          created_by?: string | null;
          division_id?: number | null;
          expires_at?: string | null;
          id?: string;
          message: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          action_href?: string | null;
          action_label?: string | null;
          active?: boolean;
          camp_year?: number;
          created_at?: string;
          created_by?: string | null;
          division_id?: number | null;
          expires_at?: string | null;
          id?: string;
          message?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "announcements_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "announcements_division_id_fkey";
            columns: ["division_id"];
            isOneToOne: false;
            referencedRelation: "divisions";
            referencedColumns: ["id"];
          },
        ];
      };
      assignments: {
        Row: {
          allow_upload: boolean;
          camp_year: number;
          created_at: string;
          division_id: number;
          due_at: string | null;
          google_doc_link: string | null;
          id: number;
          image_urls: string[];
          instructions: string;
          is_published: boolean;
          quiz: Json | null;
          subject_id: number;
          title: string;
          updated_at: string;
        };
        Insert: {
          allow_upload?: boolean;
          camp_year?: number;
          created_at?: string;
          division_id: number;
          due_at?: string | null;
          google_doc_link?: string | null;
          id?: number;
          image_urls?: string[];
          instructions: string;
          is_published?: boolean;
          quiz?: Json | null;
          subject_id: number;
          title: string;
          updated_at?: string;
        };
        Update: {
          allow_upload?: boolean;
          camp_year?: number;
          created_at?: string;
          division_id?: number;
          due_at?: string | null;
          google_doc_link?: string | null;
          id?: number;
          image_urls?: string[];
          instructions?: string;
          is_published?: boolean;
          quiz?: Json | null;
          subject_id?: number;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "assignments_division_id_fkey";
            columns: ["division_id"];
            isOneToOne: false;
            referencedRelation: "divisions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "assignments_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "subjects";
            referencedColumns: ["id"];
          },
        ];
      };
      attendance: {
        Row: {
          created_at: string;
          id: string;
          marked_at: string;
          marked_by: string | null;
          present: boolean;
          session_id: number;
          student_id: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          marked_at?: string;
          marked_by?: string | null;
          present?: boolean;
          session_id: number;
          student_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          marked_at?: string;
          marked_by?: string | null;
          present?: boolean;
          session_id?: number;
          student_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "attendance_marked_by_fkey";
            columns: ["marked_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "attendance_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "sessions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "attendance_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
        ];
      };
      badges_earned: {
        Row: {
          badge_key: string;
          created_at: string;
          earned_at: string;
          id: string;
          student_id: string;
          subject_id: number | null;
          updated_at: string;
          xp_awarded: number;
        };
        Insert: {
          badge_key: string;
          created_at?: string;
          earned_at?: string;
          id?: string;
          student_id: string;
          subject_id?: number | null;
          updated_at?: string;
          xp_awarded?: number;
        };
        Update: {
          badge_key?: string;
          created_at?: string;
          earned_at?: string;
          id?: string;
          student_id?: string;
          subject_id?: number | null;
          updated_at?: string;
          xp_awarded?: number;
        };
        Relationships: [
          {
            foreignKeyName: "badges_earned_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "badges_earned_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "subjects";
            referencedColumns: ["id"];
          },
        ];
      };
      consents: {
        Row: {
          accepted: boolean;
          accepted_at: string;
          consent_type: Database["public"]["Enums"]["consent_type"];
          created_at: string;
          id: string;
          parent_id: string;
          policy_version: string;
          student_id: string;
          updated_at: string;
        };
        Insert: {
          accepted: boolean;
          accepted_at?: string;
          consent_type: Database["public"]["Enums"]["consent_type"];
          created_at?: string;
          id?: string;
          parent_id: string;
          policy_version?: string;
          student_id: string;
          updated_at?: string;
        };
        Update: {
          accepted?: boolean;
          accepted_at?: string;
          consent_type?: Database["public"]["Enums"]["consent_type"];
          created_at?: string;
          id?: string;
          parent_id?: string;
          policy_version?: string;
          student_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "consents_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "consents_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
        ];
      };
      contact_messages: {
        Row: {
          created_at: string;
          email: string;
          id: string;
          is_read: boolean;
          message: string;
          name: string;
          read_by: string | null;
          subject: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          email: string;
          id?: string;
          is_read?: boolean;
          message: string;
          name: string;
          read_by?: string | null;
          subject: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          id?: string;
          is_read?: boolean;
          message?: string;
          name?: string;
          read_by?: string | null;
          subject?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "contact_messages_read_by_fkey";
            columns: ["read_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      divisions: {
        Row: {
          camp_year: number;
          capacity: number;
          classroom_code: string | null;
          classroom_link: string | null;
          created_at: string;
          id: number;
          name: string;
          recommended_grades: string;
          slug: string;
          sort_order: number;
          updated_at: string;
        };
        Insert: {
          camp_year?: number;
          capacity: number;
          classroom_code?: string | null;
          classroom_link?: string | null;
          created_at?: string;
          id?: number;
          name: string;
          recommended_grades: string;
          slug: string;
          sort_order?: number;
          updated_at?: string;
        };
        Update: {
          camp_year?: number;
          capacity?: number;
          classroom_code?: string | null;
          classroom_link?: string | null;
          created_at?: string;
          id?: number;
          name?: string;
          recommended_grades?: string;
          slug?: string;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      email_logs: {
        Row: {
          created_at: string;
          error_message: string | null;
          id: string;
          provider_message_id: string | null;
          recipient_email: string;
          sent_at: string;
          status: string;
          subject: string;
          template_key: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          error_message?: string | null;
          id?: string;
          provider_message_id?: string | null;
          recipient_email: string;
          sent_at?: string;
          status: string;
          subject: string;
          template_key: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          error_message?: string | null;
          id?: string;
          provider_message_id?: string | null;
          recipient_email?: string;
          sent_at?: string;
          status?: string;
          subject?: string;
          template_key?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      emergency_contacts: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          phone: string;
          student_id: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          phone: string;
          student_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          phone?: string;
          student_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "emergency_contacts_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: true;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
        ];
      };
      feedback_responses: {
        Row: {
          allow_public_testimonial: boolean;
          camp_year: number;
          created_at: string;
          favorite_part: string | null;
          id: string;
          improvement_suggestion: string | null;
          rating: number;
          respondent_profile_id: string;
          respondent_role: Database["public"]["Enums"]["feedback_respondent_role"];
          student_id: string | null;
          testimonial: string | null;
          updated_at: string;
        };
        Insert: {
          allow_public_testimonial?: boolean;
          camp_year?: number;
          created_at?: string;
          favorite_part?: string | null;
          id?: string;
          improvement_suggestion?: string | null;
          rating: number;
          respondent_profile_id: string;
          respondent_role: Database["public"]["Enums"]["feedback_respondent_role"];
          student_id?: string | null;
          testimonial?: string | null;
          updated_at?: string;
        };
        Update: {
          allow_public_testimonial?: boolean;
          camp_year?: number;
          created_at?: string;
          favorite_part?: string | null;
          id?: string;
          improvement_suggestion?: string | null;
          rating?: number;
          respondent_profile_id?: string;
          respondent_role?: Database["public"]["Enums"]["feedback_respondent_role"];
          student_id?: string | null;
          testimonial?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "feedback_responses_respondent_profile_id_fkey";
            columns: ["respondent_profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "feedback_responses_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          email: string;
          full_name: string;
          id: string;
          phone: string | null;
          role: Database["public"]["Enums"]["user_role"];
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          email: string;
          full_name: string;
          id: string;
          phone?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          full_name?: string;
          id?: string;
          phone?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          updated_at?: string;
        };
        Relationships: [];
      };
      sessions: {
        Row: {
          agenda: string | null;
          camp_year: number;
          classroom_link: string | null;
          created_at: string;
          division_id: number;
          ends_at: string;
          id: number;
          meet_link: string | null;
          recording_link: string | null;
          starts_at: string;
          subject_id: number;
          updated_at: string;
        };
        Insert: {
          agenda?: string | null;
          camp_year?: number;
          classroom_link?: string | null;
          created_at?: string;
          division_id: number;
          ends_at: string;
          id?: number;
          meet_link?: string | null;
          recording_link?: string | null;
          starts_at: string;
          subject_id: number;
          updated_at?: string;
        };
        Update: {
          agenda?: string | null;
          camp_year?: number;
          classroom_link?: string | null;
          created_at?: string;
          division_id?: number;
          ends_at?: string;
          id?: number;
          meet_link?: string | null;
          recording_link?: string | null;
          starts_at?: string;
          subject_id?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "sessions_division_id_fkey";
            columns: ["division_id"];
            isOneToOne: false;
            referencedRelation: "divisions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sessions_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "subjects";
            referencedColumns: ["id"];
          },
        ];
      };
      settings: {
        Row: {
          created_at: string;
          description: string | null;
          is_public: boolean;
          key: string;
          updated_at: string;
          value: Json;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          is_public?: boolean;
          key: string;
          updated_at?: string;
          value: Json;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          is_public?: boolean;
          key?: string;
          updated_at?: string;
          value?: Json;
        };
        Relationships: [];
      };
      staff_invites: {
        Row: {
          accepted_at: string | null;
          created_at: string;
          email: string;
          expires_at: string;
          id: string;
          invited_by: string | null;
          token_hash: string;
          updated_at: string;
        };
        Insert: {
          accepted_at?: string | null;
          created_at?: string;
          email: string;
          expires_at: string;
          id?: string;
          invited_by?: string | null;
          token_hash: string;
          updated_at?: string;
        };
        Update: {
          accepted_at?: string | null;
          created_at?: string;
          email?: string;
          expires_at?: string;
          id?: string;
          invited_by?: string | null;
          token_hash?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "staff_invites_invited_by_fkey";
            columns: ["invited_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      staff_teachers: {
        Row: {
          bio: string;
          camp_year: number;
          created_at: string;
          fun_fact: string | null;
          id: string;
          is_active: boolean;
          name: string;
          photo_url: string | null;
          profile_id: string | null;
          role_title: string;
          sort_order: number;
          updated_at: string;
        };
        Insert: {
          bio: string;
          camp_year?: number;
          created_at?: string;
          fun_fact?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          photo_url?: string | null;
          profile_id?: string | null;
          role_title: string;
          sort_order?: number;
          updated_at?: string;
        };
        Update: {
          bio?: string;
          camp_year?: number;
          created_at?: string;
          fun_fact?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          photo_url?: string | null;
          profile_id?: string | null;
          role_title?: string;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "staff_teachers_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      students: {
        Row: {
          auth_user_id: string | null;
          birth_date: string;
          camp_year: number;
          created_at: string;
          division_id: number;
          first_name: string;
          google_email: string | null;
          grade: number;
          id: string;
          interests: string | null;
          last_name: string;
          parent_id: string;
          photo_consent: boolean;
          school: string | null;
          status: Database["public"]["Enums"]["registration_status"];
          updated_at: string;
          username: string;
        };
        Insert: {
          auth_user_id?: string | null;
          birth_date: string;
          camp_year?: number;
          created_at?: string;
          division_id: number;
          first_name: string;
          google_email?: string | null;
          grade: number;
          id?: string;
          interests?: string | null;
          last_name: string;
          parent_id: string;
          photo_consent?: boolean;
          school?: string | null;
          status?: Database["public"]["Enums"]["registration_status"];
          updated_at?: string;
          username: string;
        };
        Update: {
          auth_user_id?: string | null;
          birth_date?: string;
          camp_year?: number;
          created_at?: string;
          division_id?: number;
          first_name?: string;
          google_email?: string | null;
          grade?: number;
          id?: string;
          interests?: string | null;
          last_name?: string;
          parent_id?: string;
          photo_consent?: boolean;
          school?: string | null;
          status?: Database["public"]["Enums"]["registration_status"];
          updated_at?: string;
          username?: string;
        };
        Relationships: [
          {
            foreignKeyName: "students_division_id_fkey";
            columns: ["division_id"];
            isOneToOne: false;
            referencedRelation: "divisions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "students_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      subjects: {
        Row: {
          accent_color: string;
          camp_year: number;
          created_at: string;
          date: string;
          day_number: number;
          description: string;
          icon_name: string;
          id: number;
          image_url: string | null;
          paired_subject_id: number | null;
          real_world_application: string;
          slug: string;
          teacher_id: string | null;
          title: string;
          updated_at: string;
          week: number;
        };
        Insert: {
          accent_color: string;
          camp_year?: number;
          created_at?: string;
          date: string;
          day_number: number;
          description: string;
          icon_name: string;
          id?: number;
          image_url?: string | null;
          paired_subject_id?: number | null;
          real_world_application: string;
          slug: string;
          teacher_id?: string | null;
          title: string;
          updated_at?: string;
          week: number;
        };
        Update: {
          accent_color?: string;
          camp_year?: number;
          created_at?: string;
          date?: string;
          day_number?: number;
          description?: string;
          icon_name?: string;
          id?: number;
          image_url?: string | null;
          paired_subject_id?: number | null;
          real_world_application?: string;
          slug?: string;
          teacher_id?: string | null;
          title?: string;
          updated_at?: string;
          week?: number;
        };
        Relationships: [
          {
            foreignKeyName: "subjects_paired_subject_id_fkey";
            columns: ["paired_subject_id"];
            isOneToOne: false;
            referencedRelation: "subjects";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "subjects_teacher_id_fkey";
            columns: ["teacher_id"];
            isOneToOne: false;
            referencedRelation: "staff_teachers";
            referencedColumns: ["id"];
          },
        ];
      };
      submissions: {
        Row: {
          answer: string | null;
          assignment_id: number;
          created_at: string;
          feedback: string | null;
          file_path: string | null;
          id: string;
          quiz_answers: Json | null;
          quiz_score: number | null;
          reviewed_at: string | null;
          reviewed_by: string | null;
          score: number | null;
          status: Database["public"]["Enums"]["submission_status"];
          student_id: string;
          submitted_at: string | null;
          updated_at: string;
        };
        Insert: {
          answer?: string | null;
          assignment_id: number;
          created_at?: string;
          feedback?: string | null;
          file_path?: string | null;
          id?: string;
          quiz_answers?: Json | null;
          quiz_score?: number | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          score?: number | null;
          status?: Database["public"]["Enums"]["submission_status"];
          student_id: string;
          submitted_at?: string | null;
          updated_at?: string;
        };
        Update: {
          answer?: string | null;
          assignment_id?: number;
          created_at?: string;
          feedback?: string | null;
          file_path?: string | null;
          id?: string;
          quiz_answers?: Json | null;
          quiz_score?: number | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          score?: number | null;
          status?: Database["public"]["Enums"]["submission_status"];
          student_id?: string;
          submitted_at?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "submissions_assignment_id_fkey";
            columns: ["assignment_id"];
            isOneToOne: false;
            referencedRelation: "assignments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "submissions_reviewed_by_fkey";
            columns: ["reviewed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "submissions_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      public_divisions: {
        Row: {
          camp_year: number | null;
          capacity: number | null;
          id: number | null;
          name: string | null;
          recommended_grades: string | null;
          seats_left: number | null;
          slug: string | null;
          sort_order: number | null;
        };
        Relationships: [];
      };
      public_sessions: {
        Row: {
          agenda: string | null;
          camp_year: number | null;
          division_id: number | null;
          ends_at: string | null;
          id: number | null;
          starts_at: string | null;
          subject_id: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "sessions_division_id_fkey";
            columns: ["division_id"];
            isOneToOne: false;
            referencedRelation: "divisions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sessions_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "subjects";
            referencedColumns: ["id"];
          },
        ];
      };
      public_teachers: {
        Row: {
          bio: string | null;
          camp_year: number | null;
          fun_fact: string | null;
          id: string | null;
          name: string | null;
          photo_url: string | null;
          role_title: string | null;
          sort_order: number | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      current_student_division_id: {
        Args: Record<PropertyKey, never>;
        Returns: number | null;
      };
      current_student_id: {
        Args: Record<PropertyKey, never>;
        Returns: string | null;
      };
      division_seats_left: {
        Args: {
          p_division_id: number;
        };
        Returns: number | null;
      };
      get_approved_student_sessions: {
        Args: Record<PropertyKey, never>;
        Returns: {
          agenda: string | null;
          camp_year: number;
          classroom_link: string | null;
          division_classroom_code: string | null;
          division_classroom_link: string | null;
          division_id: number;
          ends_at: string;
          id: number;
          meet_link: string | null;
          recording_link: string | null;
          starts_at: string;
          subject_id: number;
        }[];
      };
      get_parent_approved_child_links: {
        Args: {
          p_student_id: string;
        };
        Returns: {
          camp_year: number;
          division_classroom_code: string | null;
          division_classroom_link: string | null;
          division_id: number;
          division_name: string;
          ends_at: string;
          recording_link: string | null;
          session_id: number;
          starts_at: string;
          subject_id: number;
        }[];
      };
      is_approved_student: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      is_parent_of: {
        Args: {
          p_student_id: string;
        };
        Returns: boolean;
      };
      is_staff: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: {
      consent_type:
        "parental_registration" | "photo_recording" | "code_of_conduct";
      feedback_respondent_role: "parent" | "student";
      registration_status: "pending" | "approved" | "waitlist" | "rejected";
      submission_status: "draft" | "submitted" | "reviewed";
      user_role: "student" | "parent" | "staff";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;
type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof DatabaseWithoutInternals,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      consent_type: [
        "parental_registration",
        "photo_recording",
        "code_of_conduct",
      ],
      feedback_respondent_role: ["parent", "student"],
      registration_status: ["pending", "approved", "waitlist", "rejected"],
      submission_status: ["draft", "submitted", "reviewed"],
      user_role: ["student", "parent", "staff"],
    },
  },
} as const;
