# ManageSidebar Component (`components/manage/ManageSidebar.tsx`)

## Overview

A responsive sidebar navigation tailored for administrative management in the Secretariat Console (`/manage`).

## Props Contract

| Prop | Type | Description |
| :--- | :--- | :--- |
| `activeTab` | `"videos" \| "articles" \| "books" \| "courses" \| "submissions"` | Current active management section. |
| `onSelectTab` | `(tab: ManageTab) => void` | Tab change callback. |
| `user` | `AdminUser` | Authenticated session user object. |
| `videoCount` | `number` | Count of registered video entries. |
| `articleCount` | `number` | Count of registered articles. |
| `bookCount` | `number` | Count of registered books. |
| `courseCount` | `number` | Count of registered course curricula. |
| `submissionCount` | `number` | Count of contact submissions. |

## Interactive Behaviors

- **Active Highlighting:** High-contrast navy container with gold icons.
- **Counter Badges:** Displays live totals for each entity.
- **Sign Out Form:** Invokes `logoutAction` server action to invalidate session and clear HTTP-only cookie.
