"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Bot,
  Compass,
  Dna,
  FlaskConical,
  Magnet,
  Rocket,
  RotateCcw,
  Sparkles,
  Telescope,
} from "lucide-react";
import {
  Button,
  FeaturedCard,
  ProgressBar,
  StatusBadge,
  SubjectPill,
} from "@/components/ui";
import { cn } from "@/lib/utils";

type ScientistId = "curie" | "einstein" | "johnson" | "darwin" | "tesla";

interface QuizOption {
  label: string;
  sublabel: string;
  scientist: ScientistId;
  icon: typeof Dna;
}

interface QuizQuestionItem {
  id: string;
  question: string;
  options: readonly QuizOption[];
}

interface ScientistProfile {
  id: ScientistId;
  name: string;
  title: string;
  subjectLabel: string;
  accentColor: string;
  imageSrc: string | null;
  imageAlt: string;
  icon: typeof Dna;
  description: string;
  superpower: string;
}

const SCIENTIST_PROFILES: Record<ScientistId, ScientistProfile> = {
  curie: {
    id: "curie",
    name: "Marie Curie",
    title: "The Element Explorer",
    subjectLabel: "Chemistry",
    accentColor: "#C084FC",
    imageSrc: "/images/subjects/chemistry.webp",
    imageAlt:
      "Glossy 3D glass Erlenmeyer lab flasks with luminous purple bubbling liquid and orbiting cyan molecular bonds",
    icon: FlaskConical,
    description:
      "You love uncovering hidden patterns in matter, asking how everyday things are built from atoms, and fearlessly testing bold ideas.",
    superpower: "Spotting invisible reactions and solving molecular mysteries",
  },
  einstein: {
    id: "einstein",
    name: "Albert Einstein",
    title: "The Imagination Architect",
    subjectLabel: "Physics",
    accentColor: "#38D6F5",
    imageSrc: "/images/subjects/physics.webp",
    imageAlt:
      "Glossy 3D brushed-gold and electric-cyan horseshoe magnet with a luminous glass prism and glowing orbital rings",
    icon: Magnet,
    description:
      "You wonder how light, gravity, and motion really work — and you love picturing wild 'what if?' thought experiments in your mind.",
    superpower: "Turning big curiosity into crystal-clear discoveries",
  },
  johnson: {
    id: "johnson",
    name: "Katherine Johnson",
    title: "The Orbital Pathfinder",
    subjectLabel: "Astronomy",
    accentColor: "#818CF8",
    imageSrc: "/images/subjects/astronomy.webp",
    imageAlt:
      "Sleek 3D cosmic indigo and gold space telescope floating beside a ringed planet and twinkling starlight",
    icon: Telescope,
    description:
      "You have eyes on the stars and a sharp mind for precision. Charting missions across planets and constellations is your favorite kind of puzzle.",
    superpower: "Navigating cosmic journeys with calm focus and brilliance",
  },
  darwin: {
    id: "darwin",
    name: "Charles Darwin",
    title: "The Living World Detective",
    subjectLabel: "Biology",
    accentColor: "#34D399",
    imageSrc: "/images/subjects/biology.webp",
    imageAlt:
      "Glossy 3D emerald and gold DNA double helix floating beside a stylized translucent microscope and glowing leaf",
    icon: Dna,
    description:
      "You notice every tiny clue in nature — from fascinating animals and ecosystems to the microscopic DNA instructions inside every living cell.",
    superpower: "Connecting how living creatures adapt and thrive together",
  },
  tesla: {
    id: "tesla",
    name: "Nikola Tesla",
    title: "The Future Inventor",
    subjectLabel: "Engineering & Robotics",
    accentColor: "#F5B935",
    imageSrc: null,
    imageAlt: "Engineering and Robotics emblem icon",
    icon: Bot,
    description:
      "You love designing clever machines, imagining futuristic energy systems, and figuring out how to engineer ideas that help the whole world.",
    superpower: "Inventing smart solutions before anyone else thinks of them",
  },
};

