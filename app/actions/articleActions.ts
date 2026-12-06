"use server";

import { revalidatePath } from "next/cache";
import { connection } from "next/server";
import { type ArticleItem } from "@/utils/articleTypes";
import { getAdminSession } from "@/utils/auth";
import { createPublicSupabaseClient, createServerSupabaseClient } from "@/utils/supabase/server";

export type { ArticleItem };

/** Fetches all articles directly from Supabase (no fallback data). */
export async function getArticles(): Promise<ArticleItem[]> {
  await connection();
  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .order("index_code", { ascending: true })
      .order("published_at", { ascending: false });

    if (error) {
      console.error("getArticles Supabase error:", error.message);
      return [];
    }

    return (data ?? []) as ArticleItem[];
  } catch (err) {
    console.error("getArticles error:", err);
    return [];
  }
}

/** Fetches only published articles directly from Supabase (no fallback data). */
export async function getPublishedArticles(): Promise<ArticleItem[]> {
  await connection();
  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .eq("status", "published")
      .order("index_code", { ascending: true })
      .order("published_at", { ascending: false });

    if (error) {
      console.error("getPublishedArticles Supabase error:", error.message);
      return [];
    }

    return (data ?? []) as ArticleItem[];
  } catch (err) {
    console.error("getPublishedArticles error:", err);
    return [];
  }
}

/** Creates a new article entry. */
export async function createArticleAction(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const session = await getAdminSession();
  if (!session) {
    return { success: false, error: "Unauthorized" };
  }

  const title = formData.get("title")?.toString().trim() || "";
  const index_code = formData.get("index_code")?.toString().trim() || "A-04";
  const category = formData.get("category")?.toString().trim() || "Research Briefs";
  const excerpt = (formData.get("excerpt")?.toString() || "").replace(/\r\n/g, "\n").trim();
  const content = (formData.get("content")?.toString() || "").replace(/\r\n/g, "\n").trim();
  const author_name = formData.get("author_name")?.toString().trim() || "RIOSTAK Fellowship";
  const author_title = formData.get("author_title")?.toString().trim() || "Academic Secretariat";
  const reading_time = formData.get("reading_time")?.toString().trim() || "5 min read";
  const status = (formData.get("status")?.toString() || "published") as "published" | "draft";

  const slug =
    formData.get("slug")?.toString().trim() ||
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  if (!title || !excerpt || !content) {
    return { success: false, error: "Title, excerpt, and content are required." };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("articles").insert({
      slug,
      index_code,
      category,
      title,
      excerpt,
      content,
      author_name,
      author_title,
      reading_time,
      status,
      created_by: session.user.id,
      published_at: status === "published" ? new Date().toISOString() : null,
    });

    if (error) {
      return { success: false, error: error.message };
    }
  } catch (err) {
    console.error("createArticleAction error:", err);
    return { success: false, error: "Failed to create article entry." };
  }

  revalidatePath("/manage");
  revalidatePath("/articles");
  revalidatePath("/");
  return { success: true };
}

/** Updates an existing article entry. */
export async function updateArticleAction(
  id: string,
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const session = await getAdminSession();
  if (!session) {
    return { success: false, error: "Unauthorized" };
  }

  const title = formData.get("title")?.toString().trim() || "";
  const index_code = formData.get("index_code")?.toString().trim() || "";
  const category = formData.get("category")?.toString().trim() || "Research Briefs";
  const excerpt = (formData.get("excerpt")?.toString() || "").replace(/\r\n/g, "\n").trim();
  const content = (formData.get("content")?.toString() || "").replace(/\r\n/g, "\n").trim();
  const author_name = formData.get("author_name")?.toString().trim() || "";
  const author_title = formData.get("author_title")?.toString().trim() || "";
  const reading_time = formData.get("reading_time")?.toString().trim() || "";
  const status = (formData.get("status")?.toString() || "published") as "published" | "draft";

  if (!title || !excerpt || !content) {
    return { success: false, error: "Title, excerpt, and content are required." };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("articles")
      .update({
        index_code,
        category,
        title,
        excerpt,
        content,
        author_name,
        author_title,
        reading_time,
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      return { success: false, error: error.message };
    }
  } catch (err) {
    console.error("updateArticleAction error:", err);
    return { success: false, error: "Failed to update article entry." };
  }

  revalidatePath("/manage");
  revalidatePath("/articles");
  revalidatePath("/");
  return { success: true };
}

/** Deletes an article entry. */
export async function deleteArticleAction(
  id: string
): Promise<{ success: boolean; error?: string }> {
  const session = await getAdminSession();
  if (!session) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("articles").delete().eq("id", id);
    if (error) {
      return { success: false, error: error.message };
    }
  } catch (err) {
    console.error("deleteArticleAction error:", err);
    return { success: false, error: "Failed to delete article entry." };
  }

  revalidatePath("/manage");
  revalidatePath("/articles");
  revalidatePath("/");
  return { success: true };
}

/** Toggles article status between draft and published. */
export async function toggleArticleStatusAction(
  id: string,
  currentStatus: "published" | "draft" | "archived"
): Promise<{ success: boolean; error?: string }> {
  const session = await getAdminSession();
  if (!session) {
    return { success: false, error: "Unauthorized" };
  }

  const nextStatus = currentStatus === "published" ? "draft" : "published";

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("articles")
      .update({
        status: nextStatus,
        published_at: nextStatus === "published" ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("id, status");

    if (error) {
      return { success: false, error: error.message };
    }
    if (!data || data.length === 0) {
      return {
        success: false,
        error: "Article record could not be updated. Ensure the latest Supabase RLS migration is applied.",
      };
    }
  } catch (err) {
    console.error("toggleArticleStatusAction error:", err);
    return { success: false, error: "Failed to toggle article status." };
  }

  revalidatePath("/manage");
  revalidatePath("/articles");
  revalidatePath("/");
  return { success: true };
}
