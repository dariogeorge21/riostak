# Manage Page (`/manage`)

## Overview

The `/manage` route is the administrative control center for RIOSTAK directors and editorial fellows. It is strictly protected under session-based authentication (`getAdminSession()`) and provides comprehensive CRUD management for **Videos**, **Articles**, **Books**, **Courses**, and **Contact Submissions**.

## Key Features

- **Route Protection:** Server component checks `getAdminSession()`. Unauthenticated requests are redirected to `/login`.
- **Dedicated Sidebar (`ManageSidebar.tsx`):**
  - **Videos Tab:** Manages audiovisual lectures, somatic praxis demonstrations, and symposium recordings (`VideoManager.tsx`).
  - **Articles Tab:** Manages long-form Markdown articles, research briefs, and essays (`ArticleManager.tsx`).
  - **Books Tab:** Manages institute editions, foundational texts, and bibliographic records (`BookManager.tsx`).
  - **Courses Tab:** Manages course syllabi, duration, delivery format, and module highlights (`CourseManager.tsx`).
  - **Submissions Tab:** Reviews institutional contact inquiries (`SubmissionManager.tsx`).
  - **User Details & Sign Out:** Displays current authenticated user and one-click session sign-out.
- **Inline Expandable Drawers:**
  - Each manager supports inline Create and Edit drawers, Published/Draft status toggling, and Delete confirmation barriers.
