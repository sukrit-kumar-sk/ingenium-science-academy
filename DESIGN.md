# DESIGN.md — Ingenium Science Academy Visual Design Spec

> How every page should **look, move and feel**. Companion to `PLAN.md` (what to build) and `agents.md` (rules).
> If a design choice isn't covered here, follow the closest existing pattern and log the choice in `PROGRESS.md`.

---

## 1. Design Vision

**One-line feel:** *"A NASA mission control for young scientists."* It's dark, deep and starry, with warm gold that feels like an achievement and electric cyan that feels like discovery.

| For parents it must feel… | For kids it must feel… |
|---|---|
| Trustworthy, organized, safe, professional | Exciting, like exploring space or a lab |
| Clear info: dates, schedule, who teaches, safety | Rewarding: badges, XP, glowing buttons |
| Calm: no clutter, readable text | Alive: things move, react and sparkle (subtly) |

**Design principles**
1. **Clarity first, wow second.** Animation never hides information or slows a task down.
2. **One hero action per screen.** Register (public), Join Class (student), Approve (staff).
3. **Gold = important or earned.** Use gold only for primary CTAs, badges, highlights and achievements.
4. **Consistent rhythm.** Same spacing, radius and card styles everywhere.
5. **Kids first in the student area.** Big targets, few words, icons with every label.

**Reference inspiration:** NASA Space Place (kid energy), Linear.app and Vercel.com (polished dark UI, glow), Duolingo (badges/XP motivation), Apple product pages (scroll storytelling).

---

## 2. Brand & Logo

- **Name lockup:** "INGENIUM" in Space Grotesk Bold, letter-spaced +4%; "SCIENCE ACADEMY" below in Inter Medium, small caps, letter-spaced +20%, cyan.
- **Mark:** stylized **atom whose nucleus is a lightbulb** (idea + science). It has three gold elliptical orbits, each with one small cyan electron, and a gold/white glowing bulb in the center.
- **Generation:** create concepts with Nano Banana (Gemini image gen), then redraw/trace as a clean **SVG** (flat, 2–3 colors, works at 24px).
- **Variants:** full horizontal lockup (navbar), stacked lockup (hero/footer/certificate), mark only (favicon, loading spinner, app icon), one-color white version.
- **Clear space:** at least the height of the bulb on all sides. Minimum size is 24px for the mark and 120px wide for the lockup.
- **Don'ts:** no stretching, no drop shadows other than the defined gold glow, never on busy photos.

---

## 3. Color System

Dark theme is the **default and only theme** for public and student pages. The Staff dashboard uses the same palette with flatter, denser surfaces.

### Core palette
| Token | Hex | Use |
|---|---|---|
| `space-950` | `#060B1F` | Page background (deepest) |
| `space-900` | `#0A1230` | Main background |
| `space-800` | `#111B45` | Section bands, sidebar |
| `space-700` | `#1A2660` | Cards (solid) |
| `space-600` | `#26357A` | Borders, dividers, input borders |
| `gold-400` | `#FFCB5C` | Hover state of gold |
| `gold-500` | `#F5B935` | **Primary:** CTAs, highlights, badges |
| `gold-600` | `#D99A16` | Pressed state, gold text on light |
| `cyan-400` | `#38D6F5` | **Secondary:** links, focus rings, info, electrons |
| `cyan-600` | `#0EA5C6` | Cyan pressed |
| `violet-500` | `#7C5CFF` | Glow, gradients, decorative only (not for text) |
| `ink-50` | `#F4F6FF` | Primary text on dark |
| `ink-300` | `#A9B4D6` | Secondary/muted text |
| `ink-500` | `#6B7699` | Disabled text, placeholders |

### Status colors
| Token | Hex | Use |
|---|---|---|
| `success` | `#34D399` | Approved, submitted, present |
| `warning` | `#FBBF24` | Pending, due soon |
| `danger` | `#F87171` | Errors, rejected, absent |
| `info` | `#38D6F5` | Notices (same as cyan) |

### Signature gradients
- **Aurora** (hero background glow): radial `violet-500` at 20% opacity top-left + radial `cyan-400` at 15% bottom-right over `space-950`.
- **Gold shine** (primary buttons, badges): `linear-gradient(135deg, #FFCB5C 0%, #F5B935 50%, #D99A16 100%)`.
- **Glass border:** `linear-gradient(135deg, rgba(56,214,245,.5), rgba(124,92,255,.2), rgba(245,185,53,.4))` used as a 1px gradient border on featured cards.

