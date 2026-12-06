"use server";

import { revalidatePath } from "next/cache";
import { connection } from "next/server";
import { getAdminSession } from "@/utils/auth";
import { createPublicSupabaseClient, createServerSupabaseClient } from "@/utils/supabase/server";
import { type VideoItem } from "@/utils/videoTypes";
import { isValidYoutubeUrl } from "@/utils/youtube";

export type { VideoItem };

/** Fetches all videos directly from Supabase (no fallback data). */
export async function getVideos(): Promise<VideoItem[]> {
  await connection();
  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("videos")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("published_at", { ascending: false });

    if (error) {
      console.error("getVideos Supabase error:", error.message);
      return [];
    }

    return (data ?? []) as VideoItem[];
  } catch (err) {
    console.error("getVideos error:", err);
    return [];
  }
}

/** Fetches only published videos directly from Supabase (no fallback data). */
export async function getPublishedVideos(): Promise<VideoItem[]> {
  await connection();
  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from("videos")
      .select("*")
      .eq("status", "published")
      .order("sort_order", { ascending: true })
      .order("published_at", { ascending: false });

    if (error) {
      console.error("getPublishedVideos Supabase error:", error.message);
      return [];
    }

    return (data ?? []) as VideoItem[];
  } catch (err) {
    console.error("getPublishedVideos error:", err);
    return [];
  }
}

function parseVideoFormData(formData: FormData) {
  const title = formData.get("title")?.toString().trim() || "";
  const index_code = formData.get("index_code")?.toString().trim() || "V-04";
  const category = formData.get("category")?.toString().trim() || "Lectures";
  const description = (formData.get("description")?.toString() || "").replace(/\r\n/g, "\n").trim();
  const youtube_url = formData.get("youtube_url")?.toString().trim() || "";
  const duration = formData.get("duration")?.toString().trim() || "15:00";
  const speaker_name = formData.get("speaker_name")?.toString().trim() || "RIOSTAK Faculty";
  const speaker_title = formData.get("speaker_title")?.toString().trim() || "Academic Fellow";
  const rawTakeaways = formData.get("key_takeaways")?.toString() || "";
  const key_takeaways = rawTakeaways
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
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
    slug,
    index_code,
    category,
    description,
    youtube_url,
    duration,
    speaker_name,
    speaker_title,
    key_takeaways,
    status,
    sort_order,
  };
}

/** Creates a new video entry. */
export async function createVideoAction(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const session = await getAdminSession();
  if (!session) {
    return { success: false, error: "Unauthorized" };
  }

  const parsed = parseVideoFormData(formData);
  if (!parsed.title || !parsed.description || !parsed.youtube_url) {
    return { success: false, error: "Title, description, and YouTube URL are required." };
  }
  if (!isValidYoutubeUrl(parsed.youtube_url)) {
    return { success: false, error: "Please provide a valid YouTube URL or 11-character video ID." };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("videos").insert({
      ...parsed,
      created_by: session.user.id,
      published_at: parsed.status === "published" ? new Date().toISOString() : null,
    });

    if (error) {
      return { success: false, error: error.message };
    }
  } catch (err) {
    console.error("createVideoAction error:", err);
    return { success: false, error: "Failed to create video entry." };
  }

  revalidatePath("/manage");
  revalidatePath("/videos");
  revalidatePath("/");
  return { success: true };
}

/** Updates an existing video entry. */
export async function updateVideoAction(
  id: string,
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const session = await getAdminSession();
  if (!session) {
    return { success: false, error: "Unauthorized" };
  }

  const parsed = parseVideoFormData(formData);
  if (!parsed.title || !parsed.description || !parsed.youtube_url) {
    return { success: false, error: "Title, description, and YouTube URL are required." };
  }
  if (!isValidYoutubeUrl(parsed.youtube_url)) {
    return { success: false, error: "Please provide a valid YouTube URL or 11-character video ID." };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("videos")
      .update({
        index_code: parsed.index_code,
        category: parsed.category,
        title: parsed.title,
        description: parsed.description,
        youtube_url: parsed.youtube_url,
        duration: parsed.duration,
        speaker_name: parsed.speaker_name,
        speaker_title: parsed.speaker_title,
        key_takeaways: parsed.key_takeaways,
        status: parsed.status,
        sort_order: parsed.sort_order,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      return { success: false, error: error.message };
    }
  } catch (err) {
    console.error("updateVideoAction error:", err);
    return { success: false, error: "Failed to update video entry." };
  }

  revalidatePath("/manage");
  revalidatePath("/videos");
  revalidatePath("/");
  return { success: true };
}

/** Deletes a video entry. */
export async function deleteVideoAction(id: string): Promise<{ success: boolean; error?: string }> {
  const session = await getAdminSession();
  if (!session) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("videos").delete().eq("id", id);
    if (error) {
      return { success: false, error: error.message };
    }
  } catch (err) {
    console.error("deleteVideoAction error:", err);
    return { success: false, error: "Failed to delete video entry." };
  }

  revalidatePath("/manage");
  revalidatePath("/videos");
  revalidatePath("/");
  return { success: true };
}

/** Toggles video status between draft and published. */
export async function toggleVideoStatusAction(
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
      .from("videos")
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
        error: "Video record could not be updated. Ensure the latest Supabase RLS migration is applied.",
      };
    }
  } catch (err) {
    console.error("toggleVideoStatusAction error:", err);
    return { success: false, error: "Failed to toggle video status." };
  }

  revalidatePath("/manage");
  revalidatePath("/videos");
  revalidatePath("/");
  return { success: true };
}
