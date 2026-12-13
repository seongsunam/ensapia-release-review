import "./HireFace.css";

/** Demo hires that have an illustrated face. All are original drawings of fictional people. */
const HIRE_FACES: Record<string, string> = {
  "hire-jimin": "/onboarding/media/avatars/hire-jimin.svg",
  "hire-seoyeon": "/onboarding/media/avatars/hire-seoyeon.svg",
  "hire-junho": "/onboarding/media/avatars/hire-junho.svg",
  "hire-haeun": "/onboarding/media/avatars/hire-haeun.svg",
  "hire-minsu": "/onboarding/media/avatars/hire-minsu.svg",
};

export function hireFaceSrc(hireId: string): string | undefined {
  return HIRE_FACES[hireId];
}

/** Face image for a hire, or the first letter of the name when there is none. */
export function HireFace({ hireId, name }: { hireId: string; name: string }) {
  const src = HIRE_FACES[hireId];
  return src ? <img className="hire-face" src={src} alt="" /> : <>{name.slice(0, 1)}</>;
}

/** Small round face shown next to a hire's name in lists. Renders nothing when there is no face. */
export function HireFaceChip({ hireId, size = 26 }: { hireId?: string | undefined; size?: number }) {
  const src = hireId ? HIRE_FACES[hireId] : undefined;
  return src ? <img className="hire-face-chip" src={src} alt="" width={size} height={size} style={{ width: size, height: size }} /> : null;
}
