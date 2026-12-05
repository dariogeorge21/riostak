-- Migration: Drop Blogs & Blog Tags Tables
-- Part 1 of Restructuring: Complete Removal of Blog Database Objects

-- 1. Drop RLS Policies
DROP POLICY IF EXISTS "Public can view tags of published blogs" ON public.blog_tags;
DROP POLICY IF EXISTS "Public can view published blogs" ON public.blogs;

-- 2. Drop Indexes
DROP INDEX IF EXISTS public.idx_blog_tags_tag;
DROP INDEX IF EXISTS public.idx_blogs_index_code;
DROP INDEX IF EXISTS public.idx_blogs_status_published_at;
DROP INDEX IF EXISTS public.idx_blogs_slug;

-- 3. Drop Tables (cascade dependent objects)
DROP TABLE IF EXISTS public.blog_tags CASCADE;
DROP TABLE IF EXISTS public.blogs CASCADE;
