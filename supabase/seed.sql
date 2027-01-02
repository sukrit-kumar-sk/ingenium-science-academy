-- =============================================================================
-- Ingenium Science Academy — Idempotent Development Seed Data (J4)
-- =============================================================================
-- Populates placeholder camp configuration for 2027 so the public site and
-- dashboards have realistic, staff-editable records with ZERO hard-coded UI data.
--
-- Privacy rule (agents.md §4):
--   - ZERO real personal data, ZERO real student records, ZERO secrets.
--   - Placeholder teacher names/bios and Classroom/Meet URLs are clearly marked
--     and editable inside the Staff dashboard.
--   - Camp dates: Mon July 12 – Fri July 23, 2027 (US Eastern Time).
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 1. Divisions (3 grade tracks, default capacity 25 each = 75 total)
-- -----------------------------------------------------------------------------
INSERT INTO public.divisions (
  camp_year,
  slug,
  name,
  recommended_grades,
  capacity,
  classroom_link,
  classroom_code,
  sort_order
)
VALUES
  (
    2027,
    'lower-elementary',
    'Lower Elementary',
    'Grades K-2',
    25,
    'https://classroom.google.com/c/placeholder-lower-2027',
    'ING-LOW-27',
    1
  ),
  (
    2027,
    'upper-elementary',
    'Upper Elementary',
    'Grades 3-5',
    25,
    'https://classroom.google.com/c/placeholder-upper-2027',
    'ING-UPP-27',
    2
  ),
  (
    2027,
    'middle-school',
    'Middle School',
    'Grades 6-8',
    25,
    'https://classroom.google.com/c/placeholder-middle-2027',
    'ING-MID-27',
    3
  )
ON CONFLICT (camp_year, slug) DO UPDATE SET
  name = EXCLUDED.name,
  recommended_grades = EXCLUDED.recommended_grades,
  capacity = EXCLUDED.capacity,
  classroom_link = EXCLUDED.classroom_link,
  classroom_code = EXCLUDED.classroom_code,
  sort_order = EXCLUDED.sort_order;

-- -----------------------------------------------------------------------------
-- 2. Placeholder High School Student Instructors (4 teachers)
-- -----------------------------------------------------------------------------
INSERT INTO public.staff_teachers (
  id,
  camp_year,
  name,
  role_title,
  bio,
  fun_fact,
  photo_url,
  sort_order,
  is_active
)
VALUES
  (
    '11111111-1111-4111-8111-000000000001',
    2027,
    'Maya Lin (Placeholder)',
    'Co-Founder & Life Sciences Instructor',
    'High school senior passionate about cellular biology, human health, and helping younger learners discover how living systems work.',
    'Grew a windowsill bioluminescent algae jar for her school science fair.',
    NULL,
    1,
    true
  ),
  (
    '11111111-1111-4111-8111-000000000002',
    2027,
    'Jordan Patel (Placeholder)',
    'Co-Founder & Chemistry Instructor',
    'High school junior who loves exploring everyday molecules, materials science, and turning complex chemistry ideas into clear stories.',
    'Collects periodic table element cards and bakes sourdough to study fermentation.',
    NULL,
    2,
    true
  ),
  (
    '11111111-1111-4111-8111-000000000003',
    2027,
    'Alex Rivera (Placeholder)',
    'Co-Founder & Physics & Robotics Instructor',
    'High school robotics captain fascinated by motion, electricity, sensors, and how engineers turn physics principles into helpful machines.',
    'Built a line-following rover out of recycled cardboard and microcontrollers.',
    NULL,
    3,
    true
  ),
  (
    '11111111-1111-4111-8111-000000000004',
    2027,
    'Samira Brooks (Placeholder)',
    'Co-Founder & Earth & Space Instructor',
    'High school astronomy club president excited to share planetary geology, telescopes, and the future of space exploration.',
    'Has spotted Jupiter''s four Galilean moons from her backyard telescope.',
    NULL,
    4,
    true
  )
ON CONFLICT (id) DO UPDATE SET
  camp_year = EXCLUDED.camp_year,
  name = EXCLUDED.name,
  role_title = EXCLUDED.role_title,
  bio = EXCLUDED.bio,
  fun_fact = EXCLUDED.fun_fact,
  photo_url = EXCLUDED.photo_url,
  sort_order = EXCLUDED.sort_order,
  is_active = EXCLUDED.is_active;

