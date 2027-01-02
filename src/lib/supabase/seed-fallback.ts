import type { XpRulesSetting } from "@/types";

export interface PublicCampSettings {
  campName: string;
  campYear: number;
  campStartDate: string;
  campEndDate: string;
  registrationOpensAt: string;
  registrationClosesAt: string;
  timezone: string;
  contactEmail: string;
  donateEnabled: boolean;
  xpRules: XpRulesSetting;
  certificateMinAttendance: number;
}

export interface PublicDivisionRecord {
  id: number;
  camp_year: number;
  slug: string;
  name: string;
  recommended_grades: string;
  capacity: number;
  sort_order: number;
  seats_left: number;
}

export interface PublicTeacherRecord {
  id: string;
  camp_year: number;
  name: string;
  role_title: string;
  bio: string;
  fun_fact: string | null;
  photo_url: string | null;
  sort_order: number;
}

export interface PublicSubjectRecord {
  id: number;
  camp_year: number;
  day_number: number;
  date: string;
  week: 1 | 2;
  slug: string;
  title: string;
  description: string;
  real_world_application: string;
  teacher_id: string | null;
  accent_color: string;
  icon_name: string;
  image_url: string | null;
  paired_subject_id: number | null;
}

/**
 * Public session schedule record — strictly excludes meet_link, classroom_link,
 * and recording_link (agents.md §4).
 */
export interface PublicSessionRecord {
  id: number;
  camp_year: number;
  subject_id: number;
  division_id: number;
  starts_at: string;
  ends_at: string;
  agenda: string | null;
}

/**
 * Mirrors supabase/seed.sql for local preview / static builds before
 * a live Supabase project is linked. Never includes protected class links
 * or real personal data.
 */
export const FALLBACK_CAMP_SETTINGS: PublicCampSettings = {
  campName: "Ingenium Science Academy",
  campYear: 2027,
  campStartDate: "2027-07-12",
  campEndDate: "2027-07-23",
  registrationOpensAt: "2027-01-01T00:00:00-05:00",
  registrationClosesAt: "2027-07-05T23:59:59-04:00",
  timezone: "America/New_York",
  contactEmail: "hello@ingeniumscience.example",
  donateEnabled: false,
  // Legacy keys retained for non-breaking DB compatibility; certificate
  // eligibility is based solely on attendance (homework, quizzes, materials,
  // feedback, and recordings live on Google Classroom).
  xpRules: {
    attendance: 50,
    homework_submit: 20,
    quiz_correct: 5,
    subject_badge: 50,
  },
  certificateMinAttendance: 8,
};

export const FALLBACK_DIVISIONS: readonly PublicDivisionRecord[] = [
  {
    id: 1,
    camp_year: 2027,
    slug: "lower-elementary",
    name: "Lower Elementary",
    recommended_grades: "Grades K–2",
    capacity: 25,
    sort_order: 1,
    seats_left: 25,
  },
  {
    id: 2,
    camp_year: 2027,
    slug: "upper-elementary",
    name: "Upper Elementary",
    recommended_grades: "Grades 3–5",
    capacity: 25,
    sort_order: 2,
    seats_left: 25,
  },
  {
    id: 3,
    camp_year: 2027,
    slug: "middle-school",
    name: "Middle School",
    recommended_grades: "Grades 6–8",
    capacity: 25,
    sort_order: 3,
    seats_left: 25,
  },
];

export const FALLBACK_TEACHERS: readonly PublicTeacherRecord[] = [
  {
    id: "11111111-1111-4111-8111-000000000001",
    camp_year: 2027,
    name: "Maya Lin (Placeholder)",
    role_title: "Co-Founder & Life Sciences Instructor",
    bio: "High school senior passionate about cellular biology, human health, and helping younger learners discover how living systems work.",
    fun_fact:
      "Grew a windowsill bioluminescent algae jar for her school science fair.",
    photo_url: null,
    sort_order: 1,
  },
  {
    id: "11111111-1111-4111-8111-000000000002",
    camp_year: 2027,
    name: "Jordan Patel (Placeholder)",
    role_title: "Co-Founder & Chemistry Instructor",
    bio: "High school junior who loves exploring everyday molecules, materials science, and turning complex chemistry ideas into clear stories.",
    fun_fact:
      "Collects periodic table element cards and bakes sourdough to study fermentation.",
    photo_url: null,
    sort_order: 2,
  },
  {
    id: "11111111-1111-4111-8111-000000000003",
    camp_year: 2027,
    name: "Alex Rivera (Placeholder)",
    role_title: "Co-Founder & Physics & Robotics Instructor",
    bio: "High school robotics captain fascinated by motion, electricity, sensors, and how engineers turn physics principles into helpful machines.",
    fun_fact:
      "Built a line-following rover out of recycled cardboard and microcontrollers.",
    photo_url: null,
    sort_order: 3,
  },
  {
    id: "11111111-1111-4111-8111-000000000004",
    camp_year: 2027,
    name: "Samira Brooks (Placeholder)",
    role_title: "Co-Founder & Earth & Space Instructor",
    bio: "High school astronomy club president excited to share planetary geology, telescopes, and the future of space exploration.",
    fun_fact:
      "Has spotted Jupiter's four Galilean moons from her backyard telescope.",
    photo_url: null,
    sort_order: 4,
  },
];