### Subject accent colors & icons
Each subject gets an accent color (borders, icon tile, timeline dot) plus a Lucide icon. These are stored in the DB so staff can pick them.
| Placeholder subject | Accent | Icon |
|---|---|---|
| Biology / Medicine & Health | `#34D399` green | `Dna` / `HeartPulse` |
| Chemistry / Materials & Food | `#C084FC` purple | `FlaskConical` / `Atom` |
| Physics / Engineering & Robotics | `#38D6F5` cyan | `Magnet` / `Bot` |
| Earth Science / Climate | `#F59E0B` amber | `Mountain` / `Leaf` |
| Astronomy / Space Exploration | `#818CF8` indigo | `Telescope` / `Rocket` |

### Contrast rules (WCAG AA)
- `ink-50` and `ink-300` on any `space-*` surface pass. Gold and cyan text on `space-900` pass.
- **Text on gold buttons is always `space-950`** (never white).
- Violet is **never** used for body text. It's for glow and decoration only.

---

## 4. Typography

| Role | Font | Size (desktop / mobile) | Weight | Line height |
|---|---|---|---|---|
| Display (hero) | Space Grotesk | 72px / 40px | 700 | 1.05, tracking −2% |
| H1 | Space Grotesk | 48px / 32px | 700 | 1.1 |
| H2 | Space Grotesk | 36px / 28px | 600 | 1.2 |
| H3 | Space Grotesk | 24px / 20px | 600 | 1.3 |
| Eyebrow label | Inter | 13px | 600, UPPERCASE, tracking +12%, cyan | 1.4 |
| Body large | Inter | 18px / 17px | 400 | 1.65 |
| Body | Inter | 16px | 400 | 1.6 |
| Small / caption | Inter | 14px | 400 | 1.5 |
| Numbers (countdown, XP) | Space Grotesk | varies | 700, tabular figures | 1 |

- **Student dashboard minimum body size: 18px**, and buttons 20px.
- Max text line length is ~70 characters (`max-w-prose`).
- Headline highlight: one key word can get the gold gradient text (e.g., "Explore the **universe** of science").

---

## 5. Layout, Spacing & Shape

- **Grid:** 12 columns, max content width **1200px**, gutters 24px (desktop) / 16px (mobile).
- **Spacing scale (px):** 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Sections are separated by **96px** on desktop and **64px** on mobile.
- **Breakpoints:** mobile 375 · tablet 768 · laptop 1024 · desktop 1280+.
- **Radius:** buttons `rounded-xl` (12px), cards `rounded-2xl` (16px), big feature panels `rounded-3xl` (24px), pills/badges `rounded-full`.
- **Elevation and glow** (glow is used instead of heavy shadows):
  - `glow-sm`: `0 0 0 1px rgba(56,214,245,.15), 0 4px 20px rgba(6,11,31,.5)`
  - `glow-gold`: `0 0 24px rgba(245,185,53,.35)` on primary CTAs/badges
  - `glow-cyan`: `0 0 24px rgba(56,214,245,.3)` on focus/active cards
- **Glass panel:** `background: rgba(17,27,69,.55); backdrop-filter: blur(16px); border: 1px solid rgba(255,255,255,.08)`.

---

## 6. Backgrounds & Imagery

- **Starfield:** a full-page fixed canvas with 3 parallax layers of tiny stars (1–2px, white at 30–80% opacity). It drifts very slowly and shifts slightly with the mouse/scroll. A shooting star crosses at most once every ~20s. It is static when reduced motion is on.
- **Aurora glows:** 2–3 large blurred blobs (violet/cyan/gold at 10–20% opacity) behind key sections.
- **Grid lines:** faint "blueprint" grid (`rgba(56,214,245,.05)`, 48px) behind the Curriculum and Staff sections for a lab feel.
- **Illustrations:** consistent **3D-ish glossy style** (soft lighting, rounded shapes, navy/gold/cyan palette). Examples: floating planets, beakers, DNA helix, magnets, rockets. They're generated with Nano Banana from one shared style prompt so they all match, and exported as WebP with transparent backgrounds.
- **Photos:** teacher headshots only, in circle crops with a gold ring. **Never** student photos on public pages.
- **Icons:** Lucide, 1.75px stroke, sized 20/24/32. In the student area every icon sits in a colored tile (48–64px, `rounded-xl`, subject accent at 15% opacity background).

