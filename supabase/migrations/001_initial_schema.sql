-- ============================================================
-- Edu-Kernel Supabase Schema Migration
-- Database: PostgreSQL 15+ (Supabase)
-- Description: Initial schema with RLS policies for user data
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- TABLE: user_sessions
-- Purpose: Track active learning sessions with progress state
-- ============================================================
CREATE TABLE IF NOT EXISTS public.user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Current learning state
    current_lesson_id UUID NULL,
    active_mode VARCHAR(20) NOT NULL DEFAULT 'AdhdQuest' 
        CHECK (active_mode IN ('AdhdQuest', 'AutismMap', 'DyslexiaView')),
    
    -- Progress tracking (stored as JSON arrays for flexibility)
    discovered_concept_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    unlocked_concept_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    completed_beat_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    
    -- Rewards inventory
    rewards_inventory JSONB NOT NULL DEFAULT '[]'::jsonb,
    
    -- Theme preference
    theme_preference VARCHAR(10) NOT NULL DEFAULT 'vivid'
        CHECK (theme_preference IN ('calm', 'vivid', 'focus')),
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    last_active_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT user_sessions_user_id_unique UNIQUE (user_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON public.user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_updated_at ON public.user_sessions(updated_at);

-- Trigger to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_sessions_updated_at
    BEFORE UPDATE ON public.user_sessions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- TABLE: learning_preferences
-- Purpose: Store neuro-profile and UI customization settings
-- ============================================================
CREATE TABLE IF NOT EXISTS public.learning_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Neuro-profile (primary learning mode preference)
    default_neuro_profile VARCHAR(20) NOT NULL DEFAULT 'AdhdQuest'
        CHECK (default_neuro_profile IN ('AdhdQuest', 'AutismMap', 'DyslexiaView')),
    
    -- ADHD Mode Settings
    adhd_settings JSONB NOT NULL DEFAULT jsonb_build_object(
        'kineticIntensity', 5,
        'soundEnabled', true,
        'particleDensity', 'medium',
        'motionSensitivity', 'normal'
    ),
    
    -- Autism Mode Settings
    autism_settings JSONB NOT NULL DEFAULT jsonb_build_object(
        'detailLevel', 'standard',
        'colorCoding', true,
        'logicMapZoom', 1.0,
        'showConnections', true,
        'reduceAnimations', false
    ),
    
    -- Dyslexia Mode Settings
    dyslexia_settings JSONB NOT NULL DEFAULT jsonb_build_object(
        'fontFamily', 'opendyslexic',
        'lineSpacing', 'relaxed',
        'overlayTint', 'cream',
        'readingSpeed', 1.0,
        'highlightColor', '#fef3c7',
        'wordSpacing', 'wide'
    ),
    
    -- Global UI Theme (hex codes)
    custom_theme JSONB NULL, -- Optional override: {primary: "#hex", background: "#hex", etc.}
    
    -- Font settings
    font_settings JSONB NOT NULL DEFAULT jsonb_build_object(
        'family', 'system',
        'size', 'medium',
        'weight', 'normal',
        'letterSpacing', 'normal'
    ),
    
    -- Accessibility settings
    accessibility_settings JSONB NOT NULL DEFAULT jsonb_build_object(
        'reducedMotion', false,
        'highContrast', false,
        'screenReaderOptimized', false
    ),
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT learning_preferences_user_id_unique UNIQUE (user_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_learning_preferences_user_id ON public.learning_preferences(user_id);

-- Auto-update trigger
CREATE TRIGGER update_learning_preferences_updated_at
    BEFORE UPDATE ON public.learning_preferences
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- TABLE: uploaded_textbooks
-- Purpose: Store lesson content and generated Master JSON
-- CRITICAL: Uses JSONB for Master JSON to handle large documents
-- ============================================================
CREATE TABLE IF NOT EXISTS public.uploaded_textbooks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Metadata
    title VARCHAR(255) NOT NULL,
    description TEXT NULL,
    file_name VARCHAR(255) NULL,
    file_type VARCHAR(50) NULL CHECK (file_type IN ('txt', 'pdf', 'docx', 'md', null)),
    file_size_bytes INTEGER NULL CHECK (file_size_bytes > 0),
    
    -- Content storage (optimized for large texts)
    -- NOTE: For files > 1MB, use Supabase Storage and store reference here
    raw_text TEXT NOT NULL,
    raw_text_truncated BOOLEAN NOT NULL DEFAULT FALSE, -- True if text was truncated
    
    -- Master JSON (generated by Gemini)
    -- Using JSONB for efficient querying and indexing
    master_json JSONB NOT NULL,
    master_json_version VARCHAR(10) NOT NULL DEFAULT '1.0',
    
    -- Processing status
    processing_status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (processing_status IN ('pending', 'processing', 'completed', 'failed')),
    processing_error TEXT NULL,
    
    -- Statistics
    concept_count INTEGER NULL,
    word_count INTEGER NULL,
    estimated_reading_time_minutes INTEGER NULL,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    processed_at TIMESTAMP WITH TIME ZONE NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_uploaded_textbooks_user_id ON public.uploaded_textbooks(user_id);
CREATE INDEX IF NOT EXISTS idx_uploaded_textbooks_created_at ON public.uploaded_textbooks(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_uploaded_textbooks_status ON public.uploaded_textbooks(processing_status);

-- GIN index for JSONB queries on master_json
CREATE INDEX IF NOT EXISTS idx_uploaded_textbooks_master_json_gin 
    ON public.uploaded_textbooks USING GIN (master_json jsonb_path_ops);

-- Auto-update trigger
CREATE TRIGGER update_uploaded_textbooks_updated_at
    BEFORE UPDATE ON public.uploaded_textbooks
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- TABLE: storage_references (for large files)
-- Purpose: Link to Supabase Storage for files > 1MB
-- ============================================================
CREATE TABLE IF NOT EXISTS public.storage_references (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    textbook_id UUID NOT NULL REFERENCES public.uploaded_textbooks(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Storage metadata
    storage_bucket VARCHAR(100) NOT NULL,
    storage_path VARCHAR(500) NOT NULL,
    public_url TEXT NOT NULL,
    
    -- File metadata
    file_size_bytes BIGINT NOT NULL,
    checksum VARCHAR(64) NULL, -- SHA-256 for integrity
    
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_storage_references_textbook_id ON public.storage_references(textbook_id);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uploaded_textbooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.storage_references ENABLE ROW LEVEL SECURITY;

-- Force RLS for table owners too
ALTER TABLE public.user_sessions FORCE ROW LEVEL SECURITY;
ALTER TABLE public.learning_preferences FORCE ROW LEVEL SECURITY;
ALTER TABLE public.uploaded_textbooks FORCE ROW LEVEL SECURITY;
ALTER TABLE public.storage_references FORCE ROW LEVEL SECURITY;

-- ============================================================
-- RLS POLICY: user_sessions
-- Users can only access their own sessions
-- ============================================================
CREATE POLICY "Users can view own sessions" 
    ON public.user_sessions FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions" 
    ON public.user_sessions FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions" 
    ON public.user_sessions FOR UPDATE 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own sessions" 
    ON public.user_sessions FOR DELETE 
    USING (auth.uid() = user_id);

-- ============================================================
-- RLS POLICY: learning_preferences
-- Users can only access their own preferences
-- ============================================================
CREATE POLICY "Users can view own preferences" 
    ON public.learning_preferences FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own preferences" 
    ON public.learning_preferences FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences" 
    ON public.learning_preferences FOR UPDATE 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own preferences" 
    ON public.learning_preferences FOR DELETE 
    USING (auth.uid() = user_id);

-- ============================================================
-- RLS POLICY: uploaded_textbooks
-- Users can only access their own textbooks
-- ============================================================
CREATE POLICY "Users can view own textbooks" 
    ON public.uploaded_textbooks FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own textbooks" 
    ON public.uploaded_textbooks FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own textbooks" 
    ON public.uploaded_textbooks FOR UPDATE 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own textbooks" 
    ON public.uploaded_textbooks FOR DELETE 
    USING (auth.uid() = user_id);

-- ============================================================
-- RLS POLICY: storage_references
-- Users can only access their own storage references
-- ============================================================
CREATE POLICY "Users can view own storage refs" 
    ON public.storage_references FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own storage refs" 
    ON public.storage_references FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own storage refs" 
    ON public.storage_references FOR DELETE 
    USING (auth.uid() = user_id);

-- ============================================================
-- FUNCTIONS FOR APPLICATION USE
-- ============================================================

-- Function to get or create user session
CREATE OR REPLACE FUNCTION get_or_create_session(p_user_id UUID)
RETURNS JSONB AS $$
DECLARE
    v_session JSONB;
BEGIN
    -- Try to get existing session
    SELECT to_jsonb(s.*) INTO v_session
    FROM public.user_sessions s
    WHERE s.user_id = p_user_id;
    
    -- If no session exists, create one
    IF v_session IS NULL THEN
        INSERT INTO public.user_sessions (user_id)
        VALUES (p_user_id)
        RETURNING to_jsonb(user_sessions.*) INTO v_session;
    END IF;
    
    RETURN v_session;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to update last_active timestamp
CREATE OR REPLACE FUNCTION update_session_activity(p_user_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE public.user_sessions
    SET last_active_at = NOW()
    WHERE user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- GRANTS
-- ============================================================

-- Grant access to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_sessions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.learning_preferences TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.uploaded_textbooks TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.storage_references TO authenticated;

-- Grant function execution
GRANT EXECUTE ON FUNCTION get_or_create_session(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION update_session_activity(UUID) TO authenticated;

-- ============================================================
-- OPTIMIZATION NOTES
-- ============================================================

/*
MASTER JSON SIZE CONSIDERATIONS:
- PostgreSQL JSONB has a 1GB limit per field (generous)
- However, large JSON affects query performance
- Recommended: Master JSON < 10MB for optimal performance
- For very large lessons, consider:
  1. Splitting into multiple lessons
  2. Compressing raw_text separately
  3. Using storage_references for the original file

TEXT COLUMN LIMITS:
- TEXT type has no practical limit (TOAST storage)
- Individual rows limited to 1.6TB (not a concern)
- For raw_text > 10MB, consider Supabase Storage

PERFORMANCE TIPS:
1. Use specific JSONB path queries with GIN index
2. Avoid SELECT * when master_json is large
3. Paginate textbook listings
4. Archive old sessions if needed
*/