export const FALLBACK_SUBJECTS: readonly PublicSubjectRecord[] = [
  {
    id: 1,
    camp_year: 2027,
    day_number: 1,
    date: "2027-07-12",
    week: 1,
    slug: "biology",
    title: "Biology",
    description:
      "Zoom inside cells, DNA blueprints, and ecosystems to uncover what makes every living organism tick.",
    real_world_application:
      "Forms the foundation for modern vaccines, conservation science, and medical diagnostics.",
    teacher_id: "11111111-1111-4111-8111-000000000001",
    accent_color: "#34D399",
    icon_name: "Dna",
    image_url: "/images/subjects/biology.webp",
    paired_subject_id: 6,
  },
  {
    id: 2,
    camp_year: 2027,
    day_number: 2,
    date: "2027-07-13",
    week: 1,
    slug: "chemistry",
    title: "Chemistry",
    description:
      "Explore atoms, chemical bonds, and colorful reactions that transform ordinary ingredients into entirely new substances.",
    real_world_application:
      "Powers clean batteries, water purification, and safer everyday materials.",
    teacher_id: "11111111-1111-4111-8111-000000000002",
    accent_color: "#C084FC",
    icon_name: "FlaskConical",
    image_url: "/images/subjects/chemistry.webp",
    paired_subject_id: 7,
  },
  {
    id: 3,
    camp_year: 2027,
    day_number: 3,
    date: "2027-07-14",
    week: 1,
    slug: "physics",
    title: "Physics",
    description:
      "Investigate forces, motion, light waves, and magnetism through interactive visual models and thought experiments.",
    real_world_application:
      "Explains how roller coasters, optical fibers, and electric motors operate reliably.",
    teacher_id: "11111111-1111-4111-8111-000000000003",
    accent_color: "#38D6F5",
    icon_name: "Magnet",
    image_url: "/images/subjects/physics.webp",
    paired_subject_id: 8,
  },
  {
    id: 4,
    camp_year: 2027,
    day_number: 4,
    date: "2027-07-15",
    week: 1,
    slug: "earth-science",
    title: "Earth Science",
    description:
      "Journey from Earth's glowing core to shifting tectonic plates, mineral crystals, and atmospheric weather patterns.",
    real_world_application:
      "Helps communities forecast extreme weather and steward freshwater resources.",
    teacher_id: "11111111-1111-4111-8111-000000000004",
    accent_color: "#F59E0B",
    icon_name: "Mountain",
    image_url: "/images/subjects/earth-science.webp",
    paired_subject_id: 9,
  },
  {
    id: 5,
    camp_year: 2027,
    day_number: 5,
    date: "2027-07-16",
    week: 1,
    slug: "astronomy",
    title: "Astronomy",
    description:
      "Scan distant galaxies, star life cycles, and exoplanets to see how telescopes read light from across the cosmos.",
    real_world_application:
      "Drives breakthroughs in precision optics, imaging sensors, and global navigation.",
    teacher_id: "11111111-1111-4111-8111-000000000004",
    accent_color: "#818CF8",
    icon_name: "Telescope",
    image_url: "/images/subjects/astronomy.webp",
    paired_subject_id: 10,
  },
  {
    id: 6,
    camp_year: 2027,
    day_number: 6,
    date: "2027-07-19",
    week: 2,
    slug: "medicine-health",
    title: "Medicine & Health",
    description:
      "See how biology moves from the microscope to the clinic through immune defense, medical imaging, and biotechnology.",
    real_world_application:
      "Shows how doctors and researchers design targeted treatments and wearable health monitors.",
    teacher_id: "11111111-1111-4111-8111-000000000001",
    accent_color: "#34D399",
    icon_name: "HeartPulse",
    image_url: "/images/subjects/medicine-health.webp",
    paired_subject_id: 1,
  },
  {
    id: 7,
    camp_year: 2027,
    day_number: 7,
    date: "2027-07-20",
    week: 2,
    slug: "materials-food",
    title: "Materials & Food Science",
    description:
      "Apply chemistry to invent smart fabrics, biodegradable packaging, and delicious food structures.",
    real_world_application:
      "Connects molecular structure to sustainable packaging, aerospace composites, and nutrition.",
    teacher_id: "11111111-1111-4111-8111-000000000002",
    accent_color: "#C084FC",
    icon_name: "Atom",
    image_url: "/images/subjects/materials-food.webp",
    paired_subject_id: 2,
  },
  {
    id: 8,
    camp_year: 2027,
    day_number: 8,
    date: "2027-07-21",
    week: 2,
    slug: "engineering-robotics",
    title: "Engineering & Robotics",
    description:
      "Turn physics into action by exploring how engineers design sensors, actuators, and autonomous machines.",
    real_world_application:
      "Reveals how robots assist in search-and-rescue, prosthetics, and planetary exploration.",
    teacher_id: "11111111-1111-4111-8111-000000000003",
    accent_color: "#38D6F5",
    icon_name: "Bot",
    image_url: "/images/subjects/engineering-robotics.webp",
    paired_subject_id: 3,
  },
  {
    id: 9,
    camp_year: 2027,
    day_number: 9,
    date: "2027-07-22",
    week: 2,
    slug: "climate-environment",
    title: "Climate & Environment",
    description:
      "Use Earth science to understand renewable energy, carbon cycles, and ecosystem resilience around the globe.",
    real_world_application:
      "Highlights real-world solar, wind, and ecological engineering solutions.",
    teacher_id: "11111111-1111-4111-8111-000000000001",
    accent_color: "#F59E0B",
    icon_name: "Leaf",
    image_url: "/images/subjects/climate-environment.webp",
    paired_subject_id: 4,
  },
  {
    id: 10,
    camp_year: 2027,
    day_number: 10,
    date: "2027-07-23",
    week: 2,
    slug: "space-exploration",
    title: "Space Exploration",
    description:
      "Put astronomy to work by planning orbital trajectories, Mars rovers, and habitats for future deep-space crews.",
    real_world_application:
      "Connects mission engineering to Earth-observing satellites and next-generation spacecraft.",
    teacher_id: "11111111-1111-4111-8111-000000000004",
    accent_color: "#818CF8",
    icon_name: "Rocket",
    image_url: "/images/subjects/space-exploration.webp",
    paired_subject_id: 5,
  },
];

