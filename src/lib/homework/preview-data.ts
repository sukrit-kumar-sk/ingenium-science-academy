import {
  FALLBACK_CAMP_SETTINGS,
  FALLBACK_DIVISIONS,
  FALLBACK_SUBJECTS,
  FALLBACK_TEACHERS,
} from "@/lib/supabase";
import {
  getPreviewStaffDashboardData,
  type StaffDivisionRecord,
  type StaffSubjectRecord,
} from "@/lib/staff/preview-data";
import type { QuizQuestion, QuizSubmissionAnswer } from "@/types";

export interface HomeworkAssignmentDetail {
  id: number;
  subjectId: number;
  dayNumber: number;
  date: string;
  week: 1 | 2;
  subjectTitle: string;
  subjectSlug: string;
  accentColor: string;
  iconName: string;
  imageUrl: string | null;
  teacherName: string;
  divisionId: number;
  divisionName: string;
  title: string;
  instructions: string;
  googleDocLink: string | null;
  dueAt: string | null;
  allowUpload: boolean;
  isPublished: boolean;
  quiz: QuizQuestion[];
}

export interface StudentSubmissionState {
  id: string | null;
  answer: string;
  filePath: string | null;
  fileSignedUrl: string | null;
  quizAnswers: QuizSubmissionAnswer[];
  quizScore: number | null;
  score: number | null;
  feedback: string | null;
  status: "not_started" | "draft" | "submitted" | "reviewed";
  submittedAt: string | null;
  reviewedAt: string | null;
}

export interface StudentHomeworkMissionData {
  isPreview: boolean;
  studentFirstName: string;
  divisionName: string;
  assignment: HomeworkAssignmentDetail;
  submission: StudentSubmissionState;
  xpRewardSubmit: number;
  xpRewardQuizCorrect: number;
  xpRewardBadge: number;
}

export interface StaffSubmissionRecord {
  id: string;
  assignmentId: number;
  assignmentTitle: string;
  dayNumber: number;
  subjectTitle: string;
  accentColor: string;
  divisionId: number;
  divisionName: string;
  studentId: string;
  studentName: string;
  studentUsername: string;
  answer: string | null;
  filePath: string | null;
  fileSignedUrl: string | null;
  quizAnswers: QuizSubmissionAnswer[];
  quizQuestions: QuizQuestion[];
  quizScore: number | null;
  score: number | null;
  feedback: string | null;
  status: "draft" | "submitted" | "reviewed";
  submittedAt: string | null;
  reviewedAt: string | null;
}

export interface StaffHomeworkPageData {
  isPreview: boolean;
  divisions: StaffDivisionRecord[];
  subjects: StaffSubjectRecord[];
  assignments: HomeworkAssignmentDetail[];
  submissions: StaffSubmissionRecord[];
  needsGradingCount: number;
}

const PREVIEW_QUIZZES_BY_DAY: Record<number, QuizQuestion[]> = {
  1: [
    {
      id: "bio-q1",
      prompt: "Which organelle acts like the power plant of a living cell?",
      options: ["Mitochondria", "Cell wall", "Vacuole", "Ribosome"],
      correctIndex: 0,
      explanation:
        "Mitochondria convert nutrients into usable cellular energy (ATP)!",
    },
    {
      id: "bio-q2",
      prompt:
        "What molecule carries the genetic instructions for living things?",
      options: ["Oxygen", "DNA", "Quartz", "Helium"],
      correctIndex: 1,
      explanation:
        "DNA (deoxyribonucleic acid) stores the blueprint for building proteins and cells.",
    },
  ],
  2: [
    {
      id: "chem-q1",
      prompt: "What happens during a chemical reaction?",
      options: [
        "Atoms rearrange to form new substances",
        "Atoms disappear completely",
        "Only the shape of an object changes",
        "Gravity turns off",
      ],
      correctIndex: 0,
      explanation:
        "Chemical reactions break and form bonds so the same atoms create brand-new substances.",
    },
    {
      id: "chem-q2",
      prompt: "Which particles orbit the nucleus of an atom?",
      options: ["Protons", "Electrons", "Neutrons", "Photons"],
      correctIndex: 1,
      explanation:
        "Electrons carry a negative charge and move in clouds around the nucleus.",
    },
  ],
  3: [
    {
      id: "phys-q1",
      prompt: "What happens when two north poles of magnets face each other?",
      options: [
        "They pull together strongly",
        "They push apart (repel)",
        "They turn into copper",
        "Nothing happens at all",
      ],
      correctIndex: 1,
      explanation:
        "Like magnetic poles repel each other, while opposite poles attract!",
    },
    {
      id: "phys-q2",
      prompt: "Which force keeps planets orbiting smoothly around the Sun?",
      options: ["Friction", "Gravity", "Static electricity", "Buoyancy"],
      correctIndex: 1,
      explanation:
        "Gravity acts across vast distances in space, pulling planets into stable orbits.",
    },
    {
      id: "phys-q3",
      prompt: "What does a glass prism do to a beam of white sunlight?",
      options: [
        "Freezes the light",
        "Splits it into a rainbow spectrum of colors",
        "Turns it into sound waves",
        "Blocks every color",
      ],
      correctIndex: 1,
      explanation:
        "Different wavelengths of light bend by slightly different amounts inside a prism!",
    },
  ],
  4: [
    {
      id: "earth-q1",
      prompt: "What causes earthquakes and helps build mountain ranges?",
      options: [
        "Shifting tectonic plates",
        "Ocean tides",
        "Cloud shadows",
        "Moon phases",
      ],
      correctIndex: 0,
      explanation:
        "Earth's crust is divided into slowly moving tectonic plates that collide and slide.",
    },
  ],
  5: [
    {
      id: "astro-q1",
      prompt:
        "Why do astronomers launch space telescopes above Earth's atmosphere?",
      options: [
        "To get closer to the Moon",
        "To avoid atmospheric blur and see clearer starlight",
        "Because telescopes only work in zero gravity",
        "To escape sunlight",
      ],
      correctIndex: 1,
      explanation:
        "Earth's atmosphere scatters and blurs starlight; space telescopes capture razor-sharp views!",
    },
  ],
};

