"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactElement,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { Sparkles, X } from "lucide-react";

interface MotionPreference {
  enabled: boolean;
  toggle: () => void;
}

type StoredMotion = "on" | "off" | "auto-off";

const MotionContext = createContext<MotionPreference>({ enabled: true, toggle: () => undefined });
const STORAGE_KEY = "nm-motion";
const CHANGE_EVENT = "motion-preference-change";

function subscribe(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

function readPreference(): StoredMotion {
  if (document.documentElement.dataset.motion !== "off") return "on";
  try {
    return localStorage.getItem(STORAGE_KEY) ? "off" : "auto-off";
  } catch {
    return "off";
  }
}

const readServerPreference = (): StoredMotion => "on";

function savePreference(enabled: boolean): void {
  const value = enabled ? "on" : "off";
  document.documentElement.dataset.motion = value;
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Storage can be blocked; the choice still applies to this page view.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useMotionPreference(): MotionPreference {
  return useContext(MotionContext);
}

export function Providers({ children }: { children: ReactNode }): ReactElement {
  const preference = useSyncExternalStore(subscribe, readPreference, readServerPreference);
  const enabled = preference === "on";
  const toggle = useCallback((): void => savePreference(!enabled), [enabled]);
  const value = useMemo(() => ({ enabled, toggle }), [enabled, toggle]);

  return (
    <MotionContext value={value}>
      <MotionConfig reducedMotion={enabled ? "never" : "always"} skipAnimations={!enabled}>
        {children}
        <AnimatePresence>
          {preference === "auto-off" ? (
            <motion.aside
              aria-label="Animation settings"
              exit={{ opacity: 0 }}
              className="fixed right-4 bottom-4 left-4 z-30 flex items-center gap-3 rounded-2xl bg-night p-3 pl-4 text-sm text-paper shadow-xl sm:left-auto"
            >
              <span className="flex-1">Animations are off on this device.</span>
              <button type="button" onClick={toggle} className="inline-flex items-center gap-1.5 rounded-full bg-ember px-3.5 py-2 font-medium whitespace-nowrap">
                <Sparkles size={14} aria-hidden /> Turn on
              </button>
              <button type="button" aria-label="Keep animations off" onClick={() => savePreference(false)} className="grid size-8 place-items-center rounded-full hover:bg-paper/10">
                <X size={16} aria-hidden />
              </button>
            </motion.aside>
          ) : null}
        </AnimatePresence>
      </MotionConfig>
    </MotionContext>
  );
}

export function MotionToggle(): ReactElement {
  const { enabled, toggle } = useMotionPreference();
  return (
    <button type="button" role="switch" aria-checked={enabled} onClick={toggle} className="inline-flex min-h-11 items-center gap-2 uppercase hover:text-paper">
      Motion
      <span className={`relative h-4 w-7 rounded-full transition-colors ${enabled ? "bg-ember" : "bg-paper/25"}`}>
        <span className={`absolute top-0.5 left-0.5 size-3 rounded-full bg-paper transition-transform ${enabled ? "translate-x-3" : ""}`} />
      </span>
    </button>
  );
}
