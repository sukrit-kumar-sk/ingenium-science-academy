# Ingenium Science Academy — Staff Operations Guide

Welcome to the **Ingenium Science Academy** Staff Console (`/staff`). This handbook walks our 4-person teaching team through every day-to-day task — no coding required.

> **Important privacy rule:** Campers are minors (grades K–8). Never share Google Meet links, Google Classroom codes, session recordings, or student personal information outside approved camp families and staff.

---

## 1. Signing In & Role Access

- Go to `/login` and select the **I'm a Parent or Staff** tab.
- Sign in with your staff email and password (or **Continue with Google** if your staff account is linked to Google).
- All 4 staff members have equal admin permissions inside `/staff`.
- Public pages never display Google Meet links, Classroom codes, or student names/photos.

---

## 2. Reviewing & Approving Registrations (`/staff/registrations`)

1. Open **Registrations** from the left sidebar (the badge shows how many applications are `Pending`).
2. Use the search bar and **Division** / **Status** filter pills to narrow the list.
3. Click any row to open the **Detail Drawer** and verify:
   - Child's first/last name, grade, and selected division.
   - Emergency contact name and phone number.
   - Timestamped **Parental Consent** and **Code of Conduct** agreements (required before approval).
   - **Photo & Recording Consent** status (remember: campers *without* consent simply keep their cameras off during recorded sessions).
   - Optional **Google email** (if blank, the family joins Classroom via a parent account or the direct Meet link in their Student Dashboard).
4. Approve, waitlist, or reject individually — or select multiple checkboxes to run a **Bulk Action**.
   - **Tip:** Rejecting requires a confirmation dialog to prevent accidental clicks.
   - Approved student accounts activate immediately so the camper can log in with their parent-created username and password.

---

## 3. Exporting Rosters for Google Classroom Invites

We use **one Google Classroom per division** (3 Classrooms total: Lower Elementary, Upper Elementary, Middle School).

1. On `/staff/registrations`, filter to a specific **Division** (and optionally `Approved`).
2. Click **Export CSV** in the top-right corner (`/api/staff/registrations/export`).
3. Open the matching division's Google Classroom → **People** → **Students** → **Invite students**, and invite each student's **Google Email** column (if provided).
   - For families without a student Google email, send the division's **Classroom join code** to the parent (parents also see it on `/parent` once approved).
4. Spreadsheet safety note: the CSV exporter automatically neutralizes formula prefixes so it is safe to open in Excel or Google Sheets.

---

## 4. Resetting a Student's Password

If a camper forgets their password (and their parent asks staff for help):

