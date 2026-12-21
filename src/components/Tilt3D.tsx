import { useRef, useState, type ReactNode, type MouseEvent } from 'react';

interface Tilt3DProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
}

export function Tilt3D({ children, className = '', maxTilt = 9, glare = true }: Tilt3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<{
    transform: string;
    glareX: number;
    glareY: number;
    hovered: boolean;
  }>({
    transform: 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)',
    glareX: 50,
    glareY: 50,
    hovered: false,
  });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    // Disable tilt on touch devices / reduced motion
    if (
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return;
    }
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * maxTilt * 2;
    const rotX = (0.5 - py) * maxTilt * 2;
    setStyle({
      transform: `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.02,1.02,1.02)`,
      glareX: Math.round(px * 100),
      glareY: Math.round(py * 100),
      hovered: true,
    });
  };

  const handleLeave = () => {
    setStyle({
      transform: 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)',
      glareX: 50,
      glareY: 50,
      hovered: false,
    });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`relative transition-transform duration-200 ease-out will-change-transform ${className}`}
      style={{ transform: style.transform }}
    >
      {children}
      {glare && style.hovered && (
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-40 transition-opacity duration-200"
          style={{
            background: `radial-gradient(circle at ${style.glareX}% ${style.glareY}%, rgba(255,255,255,0.55) 0%, transparent 60%)`,
          }}
        />
      )}
    </div>
  );
}
