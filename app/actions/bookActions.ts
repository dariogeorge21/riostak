"use server";

import { revalidatePath } from "next/cache";
import { connection } from "next/server";
import { getAdminSession } from "@/utils/auth";
import { type BookItem } from "@/utils/bookTypes";
import { createPublicSupabaseClient, createServerSupabaseClient } from "@/utils/supabase/server";

export type { BookItem };

/** Fetches all books directly from Supabase (no fallback data). */
export async function getBooks(): Promise<BookItem[]> {
  await connection();
  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("books")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("published_at", { ascending: false });

    if (error) {
      console.error("getBooks Supabase error:", error.message);
      return [];
    }

    return (data ?? []) as BookItem[];
  } catch (err) {
    console.error("getBooks error:", err);
    return [];
  }
}

/** Fetches only published books directly from Supabase (no fallback data). */
export async function getPublishedBooks(): Promise<BookItem[]> {
  await connection();
  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from("books")
      .select("*")
      .eq("status", "published")
      .order("sort_order", { ascending: true })
      .order("published_at", { ascending: false });

    if (error) {
      console.error("getPublishedBooks Supabase error:", error.message);
      return [];
    }

    return (data ?? []) as BookItem[];
  } catch (err) {
    console.error("getPublishedBooks error:", err);
    return [];
  }
}

function parseBookFormData(formData: FormData) {
  const title = formData.get("title")?.toString().trim() || "";
  const subtitle = formData.get("subtitle")?.toString().trim() || "";
  const index_code = formData.get("index_code")?.toString().trim() || "B-04";
  const category = formData.get("category")?.toString().trim() || "Foundational Texts";
  const author = formData.get("author")?.toString().trim() || "RIOSTAK Fellowship";
  const isbn = formData.get("isbn")?.toString().trim() || "";
  const publication_year = formData.get("publication_year")?.toString().trim() || "2026";
  const page_count = Number.parseInt(formData.get("page_count")?.toString() || "240", 10) || 240;
  const publisher = formData.get("publisher")?.toString().trim() || "RIOSTAK Press";
  const synopsis = (formData.get("synopsis")?.toString() || "").replace(/\r\n/g, "\n").trim();
  const rawTakeaways = formData.get("key_takeaways")?.toString() || "";
  const key_takeaways = rawTakeaways
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  const cover_image = formData.get("cover_image")?.toString().trim() || null;
  const external_url = formData.get("external_url")?.toString().trim() || null;
  const status = (formData.get("status")?.toString() || "published") as "published" | "draft";
  const sort_order = Number.parseInt(formData.get("sort_order")?.toString() || "0", 10) || 0;

  const slug =
    formData.get("slug")?.toString().trim() ||
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  return {
    title,
    subtitle,
    slug,
    index_code,
    category,
    author,
    isbn,
    publication_year,
    page_count,
    publisher,
    synopsis,
    key_takeaways,
    cover_image,
    external_url,
    status,
    sort_order,
  };
}

/** Creates a new book entry. */
export async function createBookAction(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const session = await getAdminSession();
  if (!session) {
    return { success: false, error: "Unauthorized" };
  }

  const parsed = parseBookFormData(formData);
  if (!parsed.title || !parsed.author || !parsed.synopsis) {
    return { success: false, error: "Title, author, and synopsis are required." };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("books").insert({
      ...parsed,
      created_by: session.user.id,
      published_at: parsed.status === "published" ? new Date().toISOString() : null,
    });

    if (error) {
      return { success: false, error: error.message };
    }
  } catch (err) {
    console.error("createBookAction error:", err);
    return { success: false, error: "Failed to create book entry." };
  }

  revalidatePath("/manage");
  revalidatePath("/books");
  revalidatePath("/");
  return { success: true };
}

/** Updates an existing book entry. */
export async function updateBookAction(
  id: string,
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const session = await getAdminSession();
  if (!session) {
    return { success: false, error: "Unauthorized" };
  }

  const parsed = parseBookFormData(formData);
  if (!parsed.title || !parsed.author || !parsed.synopsis) {
    return { success: false, error: "Title, author, and synopsis are required." };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("books")
      .update({
        index_code: parsed.index_code,
        category: parsed.category,
        title: parsed.title,
        subtitle: parsed.subtitle,
        author: parsed.author,
        isbn: parsed.isbn,
        publication_year: parsed.publication_year,
        page_count: parsed.page_count,
        publisher: parsed.publisher,
        synopsis: parsed.synopsis,
        key_takeaways: parsed.key_takeaways,
        cover_image: parsed.cover_image,
        external_url: parsed.external_url,
        status: parsed.status,
        sort_order: parsed.sort_order,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      return { success: false, error: error.message };
    }
  } catch (err) {
    console.error("updateBookAction error:", err);
    return { success: false, error: "Failed to update book entry." };
  }

  revalidatePath("/manage");
  revalidatePath("/books");
  revalidatePath("/");
  return { success: true };
}

/** Deletes a book entry. */
export async function deleteBookAction(id: string): Promise<{ success: boolean; error?: string }> {
  const session = await getAdminSession();
  if (!session) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("books").delete().eq("id", id);
    if (error) {
      return { success: false, error: error.message };
    }
  } catch (err) {
    console.error("deleteBookAction error:", err);
    return { success: false, error: "Failed to delete book entry." };
  }

  revalidatePath("/manage");
  revalidatePath("/books");
  revalidatePath("/");
  return { success: true };
}

/** Toggles book status between draft and published. */
export async function toggleBookStatusAction(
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
      .from("books")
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
        error: "Book record could not be updated. Ensure the latest Supabase RLS migration is applied.",
      };
    }
  } catch (err) {
    console.error("toggleBookStatusAction error:", err);
    return { success: false, error: "Failed to toggle book status." };
  }

  revalidatePath("/manage");
  revalidatePath("/books");
  revalidatePath("/");
  return { success: true };
}
