"use client";

import { useSyncExternalStore, type ReactElement } from "react";

interface ClockProps {
  timeZone: string;
  seconds?: boolean;
}

function subscribe(onTick: () => void): () => void {
  const id = window.setInterval(onTick, 1000);
  return () => window.clearInterval(id);
}

const getNow = (): number => Math.floor(Date.now() / 1000);
const getServerNow = (): number | null => null;

export function Clock({ timeZone, seconds = false }: ClockProps): ReactElement {
  const now = useSyncExternalStore<number | null>(subscribe, getNow, getServerNow);

  if (now === null) {
    return <span className="tabular-nums">{seconds ? "--:--:--" : "--:--"}</span>;
  }

  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: seconds ? "2-digit" : undefined,
    hour12: false,
  }).format(now * 1000);

  return <span className="tabular-nums">{time}</span>;
}