1. Open `/staff/registrations` and click the student's row.
2. Open the **Reset Password** dialog.
3. Enter a new kid-friendly password (at least 6 characters), confirm it, and save.
4. Share the temporary password directly with the parent — never post passwords in public chats or emails. *(Parents can also reset their own child's password anytime from `/parent`.)*

---

## 5. Editing Subjects, Schedule & Teachers

Nothing camp-specific is hard-coded — changes you save here appear on `/`, `/curriculum`, `/about`, and student dashboards.

### Schedule & Subjects (`/staff/schedule`)
- Days are grouped into **Week 1 — Discover** (Days 1–5) and **Week 2 — Apply** (Days 6–10).
- Use the **up/down reorder buttons** to rearrange days.
- Click **Add Subject** or click an existing row to open the right slide-over editor:
  - Set day number, date, week (`1` or `2`), title, URL slug, owner teacher, accent color (`#RRGGBB`), Lucide icon name, description, real-world application, optional image URL, and paired Discover↔Apply subject.
- Click **Save** — changes update live across the site.

### Teacher Bios (`/staff/teachers`)
- Add, edit, reorder, or hide instructors in the slide-over editor (name, role title, bio, fun fact, headshot photo URL, active toggle).
- Only **active** teachers appear on `/about` and the homepage team strip.

---

## 6. Managing Live Sessions, Meet Links & Recordings (`/staff/sessions`)

Each camp day × division has its own session slot (usually **1 hour**, sometimes **1.5 hours**, stored in **US Eastern Time** and auto-displayed in each viewer's local time).

1. Filter by **Week** or **Division** on `/staff/sessions`.
2. Click any session to open the **Session Editor**:
   - **Start / End Time** (US Eastern — `ends_at` must be after `starts_at`).
   - **Short Agenda** (shown on the Student Today Card and Curriculum cards).
   - **Google Meet Link** (private — returned ONLY to logged-in, approved students via secure RPC).
   - **Google Classroom Link** (private — same protection).
   - **Recording Link** (paste after class ends so campers who missed class see *"Watch Recording"* on `/student/recordings`).
3. **Google Meet safety reminder:** Enable Meet host controls (admission/waiting room, screen-share lock, and mute controls) before admitting campers.

---

## 7. Creating Assignments & Quizzes (`/staff/homework` — Builder Tab)

1. Open `/staff/homework` and stay on the **Assignments Builder** tab.
2. Click **+ New Assignment** (or edit an existing Day × Division assignment).
3. Configure:
   - **Subject** and **Division** (tailor difficulty per grade group!).
   - **Title**, **Instructions**, optional **Google Doc Link**, and **Due Date/Time**.
   - **Allow File Upload** toggle (images/PDF up to 10 MB go to the private `homework-uploads` bucket via signed URLs).
   - **Published** toggle (drafts stay hidden from students until you flip Published on).
4. **Optional Multiple-Choice Quiz Builder:**
   - Add questions one by one with answer options, the **correct option index**, and a short **explanation** shown immediately to campers after each answer.

---

## 8. Grading Homework with `J` / `K` Shortcuts (`/staff/homework` — Grading Tab)

1. Switch to the **Split-View Grading** tab (the badge shows how many submissions need review).
2. Filter by **Division** or **Status** (`Needs Grading`, `Submitted`, `Reviewed`).
3. Click a submission on the left — or use keyboard shortcuts **`J`** (next submission) and **`K`** (previous submission) to fly through reviews!
4. Review the student's text response, auto-graded quiz breakdown, and private signed-URL attachment preview.
5. Enter an optional **Score** and encouraging **Feedback** (campers see your message inside a speech-bubble card!).
6. Click **Save Review**. Marking a submission `Reviewed` locks it from further student edits and keeps XP/badges in sync.

---

## 9. Taking Attendance & Certificate Eligibility (`/staff/attendance`)

1. Select a **Division** tab (`Lower Elementary`, `Upper Elementary`, `Middle School`).
2. Each row is an approved student; each column is one of the 10 camp days.
3. Click a cell to toggle **Present (`✔` green)** / **Absent (`✖` grey)**.
4. Use the per-day **All** button to mark an entire division present in one click, then uncheck anyone absent.
5. Attendance counts (`x/10`) update live and automatically evaluate **Certificate Eligibility** (default: **`≥ 8 / 10` attended sessions**, configurable in Settings).
6. Students earn a subject badge automatically once they **attend the session AND submit the homework** for that subject.

---

## 10. Announcements, Messages, Feedback & Settings

- **Announcements (`/staff/announcements`):** Post banners shown at the top of Student and Parent dashboards. Target **All divisions** or one division, add an optional CTA link, set an expiration date, or pause/delete anytime.
- **Contact Inbox (`/staff/messages`):** Read inquiries submitted through `/contact`. Filter `Unread`, open the slide-over reader, reply via your email client, and mark messages read/unread.
- **Staff Team (`/staff/staff`):** Invite the other 3 instructors by email using **Invite Staff Member**. Copy and share the single-use onboarding link (`/auth/invite?token=...`). Staff accounts are strictly invite-only.
- **Feedback (`/staff/feedback`):** Review end-of-camp parent and student survey ratings and see which testimonials have public-sharing permission for next year.
- **Settings (`/staff/settings`):** Update camp name, year, dates, registration open/close window, public contact email, XP point rules, minimum attendance for certificates, the donate toggle, and each division's name, recommended grades, seat capacity, Classroom code, and Classroom URL.

---

## 11. Quick Pre-Camp Checklist (Week Before Launch)

- [ ] Replace all placeholder teacher bios/headshots in `/staff/teachers`.
- [ ] Replace placeholder Google Classroom codes/URLs in `/staff/settings`.
- [ ] Add real Google Meet links and agendas for all 30 sessions in `/staff/sessions`.
- [ ] Publish Week 1 homework assignments and quizzes in `/staff/homework`.
- [ ] Approve all ready registrations and export each division CSV to invite campers to Google Classroom.
- [ ] Post a welcome announcement banner in `/staff/announcements`.
