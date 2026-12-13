export function StudioBrand({ className = "" }: { className?: string }) {
  return <span className={`gc-brand ${className}`.trim()}><img src="/onboarding/brand/ensapia-logo.png" alt="ENSAPIA" /></span>;
}