function buildFallbackSessions(): readonly PublicSessionRecord[] {
  const sessions: PublicSessionRecord[] = [];
  let nextId = 1;

  for (const subject of FALLBACK_SUBJECTS) {
    for (const division of FALLBACK_DIVISIONS) {
      let startClock = "13:00:00-04:00";
      let endClock = "14:30:00-04:00";
      let agenda = `15 min real-world mystery · 50 min interactive seminar on ${subject.title} · 25 min case study workshop & Google Classroom Q&A`;

      if (division.slug === "lower-elementary") {
        startClock = "09:30:00-04:00";
        endClock = "10:30:00-04:00";
        agenda = `10 min curiosity warm-up · 30 min guided visual story on ${subject.title} · 20 min interactive Q&A and Google Classroom preview`;
      } else if (division.slug === "upper-elementary") {
        startClock = "11:00:00-04:00";
        endClock = "12:00:00-04:00";
        agenda = `10 min launch puzzle · 35 min deep dive into ${subject.title} · 15 min group discussion and Google Classroom wrap-up`;
      }

      sessions.push({
        id: nextId++,
        camp_year: subject.camp_year,
        subject_id: subject.id,
        division_id: division.id,
        starts_at: `${subject.date}T${startClock}`,
        ends_at: `${subject.date}T${endClock}`,
        agenda,
      });
    }
  }

  return sessions;
}

export const FALLBACK_SESSIONS: readonly PublicSessionRecord[] =
  buildFallbackSessions();