---

## 7. Motion & Interaction

| Token | Duration | Easing | Use |
|---|---|---|---|
| `fast` | 150ms | ease-out | Hover color, button press |
| `base` | 250ms | `cubic-bezier(.2,.8,.2,1)` | Cards, dropdowns, accordions |
| `slow` | 500ms | same | Section reveals, card flips |
| `spring` | Framer spring (stiffness 300, damping 24) | — | Badges popping in, XP ring |

**Signature interactions**
1. **3D atom hero:** a React Three Fiber scene. A glowing gold nucleus/bulb has 3 orbit rings with cyan electrons. It rotates slowly, **tilts toward the cursor**, and the electrons speed up briefly on hover. Click/tap it for a small particle burst. Mobile: lighter version with touch-drag rotate. Reduced motion: static rendered image.
2. **Scroll reveals:** sections fade up 24px plus opacity 0→1 (`slow`), with children staggered by 80ms. Each element animates once only.
3. **Flip cards (Curriculum):** 3D Y-axis flip (`slow`). The front shows the day, subject, icon and teacher; the back shows what you'll learn, the real-world use and session times.
4. **Hover tilt:** teacher and subject cards tilt up to 6° toward the cursor, with a moving light sheen.
5. **Buttons:** on hover, primary CTAs lift 2px, the glow grows and a shine sweeps across. On press they scale to 0.97.
6. **Countdown:** digits flip like an airport board.
7. **Badges:** when earned, they pop in with a spring, give off a burst of gold confetti/particles, and show a toast: "You earned the Chemistry Badge! 🧪".
8. **Progress ring:** animates from 0 to the current XP on load. Cyan→gold gradient stroke.
9. **Page transitions:** 200ms fade between routes.

**Reduced motion (`prefers-reduced-motion`):** turn off parallax, starfield drift, tilt, confetti, flips (use a cross-fade instead) and the 3D rotation. Keep instant state changes.

---

## 8. Components

### Buttons
| Variant | Look | Use |
|---|---|---|
| **Primary** | Gold shine gradient, `space-950` text, `glow-gold`, 48px tall (56px in student area), `rounded-xl` | Register, Join Class, Submit |
| **Secondary** | Transparent, 1px cyan border, cyan text; hover adds cyan 10% fill | Learn more, Open Classroom |
| **Ghost** | Text only, `ink-300` → `ink-50` on hover | Nav, tertiary |
| **Danger** | `danger` outline | Reject, delete |
- Every button can have a leading icon. Focus ring: 2px cyan with 2px offset. Loading state: spinner (atom mark) and the label stays.

### Cards
- **Standard card:** `space-700` at 60% opacity + glass blur, 1px border `white/8%`, `rounded-2xl`, 24px padding. On hover the border turns cyan at 30% and gets `glow-cyan`.
- **Featured card:** gradient glass border plus aurora glow behind.
- **Subject card:** accent-colored top edge (4px), icon tile, day pill ("Day 3 · Wed Jul 14"), title, teacher avatar + name.
- **Stat card (staff):** big number (Space Grotesk 36px), label, small trend/subtext.

### Navigation
- **Public navbar:** sticky, 72px tall. Transparent over the hero, then turns into a glass panel with a bottom border after 40px of scrolling. Left: logo lockup. Center: Home · About · Curriculum · FAQ · Contact. Right: "Log in" (ghost) + "Register" (primary, small). Active link has a gold underline dot.
- **Mobile navbar:** logo + hamburger → full-screen glass overlay menu, with large links that stagger in and the Register button at the bottom.
- **Dashboard nav:** left sidebar (240px, `space-800`) on desktop with icon + label items. On mobile it becomes a **bottom tab bar** (student: Home · Attendance · Certificate · Classroom).

### Forms
- Inputs are 48px tall, `space-800` fill, 1px `space-600` border, `rounded-xl`, with the label **above** (never placeholder-only). Focus: cyan border + glow. Errors: `danger` border + message below with an icon.
- **Registration wizard:** a step indicator at the top shows 6 numbered orbs connected by a line. Completed orbs are gold with a check, the current one is cyan and pulsing, and future ones are muted. Back/Next buttons sit fixed at the bottom on mobile.
- Division picker: 3 large selectable cards (icon, name, recommended grades, seats-left bar). The selected card gets a gold border + check.

