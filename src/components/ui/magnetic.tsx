"use client";

import { useCallback, type PointerEvent, type ReactElement, type ReactNode } from "react";
import { motion, useSpring } from "motion/react";
import { useMotionPreference } from "../providers";

interface MagneticProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

const SPRING = { stiffness: 220, damping: 16, mass: 0.4 };

/** Pulls its child gently toward a mouse pointer. */
export function Magnetic({ children, className, strength = 0.3 }: MagneticProps): ReactElement {
  const reduced = !useMotionPreference().enabled;
  const x = useSpring(0, SPRING);
  const y = useSpring(0, SPRING);

  const onMove = useCallback(
    (event: PointerEvent<HTMLDivElement>): void => {
      if (reduced || event.pointerType !== "mouse") return;
      const box = event.currentTarget.getBoundingClientRect();
      x.set((event.clientX - box.left - box.width / 2) * strength);
      y.set((event.clientY - box.top - box.height / 2) * strength);
    },
    [reduced, strength, x, y],
  );

  const onLeave = useCallback((): void => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  return (
    <motion.div
      className={`inline-block ${className ?? ""}`}
      style={{ x, y }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {children}
    </motion.div>
  );
}
