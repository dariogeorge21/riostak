-- Source of Truth: Riostak Database Schema
-- Maintained in sync with supabase/migrations/ per CLAUDE.md Section 11

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. ADMIN USERS TABLE (Table-based auth with bcrypt hashing)
CREATE TABLE IF NOT EXISTS public.admin_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'admin',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_users_username ON public.admin_users(username);

-- 2. ADMIN SESSIONS TABLE (Server-side session management)
CREATE TABLE IF NOT EXISTS public.admin_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.admin_users(id) ON DELETE CASCADE,
    session_token TEXT NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_token ON public.admin_sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires_at ON public.admin_sessions(expires_at);

-- 3. VIDEOS TABLE (Curated Lectures, Somatic Praxis & Symposium Recordings)
CREATE TABLE IF NOT EXISTS public.videos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(255) NOT NULL UNIQUE,
    index_code VARCHAR(20) NOT NULL,
    category VARCHAR(100) NOT NULL DEFAULT 'Lectures',
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    youtube_url TEXT NOT NULL,
    duration VARCHAR(30) NOT NULL DEFAULT '15:00',
    speaker_name VARCHAR(120) NOT NULL DEFAULT 'RIOSTAK Faculty',
    speaker_title VARCHAR(150) NOT NULL DEFAULT 'Academic Fellow',
    key_takeaways TEXT[] NOT NULL DEFAULT '{}',
    status VARCHAR(20) NOT NULL DEFAULT 'published',
    sort_order INTEGER NOT NULL DEFAULT 0,
    published_at TIMESTAMPTZ DEFAULT now(),
    created_by UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_videos_slug ON public.videos(slug);