### Feedback & status
- **Pills:** Pending (warning), Approved (success), Waitlist (cyan), Rejected (danger). Small, `rounded-full`, with a tinted background at 15%.
- **Toasts:** bottom-right (bottom-center on mobile), glass, with an icon and auto-dismiss after 4s.
- **Announcement banner:** full-width bar under the navbar, with a gold left border, megaphone icon and dismiss ×.
- **Empty states:** a friendly illustration (e.g., an astronaut floating) plus one line of copy plus an action. Example: "No homework yet. Your mission briefing arrives after class! 🚀"
- **Loading:** skeleton shimmer blocks in `space-700`. Full-page loads use the spinning atom mark.
- **Error page (404):** "Houston, we have a problem." Lost astronaut illustration and a "Return to base" button.

### Badges (gamification)
- Hexagonal badge shape, gold shine border, with the subject icon in the center on a subject-accent background. Locked badges are greyscale silhouettes with a lock and "Attend Day 4 to unlock".
- XP levels: Cadet → Explorer → Scientist → Pioneer → Ingenium Legend.

### Certificate (PDF)
- Landscape, navy background with a gold border frame and a faint star pattern. Stacked logo at the top. "Certificate of Completion" in Space Grotesk, student name in large gold script-like weight, camp dates, division, badges earned shown as small icons, and signature lines for the 4 instructors.

---

## 9. Page-by-Page Layouts

> ASCII wireframes show structure for desktop. Mobile stacks everything into one column in the same order.

### 9.1 Home
```
┌──────────────────────────────────────────────────────────────┐
│ [LOGO]   Home About Curriculum FAQ Contact   Log in [Register]│  ← transparent navbar
├──────────────────────────────────────────────────────────────┤
│  VIRTUAL SCIENCE CAMP · JULY 12–23, 2027 (eyebrow, cyan)      │
│  Explore the Universe                    ╭──── 3D ATOM ────╮  │
│  of Science.  (gold word)                │  (interactive)   │  │
│  10 days. 10 subjects. Live online.      ╰──────────────────╯  │
│  [Register Now ★]  [View Curriculum →]                         │
│  ┌ 182 ┐┌ 04 ┐┌ 12 ┐┌ 33 ┐  days · hrs · min · sec to launch   │
├──────────────────────────────────────────────────────────────┤
│  TRUST STRIP: 🎓 Grades K–8 · 💻 100% Live Online · 🆓 Free ·   │
│               👩‍🔬 Taught by passionate student scientists       │
├──────────────────────────────────────────────────────────────┤
│  HOW IT WORKS: 4 numbered steps connected by an orbit line     │
│  ① Register → ② Get approved → ③ Join class daily → ④ Earn    │
├──────────────────────────────────────────────────────────────┤
│  TWO WEEKS, TWO MISSIONS                                      │
│  ┌ WEEK 1 · DISCOVER ─────────┐ ┌ WEEK 2 · APPLY ───────────┐  │
│  │ Learn the core science      │ │ See science change the    │  │
│  │ [5 subject icons]           │ │ world [5 application icons]│  │
│  └─────────────────────────────┘ └───────────────────────────┘ │
├──────────────────────────────────────────────────────────────┤
│  SUBJECTS: horizontal scroll / 5-col grid of subject cards     │
├──────────────────────────────────────────────────────────────┤
│  CHOOSE YOUR DIVISION: 3 cards (Lower / Upper / Middle)        │
│  each with grades, session time, seats-left progress bar       │
├──────────────────────────────────────────────────────────────┤
│  QUIZ: "Which Scientist Are You?" glass panel, 5 questions,    │
│  big tap options → result card (Marie Curie, Einstein...)      │
│  + "Become one at Ingenium → Register"                         │
├──────────────────────────────────────────────────────────────┤
│  MEET THE TEAM: 4 tilt cards (photo, name, subjects)           │
├──────────────────────────────────────────────────────────────┤
│  FAQ teaser (4 questions) → [See all FAQs]                     │
├──────────────────────────────────────────────────────────────┤
│  FINAL CTA band: aurora glow, "Ready for launch?" [Register]   │
│  small "Support young scientists → Donate" link                │
├──────────────────────────────────────────────────────────────┤
│  FOOTER: logo, tagline, links, contact email, © 2027           │
└──────────────────────────────────────────────────────────────┘
```

