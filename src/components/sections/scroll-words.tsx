"use client";

import { useRef, type ReactElement } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";

interface WordProps {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
}

function Word({ word, progress, range }: WordProps): ReactElement {
  // Never drop below 0.5: the display type stays above the 3:1 large-text contrast floor.
  const opacity = useTransform(progress, range, [0.5, 1]);
  return (
    <motion.span aria-hidden style={{ opacity }} className="scroll-word">
      {word}{" "}
    </motion.span>
  );
}

/** Lights up a sentence word by word as it scrolls through the viewport. */
export function ScrollWords({ text, className }: { text: string; className?: string }): ReactElement {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 50%"] });
  const words = text.split(" ");

  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      {words.map((word, index) => (
        <Word key={index} word={word} progress={scrollYProgress} range={[index / words.length, (index + 1) / words.length]} />
      ))}
    </p>
  );
}
