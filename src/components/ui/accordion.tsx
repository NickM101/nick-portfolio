"use client";

import type { ReactElement, ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";

interface AccordionPanelProps {
  id: string;
  open: boolean;
  children: ReactNode;
}

export function AccordionPanel({ id, open, children }: AccordionPanelProps): ReactElement {
  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          id={id}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden"
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