const QUIZ_QUESTIONS: readonly QuizQuestionItem[] = [
  {
    id: "q1",
    question:
      "You step onto a futuristic science spaceship. Where do you head first?",
    options: [
      {
        label: "The Star Observatory",
        sublabel: "Aim the telescope at distant ringed planets",
        scientist: "johnson",
        icon: Telescope,
      },
      {
        label: "The Glowing Bio-Dome",
        sublabel: "Inspect plants and tiny cells up close",
        scientist: "darwin",
        icon: Dna,
      },
      {
        label: "The Robotics Workshop",
        sublabel: "Build and program a helpful space rover",
        scientist: "tesla",
        icon: Bot,
      },
      {
        label: "The Molecular Lab",
        sublabel: "Watch glowing crystals and reactions form",
        scientist: "curie",
        icon: FlaskConical,
      },
    ],
  },
  {
    id: "q2",
    question: "Which giant science mystery would you love to solve?",
    options: [
      {
        label: "How gravity bends starlight across space",
        sublabel: "Explore the hidden rules of the universe",
        scientist: "einstein",
        icon: Magnet,
      },
      {
        label: "How deep-sea creatures glow in the dark",
        sublabel: "Decode nature's coolest survival tricks",
        scientist: "darwin",
        icon: Dna,
      },
      {
        label: "How to chart the fastest route to Mars",
        sublabel: "Map orbits, launch windows, and trajectories",
        scientist: "johnson",
        icon: Rocket,
      },
      {
        label: "How to invent super-strong eco materials",
        sublabel: "Design brand-new substances atom by atom",
        scientist: "curie",
        icon: FlaskConical,
      },
    ],
  },
  {
    id: "q3",
    question: "What is your favorite way to figure out how something works?",
    options: [
      {
        label: "Sketch a wild thought experiment",
        sublabel: "Imagine riding a beam of light",
        scientist: "einstein",
        icon: Sparkles,
      },
      {
        label: "Take apart gears, circuits, and gadgets",
        sublabel: "Rebuild it even better than before",
        scientist: "tesla",
        icon: Bot,
      },
      {
        label: "Keep a field notebook of clues",
        sublabel: "Compare patterns in plants and animals",
        scientist: "darwin",
        icon: Compass,
      },
      {
        label: "Test elements and track tiny changes",
        sublabel: "Look closely for glowing breakthroughs",
        scientist: "curie",
        icon: FlaskConical,
      },
    ],
  },
  {
    id: "q4",
    question: "Pick a dream superpower for your next science adventure:",
    options: [
      {
        label: "Zoom into the galaxy at light speed",
        sublabel: "Visit moons, nebulae, and comets",
        scientist: "johnson",
        icon: Telescope,
      },
      {
        label: "See magnetic fields and light waves",
        sublabel: "Spot invisible forces all around you",
        scientist: "einstein",
        icon: Magnet,
      },
      {
        label: "Power whole cities with clean energy",
        sublabel: "Engineer inventions that spark change",
        scientist: "tesla",
        icon: Bot,
      },
      {
        label: "Speak with every creature on Earth",
        sublabel: "Learn how ecosystems stay in balance",
        scientist: "darwin",
        icon: Dna,
      },
    ],
  },
  {
    id: "q5",
    question: "At the end of camp, what badge would make you proudest?",
    options: [
      {
        label: "Master of Molecules",
        sublabel: "Chemistry & Materials pioneer",
        scientist: "curie",
        icon: FlaskConical,
      },
      {
        label: "Force & Motion Explorer",
        sublabel: "Physics & Energy thinker",
        scientist: "einstein",
        icon: Magnet,
      },
      {
        label: "Starlight Navigator",
        sublabel: "Astronomy & Space mission specialist",
        scientist: "johnson",
        icon: Telescope,
      },
      {
        label: "Future Robotics Builder",
        sublabel: "Engineering & Invention creator",
        scientist: "tesla",
        icon: Bot,
      },
    ],
  },
];

function computeResult(answers: ScientistId[]): ScientistProfile {
  const counts: Record<ScientistId, number> = {
    curie: 0,
    einstein: 0,
    johnson: 0,
    darwin: 0,
    tesla: 0,
  };
  for (const id of answers) {
    counts[id] += 1;
  }

  let winner: ScientistId = "einstein";
  let best = -1;
  const order: ScientistId[] = [
    "curie",
    "einstein",
    "johnson",
    "darwin",
    "tesla",
  ];
  for (const id of order) {
    if (counts[id] > best) {
      best = counts[id];
      winner = id;
    }
  }
  return SCIENTIST_PROFILES[winner];
}

export interface ScientistQuizProps {
  /** Dynamic registration button destination. */
  ctaHref?: string;
  /** Dynamic registration button label. */
  ctaLabel?: string;
  /** Disable CTA button if registration is closed. */
  ctaDisabled?: boolean;
  className?: string;
}

/**
 * Interactive "Which Scientist Are You?" quiz (DESIGN.md §9.1):
 * 5 kid-friendly multiple-choice questions inside a frosted glass FeaturedCard.
 */
const emptySubscribe = () => () => {};

