"use client";

import { useState } from "react";
import type { ArticleItem } from "@/app/actions/articleActions";
import type { ContactSubmissionItem } from "@/app/actions/contactActions";
import type { CourseItem } from "@/app/actions/courseActions";
import type { VideoItem } from "@/app/actions/videoActions";
import type { AdminUser } from "@/utils/auth";
import ArticleManager from "./ArticleManager";
import CourseManager from "./CourseManager";
import ManageSidebar, { type ManageTab } from "./ManageSidebar";
import SubmissionManager from "./SubmissionManager";
import VideoManager from "./VideoManager";

interface ManageDashboardProps {
  user: AdminUser;
  initialVideos: VideoItem[];
  initialArticles: ArticleItem[];
  initialCourses: CourseItem[];
  initialSubmissions: ContactSubmissionItem[];
}

export default function ManageDashboard({
  user,
  initialVideos,
  initialArticles,
  initialCourses,
  initialSubmissions,
}: ManageDashboardProps) {
  const [activeTab, setActiveTab] = useState<ManageTab>("videos");

  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-1 flex-col lg:flex-row">
      {/* Sidebar */}
      <ManageSidebar
        activeTab={activeTab}
        articleCount={initialArticles.length}
        courseCount={initialCourses.length}
        onSelectTab={setActiveTab}
        submissionCount={initialSubmissions.length}
        user={user}
        videoCount={initialVideos.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 p-space-md sm:p-space-xl lg:p-space-2xl">
        {activeTab === "videos" ? (
          <VideoManager initialVideos={initialVideos} />
        ) : activeTab === "articles" ? (
          <ArticleManager initialArticles={initialArticles} />
        ) : activeTab === "courses" ? (
          <CourseManager initialCourses={initialCourses} />
        ) : (
          <SubmissionManager initialSubmissions={initialSubmissions} />
        )}
      </main>
    </div>
  );
}
