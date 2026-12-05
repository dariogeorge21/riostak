-- Migration: Create Videos, Articles, and Books Tables
-- Part 2 of Restructuring: Introduce New Content Sections with RLS & Initial Seeds

-- 1. VIDEOS TABLE (Curated Lectures, Somatic Praxis & Symposium Recordings)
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

-- 2. ARTICLES TABLE (Long-Form Essays, Research Briefs & Analytical Commentary)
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

-- 3. BOOKS TABLE (Foundational Texts, Institute Editions & Annotated Library)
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

-- 4. ROW LEVEL SECURITY (RLS) & GRANTS
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.videos, public.articles, public.books TO anon, authenticated;
GRANT ALL ON public.videos, public.articles, public.books TO service_role;

CREATE POLICY "Public can view published videos"
ON public.videos
FOR SELECT
TO anon, authenticated
USING (status = 'published');

CREATE POLICY "Public can view published articles"
ON public.articles
FOR SELECT
TO anon, authenticated
USING (status = 'published');

CREATE POLICY "Public can view published books"
ON public.books
FOR SELECT
TO anon, authenticated
USING (status = 'published');

-- 5. INITIAL SEED DATA
INSERT INTO public.videos (
    slug, index_code, category, title, description, youtube_url, duration,
    speaker_name, speaker_title, key_takeaways, status, sort_order
) VALUES
(
    'autonomic-regulation-and-cognitive-clarity',
    'V-01',
    'Lectures',
    'Autonomic Regulation & Cognitive Clarity',
    'An introductory seminar examining how vagal tone and somatic grounding directly support sustained executive attention under institutional pressure.',
    'https://www.youtube.com/watch?v=inpok4MKVLM',
    '18:40',
    'Dr. Clara Lin',
    'Senior Fellow in Cognitive Neuroscience',
    ARRAY[
        'Physiological markers of attentional stability',
        'Brief somatic reset protocols between high-load tasks',
        'Integrating autonomic awareness into team leadership'
    ],
    'published',
    1
),
(
    'five-minute-somatic-reset-praxis',
    'V-02',
    'Somatic Praxis',
    'Five-Minute Somatic Reset Praxis',
    'A guided practical demonstration of breath pacing and interoceptive anchoring designed for educators, clinicians, and researchers.',
    'https://www.youtube.com/watch?v=O-6f5wQXSu8',
    '06:15',
    'Elena Rostova',
    'Director of Contemplative Praxis',
    ARRAY[
        'Structured exhalation ratios for parasympathetic recovery',
        'Postural alignment for desk-based knowledge workers',
        'Repeatable daily cadence requiring no specialized equipment'
    ],
    'published',
    2
),
(
    'zurich-symposium-measuring-flourishing',
    'V-03',
    'Symposiums',
    'Zurich Symposium: Measuring Flourishing',
    'Keynote dialogue from the 2026 Zurich Symposium on designing longitudinal flourishing indices that balance psychometric rigor with lived ethics.',
    'https://www.youtube.com/watch?v=w6T02g5hnT4',
    '34:20',
    'Prof. Alistair Vance',
    'Chair of Human Development Studies',
    ARRAY[
        'Limitations of single-point productivity metrics',
        'Cross-cultural validation of flourishing instruments',
        'Policy translation for universities and civic institutions'
    ],
    'published',
    3
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.articles (
    slug, index_code, category, title, excerpt, content,
    author_name, author_title, reading_time, status
) VALUES
(
    'neurobiology-and-contemplative-attention',
    'A-01',
    'Research Briefs',
    'Neurobiology & Contemplative Attention',
    'Empirical findings bridging somatic neuroscience, cognitive architecture, and ethical praxis across adult learning cohorts.',
    E'## Abstract\n\nThe intersection of contemplative traditions and modern neuroscience offers measurable insight into human cognitive adaptability. Through longitudinal autonomic biomarkers, our research examines how structured attention practices alter emotional regulation.\n\n### Longitudinal Findings\n\n1. **Attentional Stability:** 32% reduction in cognitive distraction metrics during continuous performance tests.\n2. **Somatic Resilience:** Faster parasympathetic recovery following acute stress exposure.\n3. **Relational Flourishing:** Improved empathetic accuracy in collaborative academic settings.',
    'Dr. Clara Lin',
    'Senior Fellow in Cognitive Neuroscience',
    '7 min read',
    'published'
),
(
    'global-laboratory-field-observations',
    'A-02',
    'Commentary',
    'Global Laboratory Field Observations',
    'Direct reflections and trial notes from visiting scholars across our Cambridge, Zurich, and Singapore desks.',
    E'## Field Notes from the Desks\n\nScholarly inquiry cannot remain confined to secluded libraries. Over the past academic quarter, visiting fellows carried diagnostic flourishing instruments into applied institutional contexts.\n\n### Institutional Integration\n\n- **Zurich Lab:** Testing somatic reset protocols within university faculty teams.\n- **Singapore Desk:** Assessing micro-learning toolkits across multilingual civic organizations.\n- **Cambridge Center:** Establishing standardized psychometric baselines for organizational flourishing.',
    'RIOSTAK Global Secretariat',
    'Visiting Fellowship Board',
    '5 min read',
    'published'
),
(
    'post-industrial-pedagogy-and-formation',
    'A-03',
    'Essays',
    'Post-Industrial Pedagogy & Formation',
    'An analytical treatise on empirical educational reform, public flourishing indices, and longitudinal ethics.',
    E'## Overview\n\nAs industrial models of schooling face widespread exhaustion, higher education demands a pedagogical orientation rooted in contemplative depth and somatic regulation.\n\n### Core Axioms\n\n1. **Pedagogy as Formation:** Learning architectures must prioritize discernment over rote assimilation.\n2. **Embodied Epistemology:** Intellectual rigor flourishes when physiological state regulation is respected.\n3. **Ethical Teleology:** Education must orient the learner toward collective flourishing.',
    'Prof. Alistair Vance',
    'Chair of Human Development Studies',
    '9 min read',
    'published'
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.books (
    slug, index_code, category, title, subtitle, author, isbn,
    publication_year, page_count, publisher, synopsis, key_takeaways,
    external_url, status, sort_order
) VALUES
(
    'architecture-of-human-flourishing',
    'B-01',
    'Institute Editions',
    'The Architecture of Human Flourishing',
    'Empirical Foundations for Contemplative & Ethical Institutions',
    'Prof. Alistair Vance & Dr. Clara Lin',
    '978-1-960421-01-4',
    '2026',
    312,
    'RIOSTAK Press',
    'A comprehensive volume synthesizing five years of multidisciplinary field trials across Cambridge, Zurich, and Singapore. It outlines practical frameworks for designing educational and civic institutions that cultivate measurable human vitality.',
    ARRAY[
        'Integrative model of somatic, cognitive, and ethical development',
        'Validated institutional flourishing audit templates',
        'Case studies from 14 partner universities and civic labs'
    ],
    'https://riostak.org/books/architecture-of-human-flourishing',
    'published',
    1
),
(
    'embodied-epistemology-in-practice',
    'B-02',
    'Neuroscience',
    'Embodied Epistemology in Practice',
    'Autonomic Regulation, Attention, and the Craft of Inquiry',
    'Dr. Clara Lin',
    '978-1-960421-02-1',
    '2025',
    248,
    'Cambridge Academic Monograph',
    'Bridging clinical psychophysiology and contemplative scholarship, this book demonstrates why cognitive clarity cannot be separated from autonomic safety and deliberate pedagogical pacing.',
    ARRAY[
        'Clear primer on vagal regulation and executive function',
        'Classroom and seminar pacing protocols',
        'Annotated bibliography of primary neuroscience studies'
    ],
    'https://riostak.org/books/embodied-epistemology',
    'published',
    2
),
(
    'civic-ethics-and-longitudinal-care',
    'B-03',
    'Foundational Texts',
    'Civic Ethics & Longitudinal Care',
    'Designing Public Systems Beyond Short-Term Extraction',
    'Elena Rostova',
    '978-1-960421-03-8',
    '2026',
    280,
    'RIOSTAK Press',
    'An essential philosophical and policy treatise examining how public institutions can shift from reactive crisis management to longitudinal human formation and relational trust.',
    ARRAY[
        'Ethical frameworks for intergenerational policy design',
        'Metrics of relational trust in civic organizations',
        'Practical governance checklists for institutional leaders'
    ],
    'https://riostak.org/books/civic-ethics-and-longitudinal-care',
    'published',
    3
)
ON CONFLICT (slug) DO NOTHING;
