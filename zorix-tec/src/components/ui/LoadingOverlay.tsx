import { useProgress } from '@react-three/drei';

export function LoadingOverlay() {
  const { active, progress } = useProgress();
  if (!active) return null;
  return (
    <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-5 bg-ink">
      <p className="font-display text-3xl">Preparing the apartment</p>
      <div className="h-px w-56 bg-line"><div className="h-px bg-lamp transition-[width]" style={{ width: `${Math.max(6, progress)}%` }} /></div>
      <p className="text-xs text-stone">{Math.round(progress)}%</p>
    </div>
  );
}