export function ScientistQuiz({
  ctaHref = "/register",
  ctaLabel = "Become one at Ingenium",
  ctaDisabled = false,
  className,
}: ScientistQuizProps) {
  const framerReduced = useReducedMotion();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const reducedMotion = isClient && Boolean(framerReduced);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<ScientistId[]>([]);

  const isComplete = answers.length === QUIZ_QUESTIONS.length;
  const currentQuestion = QUIZ_QUESTIONS[stepIndex];
  const progressValue = isComplete
    ? 100
    : Math.round((stepIndex / QUIZ_QUESTIONS.length) * 100);

  const handleSelect = (scientist: ScientistId) => {
    const nextAnswers = [...answers.slice(0, stepIndex), scientist];
    setAnswers(nextAnswers);
    if (stepIndex < QUIZ_QUESTIONS.length - 1) {
      setStepIndex(stepIndex + 1);
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) {
      setStepIndex(stepIndex - 1);
      setAnswers(answers.slice(0, stepIndex - 1));
    }
  };

  const handleReset = () => {
    setStepIndex(0);
    setAnswers([]);
  };

  const result = isComplete ? computeResult(answers) : null;
  const ResultIcon = result?.icon ?? Sparkles;

  return (
    <FeaturedCard
      className={cn("mx-auto w-full max-w-3xl p-6 sm:p-9", className)}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <StatusBadge variant="gold" dot>
            Interactive Mini-Quiz
          </StatusBadge>
          {!isComplete && (
            <span className="text-xs font-semibold tracking-[0.1em] text-cyan-400 uppercase tabular-nums">
              Question {stepIndex + 1} of {QUIZ_QUESTIONS.length}
            </span>
          )}
        </div>

        {!isComplete && stepIndex > 0 && (
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-ink-300 transition-colors hover:bg-white/5 hover:text-ink-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Back</span>
          </button>
        )}
      </div>

      <ProgressBar
        value={progressValue}
        max={100}
        tone="cyan"
        size="sm"
        className="mb-7"
      />

      <AnimatePresence mode="wait">
        {!isComplete && currentQuestion ? (
          <motion.div
            key={currentQuestion.id}
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: reducedMotion ? 0 : 0.25 }}
          >
            <h3 className="type-h3 text-ink-50">{currentQuestion.question}</h3>

            <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {currentQuestion.options.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => handleSelect(option.scientist)}
                    className="group flex min-h-[76px] w-full items-start gap-3.5 rounded-2xl border border-white/10 bg-space-800/75 p-4 text-left transition-all duration-150 hover:border-cyan-400/50 hover:bg-space-700/75 hover:shadow-glow-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-400 transition-colors group-hover:bg-gold-500/20 group-hover:text-gold-400"
                    >
                      <Icon className="size-5" strokeWidth={1.75} />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="font-heading text-base font-semibold text-ink-50">
                        {option.label}
                      </span>
                      <span className="text-sm leading-snug text-ink-300">
                        {option.sublabel}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : result ? (
          <motion.div
            key={`result-${result.id}`}
            initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reducedMotion ? 0 : 0.35 }}
            className="flex flex-col items-center gap-6 text-center md:flex-row md:items-center md:text-left"
          >
            <div className="relative flex size-40 shrink-0 items-center justify-center rounded-3xl border border-gold-500/35 bg-space-900/80 p-3 shadow-glow-gold sm:size-44">
              {result.imageSrc ? (
                <Image
                  src={result.imageSrc}
                  alt={result.imageAlt}
                  width={160}
                  height={160}
                  className="h-full w-full object-contain"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="inline-flex size-24 items-center justify-center rounded-2xl"
                  style={{
                    backgroundColor: `${result.accentColor}24`,
                    color: result.accentColor,
                  }}
                >
                  <ResultIcon className="size-12" strokeWidth={1.75} />
                </span>
              )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col items-center md:items-start">
              <p className="type-eyebrow">Your Scientist Match</p>
              <h3 className="type-h2 mt-1 text-ink-50">
                You&apos;re{" "}
                <span className="text-gold-gradient">{result.name}!</span>
              </h3>
              <p className="mt-1 font-heading text-base font-semibold text-cyan-400">
                {result.title}
              </p>

              <p className="type-body mt-3 text-ink-300">
                {result.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
                <SubjectPill
                  accentColor={result.accentColor}
                  icon={<ResultIcon className="size-3.5" aria-hidden="true" />}
                >
                  Matched Subject: {result.subjectLabel}
                </SubjectPill>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                {ctaDisabled ? (
                  <Button
                    variant="primary"
                    size="md"
                    disabled
                    leadingIcon={
                      <Rocket className="size-4" aria-hidden="true" />
                    }
                  >
                    {ctaLabel}
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="md"
                    leadingIcon={
                      <Rocket className="size-4" aria-hidden="true" />
                    }
                    asChild
                  >
                    <Link href={ctaHref}>{ctaLabel}</Link>
                  </Button>
                )}

                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={handleReset}
                  leadingIcon={
                    <RotateCcw className="size-4" aria-hidden="true" />
                  }
                >
                  Retake Quiz
                </Button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </FeaturedCard>
  );
}
