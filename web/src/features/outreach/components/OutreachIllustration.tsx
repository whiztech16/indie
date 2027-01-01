import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Send } from "lucide-react";
import { useEffect, useState } from "react";
import { LOGO_SRC } from "../../../lib/site";

const ORBIT_DURATION_MS = 11_000;

export function GmailLogo({
  size = 28,
  className = "",
}: Readonly<{ size?: number; className?: string }>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path fill="#4285F4" d="M6 16v21c0 1.66 1.34 3 3 3h5V22.5L6 16z" />
      <path fill="#34A853" d="M42 16v21c0 1.66-1.34 3-3 3h-5V22.5L42 16z" />
      <path
        fill="#FBBC04"
        d="M34 11.2V22.5L42 16v-3.5c0-3.71-4.24-5.82-7.2-3.6L34 11.2z"
      />
      <path
        fill="#EA4335"
        d="M14 22.5V11.2L24 18.7l10-7.5v11.3L24 30l-10-7.5z"
      />
      <path
        fill="#C5221F"
        d="M6 12.5V16l8 6.5V11.2l-.8-.6C10.24 8.38 6 10.49 6 12.5z"
      />
    </svg>
  );
}

/**
 * Delicate, hand-drawn architectural wireframe globe.
 * Intentionally slightly tilted and organically layered for depth.
 */
function SketchGlobe() {
  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none h-[176px] w-[176px] sm:h-[208px] sm:w-[208px]"
    >
      <defs>
        <clipPath id="indie-sketch-globe-clip">
          <circle cx="110" cy="110" r="98" />
        </clipPath>
      </defs>

      <g clipPath="url(#indie-sketch-globe-clip)" strokeLinecap="round">
        {/* Slight back-hemisphere sketch lines (softer, fainter) */}
        <g stroke="#DCE3EC" strokeWidth="0.9" opacity="0.65">
          <path d="M10 104 C48 118, 170 116, 210 101" />
          <path d="M14 76 C56 90, 162 88, 204 71" />
          <path d="M18 142 C60 156, 160 154, 202 138" />
          <path d="M106 11 C74 52, 76 164, 114 209" />
          <path d="M114 11 C146 54, 144 166, 108 209" />
          <path d="M102 12 C42 46, 38 168, 112 208" />
          <path d="M118 12 C176 48, 180 170, 108 208" />
        </g>

        {/* Subtle tilted latitude arcs */}
        <g stroke="#CFD8E5" strokeWidth="1.05" opacity="0.82">
          <path d="M12 108 C50 124, 168 122, 208 104" />
          <path d="M16 74 C58 92, 160 90, 204 72" />
          <path d="M36 44 C72 58, 148 56, 184 42" />
          <path d="M16 144 C56 160, 162 158, 204 140" />
          <path d="M38 176 C76 190, 146 188, 182 174" />
        </g>

        {/* Overlapping delicate longitude arcs */}
        <g stroke="#CFD8E5" strokeWidth="1" opacity="0.85">
          <path d="M109 11 C103 60, 104 158, 112 209" />
          <path d="M109 11 C70 46, 66 162, 112 209" />
          <path d="M109 11 C148 48, 152 164, 112 209" />
          <path d="M109 11 C38 42, 34 168, 112 209" />
          <path d="M109 11 C180 44, 184 170, 112 209" />
        </g>

        {/* Faint cross-hatched architectural pass */}
        <g stroke="#D5DDE8" strokeWidth="0.75" opacity="0.55">
          <path d="M11 94 C60 80, 162 84, 209 98" />
          <path d="M22 128 C72 114, 152 116, 198 132" />
          <path d="M98 12 C124 68, 128 148, 104 208" />
          <path d="M122 13 C92 64, 88 150, 118 207" />
        </g>
      </g>

      {/* Delicate double-pass outer sphere contour */}
      <circle cx="110" cy="110" r="98" stroke="#CBD5E1" strokeWidth="1.2" opacity="0.9" />
      <circle cx="110.6" cy="109.5" r="97.4" stroke="#DCE3EC" strokeWidth="0.8" opacity="0.6" />
    </svg>
  );
}

function useCompactOrbit(): boolean {
  const [compact, setCompact] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 640,
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setCompact(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return compact;
}

function OrbitingIcon({
  angle,
  phase,
  radiusX,
  radiusY,
  children,
}: Readonly<{
  angle: MotionValue<number>;
  phase: number;
  radiusX: number;
  radiusY: number;
  children: React.ReactNode;
}>) {
  const x = useTransform(angle, (a) => -Math.cos(a + phase) * radiusX);
  const y = useTransform(angle, (a) => Math.sin(a + phase) * radiusY);
  const scale = useTransform(angle, (a) => {
    const depth = Math.sin(a + phase);
    return 0.89 + depth * 0.11;
  });
  const opacity = useTransform(angle, (a) => {
    const depth = Math.sin(a + phase);
    return 0.77 + depth * 0.23;
  });
  const zIndex = useTransform(angle, (a) => (Math.sin(a + phase) >= 0 ? 30 : 5));

  return (
    <motion.div
      style={{ x, y, scale, opacity, zIndex }}
      className="absolute left-1/2 top-1/2 -ml-7 -mt-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_6px_18px_rgba(17,17,17,0.06)] will-change-transform sm:-ml-8 sm:-mt-8 sm:h-16 sm:w-16"
    >
      {children}
    </motion.div>
  );
}

export function OutreachIllustration() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const compact = useCompactOrbit();
  const angle = useMotionValue(0);

  const radiusX = compact ? 97 : 113;
  const radiusY = compact ? 18 : 22;

  useAnimationFrame((_time, delta) => {
    if (prefersReducedMotion) return;
    const step = (delta / ORBIT_DURATION_MS) * Math.PI * 2;
    angle.set((angle.get() + step) % (Math.PI * 2));
  });

  return (
    <div
      className="relative mx-auto flex h-[184px] w-[250px] items-center justify-center sm:h-[212px] sm:w-[290px]"
      aria-hidden="true"
    >
      {/* Globe sits between rear orbiting icons (z-5) and foreground icons (z-30) */}
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
        <SketchGlobe />
      </div>

      {/* Stationary center Indie container */}
      <div className="relative z-20 flex h-[70px] w-[70px] items-center justify-center rounded-2xl border border-[#E5E7EB] bg-[#F2FBCF] shadow-[0_8px_22px_rgba(17,17,17,0.07)] sm:h-20 sm:w-20">
        <span className="relative block h-10 w-10 overflow-hidden sm:h-[46px] sm:w-[46px]">
          <img
            src={LOGO_SRC}
            alt=""
            draggable={false}
            className="absolute left-[-4.5%] top-0 h-full w-auto max-w-none select-none"
          />
        </span>
      </div>

      {/* Orbiting Gmail icon: left -> right across the front */}
      <OrbitingIcon angle={angle} phase={0} radiusX={radiusX} radiusY={radiusY}>
        <GmailLogo size={28} className="sm:h-8 sm:w-8" />
      </OrbitingIcon>

      {/* Orbiting Outreach Send icon: 180deg opposite, right -> left behind the globe */}
      <OrbitingIcon angle={angle} phase={Math.PI} radiusX={radiusX} radiusY={radiusY}>
        <Send
          size={24}
          strokeWidth={1.75}
          className="text-[#111111] sm:h-[26px] sm:w-[26px]"
        />
      </OrbitingIcon>
    </div>
  );
}
