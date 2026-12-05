import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getArticles } from "@/app/actions/articleActions";
import { getContactSubmissions } from "@/app/actions/contactActions";
import { getCourses } from "@/app/actions/courseActions";
import { getVideos } from "@/app/actions/videoActions";
import ManageDashboard from "@/components/manage/ManageDashboard";
import { getAdminSession } from "@/utils/auth";

export const metadata: Metadata = {
  title: "Secretariat Console — RIOSTAK | Management",
  description:
    "Administrative console for managing RIOSTAK courses and institutional form submissions.",
};

export default async function ManagePage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/login");
  }

  const [videos, articles, courses, submissions] = await Promise.all([
    getVideos(),
    getArticles(),
    getCourses(),
    getContactSubmissions(),
  ]);

  return (
    <div className="min-h-screen w-full bg-background pt-20 text-primary">
      <ManageDashboard
        initialArticles={articles}
        initialCourses={courses}
        initialSubmissions={submissions}
        initialVideos={videos}
        user={session.user}
      />
    </div>
  );
}
