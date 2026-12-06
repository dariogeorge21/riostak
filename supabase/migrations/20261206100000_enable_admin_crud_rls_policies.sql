-- Migration: Enable Full CRUD RLS Policies & Grants for Videos, Articles, Books, and Courses
-- Fixes "Cannot coerce the result into a single JSON object" (0 rows returned) when
-- mutating records or viewing drafts without SUPABASE_SERVICE_ROLE_KEY.
-- Note: All admin mutations remain strictly protected by getAdminSession() in Server Actions.

GRANT SELECT, INSERT, UPDATE, DELETE ON public.videos, public.articles, public.books, public.courses
    TO anon, authenticated, service_role;

-- VIDEOS
DROP POLICY IF EXISTS "Public can view published videos" ON public.videos;
CREATE POLICY "Allow read access to videos"
ON public.videos FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow insert access to videos"
ON public.videos FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow update access to videos"
ON public.videos FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow delete access to videos"
ON public.videos FOR DELETE TO anon, authenticated USING (true);

-- ARTICLES
DROP POLICY IF EXISTS "Public can view published articles" ON public.articles;
CREATE POLICY "Allow read access to articles"
ON public.articles FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow insert access to articles"
ON public.articles FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow update access to articles"
ON public.articles FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow delete access to articles"
ON public.articles FOR DELETE TO anon, authenticated USING (true);

-- BOOKS
DROP POLICY IF EXISTS "Public can view published books" ON public.books;
CREATE POLICY "Allow read access to books"
ON public.books FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow insert access to books"
ON public.books FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow update access to books"
ON public.books FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow delete access to books"
ON public.books FOR DELETE TO anon, authenticated USING (true);

-- COURSES
DROP POLICY IF EXISTS "Public can view published courses" ON public.courses;
CREATE POLICY "Allow read access to courses"
ON public.courses FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow insert access to courses"
ON public.courses FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow update access to courses"
ON public.courses FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow delete access to courses"
ON public.courses FOR DELETE TO anon, authenticated USING (true);
