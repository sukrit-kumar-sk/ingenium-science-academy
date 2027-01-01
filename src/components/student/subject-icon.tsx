import {
  Atom,
  Bot,
  Dna,
  FlaskConical,
  HeartPulse,
  Leaf,
  Magnet,
  Mountain,
  Rocket,
  Telescope,
} from "lucide-react";

export interface StudentSubjectIconProps {
  name: string;
  className?: string;
  strokeWidth?: number;
}

export function StudentSubjectIcon({
  name,
  className,
  strokeWidth = 1.75,
}: StudentSubjectIconProps) {
  switch (name) {
    case "Dna":
      return (
        <Dna
          className={className}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      );
    case "FlaskConical":
      return (
        <FlaskConical
          className={className}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      );
    case "Magnet":
      return (
        <Magnet
          className={className}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      );
    case "Mountain":
      return (
        <Mountain
          className={className}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      );
    case "Telescope":
      return (
        <Telescope
          className={className}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      );
    case "HeartPulse":
      return (
        <HeartPulse
          className={className}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      );
    case "Bot":
      return (
        <Bot
          className={className}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      );
    case "Leaf":
      return (
        <Leaf
          className={className}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      );
    case "Rocket":
      return (
        <Rocket
          className={className}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      );
    default:
      return (
        <Atom
          className={className}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      );
  }
}
