export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      user_sessions: {
        Row: {
          id: string;
          user_id: string;
          current_lesson_id: string | null;
          active_mode: "AdhdQuest" | "AutismMap" | "DyslexiaView";
          discovered_concept_ids: Json;
          unlocked_concept_ids: Json;
          completed_beat_ids: Json;
          rewards_inventory: Json;
          theme_preference: "calm" | "vivid" | "focus";
          created_at: string;
          updated_at: string;
          last_active_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          current_lesson_id?: string | null;
          active_mode?: "AdhdQuest" | "AutismMap" | "DyslexiaView";
          discovered_concept_ids?: Json;
          unlocked_concept_ids?: Json;
          completed_beat_ids?: Json;
          rewards_inventory?: Json;
          theme_preference?: "calm" | "vivid" | "focus";
          created_at?: string;
          updated_at?: string;
          last_active_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          current_lesson_id?: string | null;
          active_mode?: "AdhdQuest" | "AutismMap" | "DyslexiaView";
          discovered_concept_ids?: Json;
          unlocked_concept_ids?: Json;
          completed_beat_ids?: Json;
          rewards_inventory?: Json;
          theme_preference?: "calm" | "vivid" | "focus";
          created_at?: string;
          updated_at?: string;
          last_active_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_sessions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "users";
            referencedColumns: ["id"];
          }
        ];
      };
      learning_preferences: {
        Row: {
          id: string;
          user_id: string;
          default_neuro_profile: "AdhdQuest" | "AutismMap" | "DyslexiaView";
          adhd_settings: Json;
          autism_settings: Json;
          dyslexia_settings: Json;
          custom_theme: Json | null;
          font_settings: Json;
          accessibility_settings: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          default_neuro_profile?: "AdhdQuest" | "AutismMap" | "DyslexiaView";
          adhd_settings?: Json;
          autism_settings?: Json;
          dyslexia_settings?: Json;
          custom_theme?: Json | null;
          font_settings?: Json;
          accessibility_settings?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          default_neuro_profile?: "AdhdQuest" | "AutismMap" | "DyslexiaView";
          adhd_settings?: Json;
          autism_settings?: Json;
          dyslexia_settings?: Json;
          custom_theme?: Json | null;
          font_settings?: Json;
          accessibility_settings?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "learning_preferences_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "users";
            referencedColumns: ["id"];
          }
        ];
      };
      uploaded_textbooks: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          file_name: string | null;
          file_type: "txt" | "pdf" | "docx" | "md" | null;
          file_size_bytes: number | null;
          raw_text: string;
          raw_text_truncated: boolean;
          master_json: Json;
          master_json_version: string;
          processing_status: "pending" | "processing" | "completed" | "failed";
          processing_error: string | null;
          concept_count: number | null;
          word_count: number | null;
          estimated_reading_time_minutes: number | null;
          created_at: string;
          updated_at: string;
          processed_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          file_name?: string | null;
          file_type?: "txt" | "pdf" | "docx" | "md" | null;
          file_size_bytes?: number | null;
          raw_text: string;
          raw_text_truncated?: boolean;
          master_json: Json;
          master_json_version?: string;
          processing_status?: "pending" | "processing" | "completed" | "failed";
          processing_error?: string | null;
          concept_count?: number | null;
          word_count?: number | null;
          estimated_reading_time_minutes?: number | null;
          created_at?: string;
          updated_at?: string;
          processed_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string | null;
          file_name?: string | null;
          file_type?: "txt" | "pdf" | "docx" | "md" | null;
          file_size_bytes?: number | null;
          raw_text?: string;
          raw_text_truncated?: boolean;
          master_json?: Json;
          master_json_version?: string;
          processing_status?: "pending" | "processing" | "completed" | "failed";
          processing_error?: string | null;
          concept_count?: number | null;
          word_count?: number | null;
          estimated_reading_time_minutes?: number | null;
          created_at?: string;
          updated_at?: string;
          processed_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "uploaded_textbooks_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          }
        ];
      };
      storage_references: {
        Row: {
          id: string;
          textbook_id: string;
          user_id: string;
          storage_bucket: string;
          storage_path: string;
          public_url: string;
          file_size_bytes: number;
          checksum: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          textbook_id: string;
          user_id: string;
          storage_bucket: string;
          storage_path: string;
          public_url: string;
          file_size_bytes: number;
          checksum?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          textbook_id?: string;
          user_id?: string;
          storage_bucket?: string;
          storage_path?: string;
          public_url?: string;
          file_size_bytes?: number;
          checksum?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "storage_references_textbook_id_fkey";
            columns: ["textbook_id"];
            isOneToOne: false;
            referencedRelation: "uploaded_textbooks";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "storage_references_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      get_or_create_session: {
        Args: { p_user_id: string };
        Returns: Json;
      };
      update_session_activity: {
        Args: { p_user_id: string };
        Returns: undefined;
      };
      exec_sql: {
        Args: { sql: string };
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type PublicSchema = Database[Extract<keyof Database, "public">];

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema["Tables"] & PublicSchema["Views"])
  ? (PublicSchema["Tables"] & PublicSchema["Views"])[PublicTableNameOrOptions] extends {
      Row: infer R;
    }
    ? R
    : never
  : never;

export type TablesInsert<
  PublicTableNameOrOptions extends keyof PublicSchema["Tables"] | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
  ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
      Insert: infer I;
    }
    ? I
    : never
  : never;

export type TablesUpdate<
  PublicTableNameOrOptions extends keyof PublicSchema["Tables"] | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
  ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
      Update: infer U;
    }
    ? U
    : never
  : never;

export type Enums<
  PublicEnumNameOrOptions extends keyof PublicSchema["Enums"] | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema["Enums"]
  ? PublicSchema["Enums"][PublicEnumNameOrOptions]
  : never;