### 9.2 About & Team
- Hero: "Built by students, for students." with a short mission paragraph and a floating illustration.
- Story section: 2 columns, text + illustration ("Why we started Ingenium").
- Values: 3 icon cards (Curiosity · Real-world thinking · Safe & welcoming).
- Team: 4 large profile cards (photo with gold ring, name, role, school grade, fun fact, subject chips in accent colors).
- How virtual camp works: Google Classroom + Meet explained in 3 steps with screenshots/mock UI.

### 9.3 Curriculum
```
  Week 1 · DISCOVER                        Week 2 · APPLY
  ●──────●──────●──────●──────●   ⟶   ●──────●──────●──────●──────●
 Mon12  Tue13  Wed14  Thu15  Fri16      Mon19  Tue20  Wed21  Thu22  Fri23
  [flip][flip] [flip] [flip] [flip]     [flip] [flip] [flip] [flip] [flip]
```
- Desktop: horizontal timeline with glowing dots (subject accent) and a cyan line that "draws" as you scroll. Week 1 and Week 2 are separated by a "Discover → Apply" arrow label.
- Each dot sits above a flip card. A matching pair (e.g., Day 1 Biology ↔ Day 6 Medicine) highlights together on hover to show the Discover→Apply connection.
- Filter pills at the top for the division (Lower / Upper / Middle). Session times on cards update for that division and show "10:00 AM ET (9:00 AM your time)".
- Mobile: vertical timeline with cards stacked down the left line.

### 9.4 Register
- Centered glass panel (max 720px) on the starfield, with the 6-orb step indicator on top.
- One topic per step, with large friendly headings ("Tell us about your young scientist").
- Right side on desktop: a small "What happens next" sticky card (approval → email → login).
- Success screen: a rocket launch animation and "Mission submitted! We'll email you when you're approved."
- When registration is closed: a countdown "Registration opens March 1" or a "Join the waitlist" message.

### 9.5 FAQ / Contact / Donate
- **FAQ:** category tabs + animated accordion (chevron rotates, content slides). Search box at the top.
- **Contact:** 2 columns: form (name, email, subject, message) + info card (email, response time, socials).
- **Donate (placeholder):** hero "Fuel the next generation of scientists", 3 impact cards, and a disabled "Donations coming soon" gold button.

### 9.6 Login
- Split screen. Left: illustration + quote ("The important thing is to never stop questioning." — Einstein). Right: a tab switch **"I'm a Student" / "I'm a Parent or Staff"**.
  - Student tab: big username + password fields, big "Blast Off 🚀" button, "Forgot password? Ask your parent to reset it."
  - Parent/Staff tab: email + password, "Continue with Google" for staff, and a forgot password link.

### 9.7 Student Dashboard (kid-first — Google Classroom-first)
> Updated 2027-01-01: Homework, assignments, quizzes, materials, feedback, and session recordings all live on **Google Classroom**. The website keeps Student Mission Control super simple: **Attendance**, **Certificate of Completion**, and **Google Classroom / Meet** access.

```
┌────────────────────────────────────────────────────────────┐
│ 📢 Announcement banner (if any)                              │
│ Good morning, Maya! 👋        [Attendance: 8/10 · Eligible] │
├────────────────────────────────────────────────────────────┤
│ ╔══════════ TODAY · DAY 3 · CHEMISTRY ═══════════════════╗ │
│ ║ [🧪 icon]  with Ms. Rivera · 10:00–11:00 AM ET          ║ │
│ ║ Starts in 00:14:32                                      ║ │
│ ║ [   📚 OPEN GOOGLE CLASSROOM (huge gold button)   ]     ║ │
│ ║ [ 🎥 Join Class (Google Meet) ]                         ║ │
│ ╚═════════════════════════════════════════════════════════╝ │
├───────────────────────────┬────────────────────────────────┤
│ HOMEWORK & RECORDINGS     │ MY ATTENDANCE & CERTIFICATE    │
│ All homework, quizzes,    │ 8 of 10 sessions attended      │
│ materials & recordings    │ 🎓 Certificate ready to download│
│ live on Google Classroom! │ [ Download Certificate (PDF) ] │
├───────────────────────────┴────────────────────────────────┤
│ MY MISSION MAP: 10 dots, past ✔, today glowing, future dim  │
└────────────────────────────────────────────────────────────┘
```
- The Today card is the biggest thing on the screen. When the session is live it shows a pulsing red **"LIVE NOW"** chip and the Join button glows and gently pulses.
- Before camp: the Today card becomes "Camp starts in X days" with a "Get ready" checklist (test your camera, join your Google Classroom).
- After camp: a celebration card with "Download your certificate 🎓" once attendance meets the threshold (default ≥ 8/10 sessions).