function buildPreviewAssignments(): HomeworkAssignmentDetail[] {
  const teacherById = new Map(FALLBACK_TEACHERS.map((t) => [t.id, t.name]));
  const division = FALLBACK_DIVISIONS[1]; // Upper Elementary default for student preview
  const assignments: HomeworkAssignmentDetail[] = [];

  for (const subject of FALLBACK_SUBJECTS) {
    const quiz = PREVIEW_QUIZZES_BY_DAY[subject.day_number] ?? [
      {
        id: `day-${subject.day_number}-q1`,
        prompt: `How does ${subject.title} connect to everyday life?`,
        options: [
          subject.real_world_application,
          "It only exists in science fiction movies",
          "It cannot be studied online",
        ],
        correctIndex: 0,
        explanation: subject.real_world_application,
      },
    ];

    assignments.push({
      id: 100 + subject.day_number,
      subjectId: subject.id,
      dayNumber: subject.day_number,
      date: subject.date,
      week: subject.week,
      subjectTitle: subject.title,
      subjectSlug: subject.slug,
      accentColor: subject.accent_color,
      iconName: subject.icon_name,
      imageUrl: subject.image_url,
      teacherName:
        (subject.teacher_id ? teacherById.get(subject.teacher_id) : null) ??
        "Ingenium Instructor",
      divisionId: division.id,
      divisionName: division.name,
      title: `Day ${subject.day_number}: ${subject.title} Mission`,
      instructions: `${subject.description}\n\n1. Complete the quick warm-up quiz below.\n2. Share 2–3 sentences describing one real-world way ${subject.title.toLowerCase()} surprised you today.\n3. Optional: upload a photo of a sketch, diagram, or notebook page!`,
      googleDocLink: "#preview-classroom",
      dueAt: `${subject.date}T22:00:00-04:00`,
      allowUpload: true,
      isPublished: true,
      quiz,
    });
  }

  return assignments;
}

export function getPreviewStudentHomeworkMission(
  dayNumber: number
): StudentHomeworkMissionData | null {
  const assignments = buildPreviewAssignments();
  const assignment =
    assignments.find((a) => a.dayNumber === dayNumber) ?? assignments[2];
  if (!assignment) return null;

  const isReviewedDay = dayNumber === 1;
  const isSubmittedDay = dayNumber === 2;

  const submission: StudentSubmissionState = isReviewedDay
    ? {
        id: "77777777-1111-4111-8111-000000000001",
        answer:
          "I loved learning that mitochondria power every cell like tiny solar batteries inside our bodies!",
        filePath: null,
        fileSignedUrl: null,
        quizAnswers: assignment.quiz.map((q) => ({
          questionId: q.id,
          selectedIndex: q.correctIndex,
          isCorrect: true,
        })),
        quizScore: assignment.quiz.length,
        score: 100,
        feedback:
          "Wonderful explanation, Maya! Your solar battery analogy for mitochondria is spot-on. Keep up the stellar curiosity!",
        status: "reviewed",
        submittedAt: "2027-07-12T18:30:00Z",
        reviewedAt: "2027-07-12T20:15:00Z",
      }
    : isSubmittedDay
      ? {
          id: "77777777-1111-4111-8111-000000000002",
          answer:
            "Baking soda and vinegar fizzing is a chemical reaction that creates carbon dioxide gas bubbles!",
          filePath: null,
          fileSignedUrl: null,
          quizAnswers: assignment.quiz.map((q) => ({
            questionId: q.id,
            selectedIndex: q.correctIndex,
            isCorrect: true,
          })),
          quizScore: assignment.quiz.length,
          score: null,
          feedback: null,
          status: "submitted",
          submittedAt: "2027-07-13T19:00:00Z",
          reviewedAt: null,
        }
      : {
          id: null,
          answer: "",
          filePath: null,
          fileSignedUrl: null,
          quizAnswers: [],
          quizScore: null,
          score: null,
          feedback: null,
          status: "not_started",
          submittedAt: null,
          reviewedAt: null,
        };

  return {
    isPreview: true,
    studentFirstName: "Maya",
    divisionName: "Upper Elementary",
    assignment,
    submission,
    xpRewardSubmit: FALLBACK_CAMP_SETTINGS.xpRules.homework_submit,
    xpRewardQuizCorrect: FALLBACK_CAMP_SETTINGS.xpRules.quiz_correct,
    xpRewardBadge: FALLBACK_CAMP_SETTINGS.xpRules.subject_badge,
  };
}