-- -----------------------------------------------------------------------------
-- 3. Placeholder Subjects (10 weekdays: Mon Jul 12 – Fri Jul 23, 2027)
--    Week 1 = Discover (Days 1-5) & Week 2 = Apply (Days 6-10)
--    All 10 subjects use 100% Nano Banana transparent WebP illustrations.
-- -----------------------------------------------------------------------------
INSERT INTO public.subjects (
  camp_year,
  day_number,
  date,
  week,
  slug,
  title,
  description,
  real_world_application,
  teacher_id,
  accent_color,
  icon_name,
  image_url
)
VALUES
  (
    2027,
    1,
    DATE '2027-07-12',
    1,
    'biology',
    'Biology',
    'Zoom inside cells, DNA blueprints, and ecosystems to uncover what makes every living organism tick.',
    'Forms the foundation for modern vaccines, conservation science, and medical diagnostics.',
    '11111111-1111-4111-8111-000000000001',
    '#34D399',
    'Dna',
    '/images/subjects/biology.webp'
  ),
  (
    2027,
    2,
    DATE '2027-07-13',
    1,
    'chemistry',
    'Chemistry',
    'Explore atoms, chemical bonds, and colorful reactions that transform ordinary ingredients into entirely new substances.',
    'Powers clean batteries, water purification, and safer everyday materials.',
    '11111111-1111-4111-8111-000000000002',
    '#C084FC',
    'FlaskConical',
    '/images/subjects/chemistry.webp'
  ),
  (
    2027,
    3,
    DATE '2027-07-14',
    1,
    'physics',
    'Physics',
    'Investigate forces, motion, light waves, and magnetism through interactive visual models and thought experiments.',
    'Explains how roller coasters, optical fibers, and electric motors operate reliably.',
    '11111111-1111-4111-8111-000000000003',
    '#38D6F5',
    'Magnet',
    '/images/subjects/physics.webp'
  ),
  (
    2027,
    4,
    DATE '2027-07-15',
    1,
    'earth-science',
    'Earth Science',
    'Journey from Earth''s glowing core to shifting tectonic plates, mineral crystals, and atmospheric weather patterns.',
    'Helps communities forecast extreme weather and steward freshwater resources.',
    '11111111-1111-4111-8111-000000000004',
    '#F59E0B',
    'Mountain',
    '/images/subjects/earth-science.webp'
  ),
  (
    2027,
    5,
    DATE '2027-07-16',
    1,
    'astronomy',
    'Astronomy',
    'Scan distant galaxies, star life cycles, and exoplanets to see how telescopes read light from across the cosmos.',
    'Drives breakthroughs in precision optics, imaging sensors, and global navigation.',
    '11111111-1111-4111-8111-000000000004',
    '#818CF8',
    'Telescope',
    '/images/subjects/astronomy.webp'
  ),
  (
    2027,
    6,
    DATE '2027-07-19',
    2,
    'medicine-health',
    'Medicine & Health',
    'See how biology moves from the microscope to the clinic through immune defense, medical imaging, and biotechnology.',
    'Shows how doctors and researchers design targeted treatments and wearable health monitors.',
    '11111111-1111-4111-8111-000000000001',
    '#34D399',
    'HeartPulse',
    '/images/subjects/medicine-health.webp'
  ),
  (
    2027,
    7,
    DATE '2027-07-20',
    2,
    'materials-food',
    'Materials & Food Science',
    'Apply chemistry to invent smart fabrics, biodegradable packaging, and delicious food structures.',
    'Connects molecular structure to sustainable packaging, aerospace composites, and nutrition.',
    '11111111-1111-4111-8111-000000000002',
    '#C084FC',
    'Atom',
    '/images/subjects/materials-food.webp'
  ),
  (
    2027,
    8,
    DATE '2027-07-21',
    2,
    'engineering-robotics',
    'Engineering & Robotics',
    'Turn physics into action by exploring how engineers design sensors, actuators, and autonomous machines.',
    'Reveals how robots assist in search-and-rescue, prosthetics, and planetary exploration.',
    '11111111-1111-4111-8111-000000000003',
    '#38D6F5',
    'Bot',
    '/images/subjects/engineering-robotics.webp'
  ),
  (
    2027,
    9,
    DATE '2027-07-22',
    2,
    'climate-environment',
    'Climate & Environment',
    'Use Earth science to understand renewable energy, carbon cycles, and ecosystem resilience around the globe.',
    'Highlights real-world solar, wind, and ecological engineering solutions.',
    '11111111-1111-4111-8111-000000000001',
    '#F59E0B',
    'Leaf',
    '/images/subjects/climate-environment.webp'
  ),
  (
    2027,
    10,
    DATE '2027-07-23',
    2,
    'space-exploration',
    'Space Exploration',
    'Put astronomy to work by planning orbital trajectories, Mars rovers, and habitats for future deep-space crews.',
    'Connects mission engineering to Earth-observing satellites and next-generation spacecraft.',
    '11111111-1111-4111-8111-000000000004',
    '#818CF8',
    'Rocket',
    '/images/subjects/space-exploration.webp'
  )
