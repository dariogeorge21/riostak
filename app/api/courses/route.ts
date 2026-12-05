import { connection, NextResponse } from "next/server";
import { getAdminSession } from "@/utils/auth";
import { createPublicSupabaseClient, createServerSupabaseClient } from "@/utils/supabase/server";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

/**
 * GET /api/courses
 * Returns exact DB-stored published courses (or all courses for authenticated admins via ?scope=all).
 */
export async function GET(request: Request) {
  await connection();
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");

  try {
    if (scope === "all") {
      const session = await getAdminSession();
      if (!session) {
        return NextResponse.json(
          { items: [], count: 0, error: "Unauthorized" },
          { status: 401, headers: NO_STORE_HEADERS }
        );
      }

      const supabase = await createServerSupabaseClient();
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .order("sort_order", { ascending: true });

      if (error) {
        return NextResponse.json(
          { items: [], count: 0, error: error.message },
          { status: 500, headers: NO_STORE_HEADERS }
        );
      }

      const items = data ?? [];
      return NextResponse.json(
        { items, count: items.length },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from("courses")
      .select("*")
      .eq("status", "published")
      .order("sort_order", { ascending: true });

    if (error) {
      return NextResponse.json(
        { items: [], count: 0, error: error.message },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    const items = data ?? [];
    return NextResponse.json(
      { items, count: items.length },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error("GET /api/courses error:", err);
    return NextResponse.json(
      { items: [], count: 0, error: "Failed to fetch courses from database." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