### 9.8 Google Classroom Handoff Routes (student)
- `/student/homework`, `/student/homework/[day]`, and `/student/recordings` stay live (no 404s) as friendly, kid-readable **Moved to Google Classroom** cards with a big gold **Open Google Classroom** button and division join code.

### 9.9 Parent Dashboard
- Calmer and more information-dense than the student view, using the same theme.
- Top: a card per child (name, division, status pill, attendance x/10, certificate eligibility).
- Tabs per child: Overview · Google Classroom · Info & Contacts · Password · Certificate.
- Side card: camp info (dates, Classroom code & link, Code of Conduct, contact email) plus a clear note that all homework, quizzes, materials, feedback, and recordings live on Google Classroom.

### 9.10 Staff Dashboard
- Sidebar: Overview · Registrations · Schedule · Sessions · Attendance · Announcements · Messages · Staff · Feedback · Settings. (Legacy `/staff/homework` stays alive as a friendly handoff page linking to Google Classroom.)
- **Overview:** stat cards (Registered 61/75, Pending 8, Waitlist 3, Average attendance), today's sessions list, and a registrations-per-division bar chart.
- **Tables:** dense rows (44px), sticky header, search, filters, bulk select, status pills, and row actions in a "⋯" menu. CSV export button top-right.
- **Attendance:** grid with students as rows and the 10 days as columns, plus quick-toggle chips (present ✔ green / absent ✖ grey) driving Certificate of Completion eligibility.
- **Editors:** slide-over panels from the right for editing a subject/session/announcement/teacher, with live preview.

---

## 10. Voice & Microcopy

- **Tone:** encouraging, clear and lightly space-themed. It's professional with parents and playful with kids.
- **Public/parents:** "Live online classes, taught by passionate high school scientists. Free for grades K–8."
- **Students:** short sentences with an emoji at most per line. "Ready, scientist? Your class starts soon!"
- **Space metaphors** (use sparingly): Launch (start), Mission (homework/day), Mission Control (dashboard), Return to base (home).
- **Errors are kind and specific:** "That password doesn't match. Try again or ask your parent to reset it." Never "Invalid input."
- **Dates:** "Mon, Jul 12" in UI, "Monday, July 12, 2027" in emails/certificates. **Times:** "10:00 AM ET (9:00 AM your time)".

---

## 11. Email Design
- 600px wide, navy header with the logo, white body for readability in all email apps, gold CTA button and a simple footer.
- Templates: Registration received · Approved (with login steps) · Camp starts Monday · Announcement.

---

## 12. Accessibility & Quality Checklist
- [ ] All text meets AA contrast. Gold/cyan are never used for small text on light backgrounds.
- [ ] Visible cyan focus ring on every interactive element. Full keyboard navigation, including the timeline and quiz.
- [ ] Touch targets ≥ 44px (≥ 56px in the student area).
- [ ] The 3D hero has a text alternative and doesn't block content. Page is still usable if WebGL fails.
- [ ] Reduced motion fully respected.
- [ ] Every icon-only button has an `aria-label`. Every image has alt text.
- [ ] Layout checked at 375 / 768 / 1280px. No horizontal scroll.
- [ ] Lighthouse ≥ 90 on Performance and Accessibility. 3D scene lazy-loaded below LCP.

---

## 13. Asset List (to generate/collect)
| Asset | Source | Status |
|---|---|---|
| Logo (SVG, 4 variants) + favicon | Nano Banana concept → SVG | ☐ |
| Hero fallback image of the 3D atom | Render from R3F scene | ☐ |
| 10 subject illustrations (matching style) | Nano Banana only, shared style prompt (no stand-ins; 5/10 done, 5 Week 2 pending quota reset) | [~] |
| Empty-state/404 astronaut illustrations (3) | Nano Banana | ☐ |
| 10 subject badges + locked state | SVG components | ☐ |
| Teacher headshots (4) | Team provides | ☐ |
| Open Graph share image (1200×630) | Designed in code / Nano Banana | ☐ |
| Certificate template | `@react-pdf/renderer` | ☐ |