ON CONFLICT (camp_year, day_number) DO UPDATE SET
  date = EXCLUDED.date,
  week = EXCLUDED.week,
  slug = EXCLUDED.slug,
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  real_world_application = EXCLUDED.real_world_application,
  teacher_id = EXCLUDED.teacher_id,
  accent_color = EXCLUDED.accent_color,
  icon_name = EXCLUDED.icon_name,
  image_url = EXCLUDED.image_url;

-- Pair Week 1 Discover (Days 1-5) <-> Week 2 Apply (Days 6-10) bi-directionally
UPDATE public.subjects AS s
SET paired_subject_id = pair.id
FROM public.subjects AS pair
WHERE s.camp_year = 2027
  AND pair.camp_year = 2027
  AND (
    (s.day_number <= 5 AND pair.day_number = s.day_number + 5)
    OR (s.day_number >= 6 AND pair.day_number = s.day_number - 5)
  );

-- -----------------------------------------------------------------------------
-- 4. Sample Sessions (30 total: 10 days x 3 divisions, US Eastern EDT -04:00)
--    Lower Elementary: 09:30-10:30 ET (1.0 hr)
--    Upper Elementary: 11:00-12:00 ET (1.0 hr)
--    Middle School:    13:00-14:30 ET (1.5 hr)
-- -----------------------------------------------------------------------------
INSERT INTO public.sessions (
  camp_year,
  subject_id,
  division_id,
  starts_at,
  ends_at,
  agenda,
  meet_link,
  classroom_link,
  recording_link
)
SELECT
  sub.camp_year,
  sub.id AS subject_id,
  div.id AS division_id,
  CASE div.slug
    WHEN 'lower-elementary' THEN (sub.date::text || ' 09:30:00-04:00')::timestamptz
    WHEN 'upper-elementary' THEN (sub.date::text || ' 11:00:00-04:00')::timestamptz
    ELSE (sub.date::text || ' 13:00:00-04:00')::timestamptz
  END AS starts_at,
  CASE div.slug
    WHEN 'lower-elementary' THEN (sub.date::text || ' 10:30:00-04:00')::timestamptz
    WHEN 'upper-elementary' THEN (sub.date::text || ' 12:00:00-04:00')::timestamptz
    ELSE (sub.date::text || ' 14:30:00-04:00')::timestamptz
  END AS ends_at,
  CASE div.slug
    WHEN 'lower-elementary' THEN
      '10 min curiosity warm-up · 30 min guided visual story on ' || sub.title || ' · 20 min interactive Q&A and Google Classroom preview'
    WHEN 'upper-elementary' THEN
      '10 min launch puzzle · 35 min deep dive into ' || sub.title || ' · 15 min group discussion and Google Classroom wrap-up'
    ELSE
      '15 min real-world mystery · 50 min interactive seminar on ' || sub.title || ' · 25 min case study workshop & Google Classroom Q&A'
  END AS agenda,
  'https://meet.google.com/placeholder-' || div.slug || '-day-' || sub.day_number,
  div.classroom_link,
  NULL
FROM public.subjects sub
CROSS JOIN public.divisions div
WHERE sub.camp_year = 2027
  AND div.camp_year = 2027