CREATE INDEX IF NOT EXISTS idx_videos_status_sort_order ON public.videos(status, sort_order ASC, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_videos_category ON public.videos(category);

-- 4. ARTICLES TABLE (Long-Form Essays, Research Briefs & Analytical Commentary)
CREATE TABLE IF NOT EXISTS public.articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(255) NOT NULL UNIQUE,
    index_code VARCHAR(20) NOT NULL,
    category VARCHAR(100) NOT NULL DEFAULT 'Research Briefs',
    title VARCHAR(255) NOT NULL,
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    author_name VARCHAR(120) NOT NULL DEFAULT 'RIOSTAK Fellowship',
    author_title VARCHAR(150) NOT NULL DEFAULT 'Academic Secretariat',
    reading_time VARCHAR(30) NOT NULL DEFAULT '6 min read',
    status VARCHAR(20) NOT NULL DEFAULT 'published',
    published_at TIMESTAMPTZ DEFAULT now(),
    created_by UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_articles_slug ON public.articles(slug);
CREATE INDEX IF NOT EXISTS idx_articles_status_published_at ON public.articles(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_category ON public.articles(category);

-- 5. BOOKS TABLE (Foundational Texts, Institute Editions & Annotated Library)
CREATE TABLE IF NOT EXISTS public.books (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(255) NOT NULL UNIQUE,
    index_code VARCHAR(20) NOT NULL,
    category VARCHAR(100) NOT NULL DEFAULT 'Foundational Texts',
    title VARCHAR(255) NOT NULL,
    subtitle TEXT NOT NULL DEFAULT '',
    author VARCHAR(150) NOT NULL,
    isbn VARCHAR(40) NOT NULL DEFAULT '',
    publication_year VARCHAR(10) NOT NULL DEFAULT '2026',
    page_count INTEGER NOT NULL DEFAULT 240,
    publisher VARCHAR(150) NOT NULL DEFAULT 'RIOSTAK Press',
    synopsis TEXT NOT NULL,
    key_takeaways TEXT[] NOT NULL DEFAULT '{}',
    cover_image TEXT,
    external_url TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'published',
    sort_order INTEGER NOT NULL DEFAULT 0,
    published_at TIMESTAMPTZ DEFAULT now(),
    created_by UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_books_slug ON public.books(slug);
CREATE INDEX IF NOT EXISTS idx_books_status_sort_order ON public.books(status, sort_order ASC, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_books_category ON public.books(category);

-- 6. COURSES TABLE (Normalized Course Offerings with YouTube Video Embeds)
CREATE TABLE IF NOT EXISTS public.courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(100) NOT NULL UNIQUE,
    index_code VARCHAR(10) NOT NULL,
    title VARCHAR(255) NOT NULL,
    subtitle TEXT NOT NULL,
    tags VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    extended_body TEXT NOT NULL,
    format VARCHAR(100) NOT NULL,
    syllabus_highlights TEXT[] NOT NULL DEFAULT '{}',
    youtube_url TEXT NOT NULL,
    image_src TEXT NOT NULL DEFAULT '/images/offering-courses.jpg',
    image_alt TEXT NOT NULL DEFAULT 'RIOSTAK course offering',
    caption VARCHAR(100) NOT NULL DEFAULT 'Curriculum // Autumn 2026',
    frame_class_name VARCHAR(100) DEFAULT 'bg-primary-container',
    accent_class_name VARCHAR(100) DEFAULT '-bottom-3 -right-3 h-2/3 w-2/3 bg-secondary-container',
    image_class_name VARCHAR(100) DEFAULT '',
    status VARCHAR(20) NOT NULL DEFAULT 'published',
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_by UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_courses_slug ON public.courses(slug);
CREATE INDEX IF NOT EXISTS idx_courses_status_sort_order ON public.courses(status, sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_courses_index_code ON public.courses(index_code);

-- 6. CONTACT SUBMISSIONS TABLE (Institutional Inquiries from /contact)
CREATE TABLE IF NOT EXISTS public.contact_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_id VARCHAR(50) NOT NULL UNIQUE,
    topic_id VARCHAR(50) NOT NULL DEFAULT 'general',
    topic_label VARCHAR(100) NOT NULL DEFAULT 'General Inquiry',
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL,
    affiliation VARCHAR(200) NOT NULL DEFAULT '',
    role VARCHAR(150) NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'new',
    admin_notes TEXT NOT NULL DEFAULT '',
    reviewed_by UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contact_submissions_status_created_at
    ON public.contact_submissions(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_submissions_topic_id
    ON public.contact_submissions(topic_id);
CREATE INDEX IF NOT EXISTS idx_contact_submissions_reference_id
    ON public.contact_submissions(reference_id);
CREATE INDEX IF NOT EXISTS idx_contact_submissions_reviewed_by
    ON public.contact_submissions(reviewed_by);

-- 8. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.videos, public.articles, public.books, public.courses, public.contact_submissions TO anon, authenticated, service_role;

CREATE POLICY "Allow read access to videos"
ON public.videos FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow insert access to videos"
ON public.videos FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow update access to videos"
ON public.videos FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow delete access to videos"
ON public.videos FOR DELETE TO anon, authenticated USING (true);

CREATE POLICY "Allow read access to articles"
ON public.articles FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow insert access to articles"
ON public.articles FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow update access to articles"
ON public.articles FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow delete access to articles"
ON public.articles FOR DELETE TO anon, authenticated USING (true);

CREATE POLICY "Allow read access to books"
ON public.books FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow insert access to books"
ON public.books FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow update access to books"
ON public.books FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow delete access to books"
ON public.books FOR DELETE TO anon, authenticated USING (true);

CREATE POLICY "Allow read access to courses"
ON public.courses FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow insert access to courses"
ON public.courses FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow update access to courses"
ON public.courses FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow delete access to courses"
ON public.courses FOR DELETE TO anon, authenticated USING (true);

CREATE POLICY "Public can insert contact submissions"
ON public.contact_submissions
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Secretariat console can view contact submissions"
ON public.contact_submissions
FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Secretariat console can update contact submissions"
ON public.contact_submissions
FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Secretariat console can delete contact submissions"
ON public.contact_submissions
FOR DELETE
TO anon, authenticated
USING (true);
