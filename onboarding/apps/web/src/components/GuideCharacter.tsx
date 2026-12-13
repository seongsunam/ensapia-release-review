export type GuideMood = "idle" | "guiding" | "moving" | "celebrating";

interface GuideCharacterProps {
  mood?: GuideMood;
  size?: number;
  className?: string;
}

/** Shared guide robot image (same drawing as the HR AdminGuide avatar). Original artwork for this demo. */
export function StudioGuideRobot({ className = "" }: { className?: string }) {
  return (
    <img
      className={`studio-guide-robot ${className}`.trim()}
      src="/onboarding/media/guide-robot.svg"
      alt=""
      aria-hidden="true"
    />
  );
}

export function GuideCharacter({
  mood = "idle",
  size = 44,
  className = "",
}: GuideCharacterProps) {
  return (
    <span
      className={`guide-avatar-badge guide-char-${mood} ${className}`.trim()}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <StudioGuideRobot />
      <span className={`guide-status-dot guide-dot-${mood}`} />
    </span>
  );
}