ON CONFLICT (subject_id, division_id) DO UPDATE SET
  starts_at = EXCLUDED.starts_at,
  ends_at = EXCLUDED.ends_at,
  agenda = EXCLUDED.agenda,
  meet_link = EXCLUDED.meet_link,
  classroom_link = EXCLUDED.classroom_link,
  recording_link = EXCLUDED.recording_link;

-- -----------------------------------------------------------------------------
-- 5. Camp Settings (only explicitly safe keys are marked is_public = true)
-- -----------------------------------------------------------------------------
INSERT INTO public.settings (key, value, is_public, description)
VALUES
  (
    'camp_name',
    '"Ingenium Science Academy"'::jsonb,
    true,
    'Official camp display name shown across public pages, emails, and certificates.'
  ),
  (
    'camp_year',
    '2027'::jsonb,
    true,
    'Active camp season year.'
  ),
  (
    'camp_start_date',
    '"2027-07-12"'::jsonb,
    true,
    'First weekday of camp (Monday, July 12, 2027).'
  ),
  (
    'camp_end_date',
    '"2027-07-23"'::jsonb,
    true,
    'Final weekday of camp (Friday, July 23, 2027).'
  ),
  (
    'registration_opens_at',
    '"2027-03-01T09:00:00-05:00"'::jsonb,
    true,
    'Timestamp (US Eastern) when registration opens.'
  ),
  (
    'registration_closes_at',
    '"2027-07-05T23:59:59-04:00"'::jsonb,
    true,
    'Timestamp (US Eastern) when registration closes.'
  ),
  (
    'timezone',
    '"America/New_York"'::jsonb,
    true,
    'Canonical camp timezone for storing and labeling session schedules.'
  ),
  (
    'contact_email',
    '"hello@ingeniumscience.example"'::jsonb,
    true,
    'Dedicated public contact email placeholder (updated by staff before launch).'
  ),
  (
    'donate_enabled',
    'false'::jsonb,
    true,
    'Feature flag controlling whether live donation checkout is enabled.'
  ),
  (
    'xp_rules',
    '{"attendance": 50, "homework_submit": 20, "quiz_correct": 5, "subject_badge": 50}'::jsonb,
    true,
    'Legacy point rules retained for non-breaking schema compatibility. Certificate of Completion eligibility is based on attendance (homework, quizzes, materials, feedback, and recordings live on Google Classroom).'
  ),
  (
    'certificate_min_attendance',
    '8'::jsonb,
    true,
    'Minimum attended sessions (out of 10) required to unlock the completion certificate PDF.'
  ),
  (
    'internal_staff_notes',
    '{"onboarding_checklist": "Replace placeholder Meet/Classroom links and teacher photos before March 1, 2027. All homework, assignments, quizzes, materials, feedback, and recordings live on Google Classroom; this site handles Attendance, Certificates of Completion, and Google Classroom links."}'::jsonb,
    false,
    'Private staff-only configuration notes (never exposed to anon or families).'
  )
ON CONFLICT (key) DO UPDATE SET
  value = EXCLUDED.value,
  is_public = EXCLUDED.is_public,
  description = EXCLUDED.description;

-- -----------------------------------------------------------------------------
-- 6. Sample Welcome Announcement (Google Classroom-first workflow)
-- -----------------------------------------------------------------------------
INSERT INTO public.announcements (
  id,
  camp_year,
  title,
  message,
  division_id,
  action_label,
  action_href,
  active
)
VALUES
  (
    '22222222-2222-4222-8222-000000000001',
    2027,
    'Everything for Class Lives in Google Classroom',
    'All homework, assignments, quizzes, materials, feedback, and session recordings are posted on Google Classroom. Use this website to track Attendance, download your Certificate of Completion, and jump straight into Google Classroom and live sessions.',
    NULL,
    'Open Dashboard',
    '/student',
    true
  )
ON CONFLICT (id) DO UPDATE SET
  camp_year = EXCLUDED.camp_year,
  title = EXCLUDED.title,
  message = EXCLUDED.message,
  division_id = EXCLUDED.division_id,
  action_label = EXCLUDED.action_label,
  action_href = EXCLUDED.action_href,
  active = EXCLUDED.active;

COMMIT;