export function getPreviewStaffHomeworkPageData(): StaffHomeworkPageData {
  const staffPreview = getPreviewStaffDashboardData();
  const assignments = buildPreviewAssignments();
  const day1 = assignments[0];
  const day2 = assignments[1];
  const day3 = assignments[2];

  const submissions: StaffSubmissionRecord[] = [
    {
      id: "77777777-1111-4111-8111-000000000101",
      assignmentId: day3.id,
      assignmentTitle: day3.title,
      dayNumber: day3.dayNumber,
      subjectTitle: day3.subjectTitle,
      accentColor: day3.accentColor,
      divisionId: 2,
      divisionName: "Upper Elementary",
      studentId: "22222222-1111-4111-8111-000000000002",
      studentName: "Nadia Comet",
      studentUsername: "nadia_lab",
      answer:
        "I sketched a floating maglev train that uses repelling north poles underneath the track so there is almost zero friction!",
      filePath: null,
      fileSignedUrl: null,
      quizAnswers: day3.quiz.map((q) => ({
        questionId: q.id,
        selectedIndex: q.correctIndex,
        isCorrect: true,
      })),
      quizQuestions: day3.quiz,
      quizScore: day3.quiz.length,
      score: null,
      feedback: null,
      status: "submitted",
      submittedAt: "2027-07-14T18:20:00Z",
      reviewedAt: null,
    },
    {
      id: "77777777-1111-4111-8111-000000000102",
      assignmentId: day2.id,
      assignmentTitle: day2.title,
      dayNumber: day2.dayNumber,
      subjectTitle: day2.subjectTitle,
      accentColor: day2.accentColor,
      divisionId: 3,
      divisionName: "Middle School",
      studentId: "22222222-1111-4111-8111-000000000003",
      studentName: "Devon Kepler",
      studentUsername: "devon_rover",
      answer:
        "Electrons shared between atoms form covalent bonds—like water (H2O) and the polymers in reusable spacecraft panels.",
      filePath: null,
      fileSignedUrl: null,
      quizAnswers: day2.quiz.map((q) => ({
        questionId: q.id,
        selectedIndex: q.correctIndex,
        isCorrect: true,
      })),
      quizQuestions: day2.quiz,
      quizScore: day2.quiz.length,
      score: null,
      feedback: null,
      status: "submitted",
      submittedAt: "2027-07-13T20:10:00Z",
      reviewedAt: null,
    },
    {
      id: "77777777-1111-4111-8111-000000000103",
      assignmentId: day1.id,
      assignmentTitle: day1.title,
      dayNumber: day1.dayNumber,
      subjectTitle: day1.subjectTitle,
      accentColor: day1.accentColor,
      divisionId: 1,
      divisionName: "Lower Elementary",
      studentId: "22222222-1111-4111-8111-000000000001",
      studentName: "Leo Starlight",
      studentUsername: "astro_leo",
      answer:
        "Cells are like tiny Lego bricks that build plants, frogs, and humans!",
      filePath: null,
      fileSignedUrl: null,
      quizAnswers: day1.quiz.map((q) => ({
        questionId: q.id,
        selectedIndex: q.correctIndex,
        isCorrect: true,
      })),
      quizQuestions: day1.quiz,
      quizScore: day1.quiz.length,
      score: 95,
      feedback: "Awesome Lego analogy, Leo! You earned your Biology Badge!",
      status: "reviewed",
      submittedAt: "2027-07-12T17:45:00Z",
      reviewedAt: "2027-07-12T19:15:00Z",
    },
  ];

  return {
    isPreview: true,
    divisions: staffPreview.divisions,
    subjects: staffPreview.subjects,
    assignments,
    submissions,
    needsGradingCount: submissions.filter((s) => s.status === "submitted")
      .length,
  };
}
