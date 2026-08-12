# NUSBuddy

**Finding connections made simpler**

NUSBuddy is a web platform designed for NUS students to find relevant connections through activity-based cards. Users can create cards for specific needs such as finding a study buddy, project teammate, sports partner, gym buddy, or new friend, and other students can respond to cards that interest them.

The project was developed for **NUS Orbital 2026** at the **Apollo 11** level.

## Team

**Nguyen Dang Minh**
**Nguyen Tue Vy**

Advisor: **Eugene Oh Yun Zheng**

## Deployment

NUSBuddy is deployed on Vercel:

**https://nus-buddy.vercel.app/**

Users must register using an email address that ends with `@u.nus.edu` 

## Main Features

### Authentication and Profiles

* Registration and login using Supabase Auth
* NUS email-domain validation
* Email verification
* User profile setup
* Profile viewing and editing
* Server-side protection for selected profile information

### Activity Cards

* Create activity cards with:

  * Title
  * Category
  * Description
  * Preferred time
  * Location
* Browse active activity cards
* Expired cards are automatically excluded
* Search cards by relevant information
* Filter by category and time
* Sort by nearest upcoming activity

### Saved Cards

* Save cards for later
* Unsave cards
* Browse and filter saved cards

### Requests and Matching

* Express interest in an activity card
* View sent requests
* Withdraw pending requests
* Review received requests
* Accept or reject requests
* Prevent self-requests and duplicate requests
* Accepted requests create matches

### Realtime Chatting

* Matched users can communicate through realtime chat
* Existing messages are loaded when the chat opens
* New messages appear without refreshing the page
* Dynamic chat routes are validated before access
* Only users belonging to a match may access its messages

### Notifications and Activity Reminders

* Notifications for important interactions such as:

  * New requests
  * Request status changes
  * New messages
  * Upcoming matched activities
* Read/unread notification tracking
* Scheduled activity reminders
* Duplicate-reminder prevention

## Software Architecture

NUSBuddy uses a client-to-Backend-as-a-Service architecture.

The frontend is implemented using **Next.js, React, and TypeScript** and is deployed through **Vercel**. The application communicates with **Supabase**, which provides authentication, PostgreSQL database access, Row Level Security, realtime communication, database functions and triggers, and scheduled backend jobs.

```text
NUS Student
     |
     v
Web Browser
     |
     v
Next.js / React Frontend
     |
     v
Supabase JavaScript Client
     |
     +----------------+----------------+
     |                |                |
     v                v                v
Supabase Auth     PostgreSQL      Supabase Realtime
                       |
               RLS / Functions /
               Triggers / Cron
```

## Tech Stack

| Area            | Technology        |
| --------------- | ----------------- |
| Framework       | Next.js           |
| UI              | React             |
| Language        | TypeScript        |
| Styling         | Tailwind CSS      |
| Backend         | Supabase          |
| Database        | PostgreSQL        |
| Authentication  | Supabase Auth     |
| Realtime        | Supabase Realtime |
| Hosting         | Vercel            |
| Version Control | Git and GitHub    |
| Code Quality    | ESLint, Prettier  |

## Project Structure

```text
src/
├── app/              # Next.js routes and feature pages
├── components/       # Reusable UI components
├── consts/           # Shared option lists and constants
├── functions/        # Filtering and formatting utilities
├── lib/              # Supabase client configuration
└── types/            # Shared TypeScript types
```

Major routes include:

```text
/dashboard
/cards
/create_card
/saved
/requests
/received_requests
/matches
/chat/[matchId]
/notifications
/my_profile
```

## Running Locally

### 1. Clone the repository

```bash
git clone <repository-url>
cd nus-buddy
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Do **not** commit `.env.local` to GitHub.

Local development requires access to a Supabase project containing the required database tables, Row Level Security policies, authentication configuration, database functions, triggers, and scheduled jobs.

### 4. Start the development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

in your browser.

## Useful Commands

To start the development server:

```bash
npm run dev
```

To run ESLint:

```bash
npm run lint
```

To check formatting:

```bash
npx prettier . --check
```

To format the code:

```bash
npx prettier . --write
```

To create a production build:

```bash
npm run build
```

## Testing and Quality Assurance

NUSBuddy was tested through developer testing and User Acceptance Testing covering the main end-to-end workflow:

```text
Register
→ Set up profile
→ Create / browse cards
→ Send request
→ Accept or reject request
→ Match
→ Realtime chat
```

Testing also covered edge cases such as:

* Invalid NUS email domains
* Missing required form fields
* Expired cards
* Self-requests
* Duplicate requests
* Duplicate matches
* Invalid chat URLs
* Unauthorized chat access
* Empty chat messages
* Notification behaviour

Static analysis and formatting were performed using TypeScript, ESLint, and Prettier.

## Current Limitations

Some areas could be improved in a larger-scale version:

* Notifications are currently in-app only.
* Large collections of data are still loaded eagerly.
* Some backend configuration is maintained directly in Supabase rather than through version-controlled migration files.
* Automated testing could be expanded with unit, integration, and end-to-end tests.