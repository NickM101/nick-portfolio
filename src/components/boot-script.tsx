"use client";

import { useRef, type ReactElement } from "react";
import { useServerInsertedHTML } from "next/navigation";

// Runs before paint: resolves the motion preference and plays the intro once per session.
const bootScript = `(function(){var d=document.documentElement.dataset,s=null;try{s=localStorage.getItem("nm-motion");if(sessionStorage.getItem("intro-seen")){d.intro="skip"}else{sessionStorage.setItem("intro-seen","1")}}catch(e){}d.motion=s||(matchMedia("(prefers-reduced-motion: reduce)").matches?"off":"on")})()`;

export function BootScript(): ReactElement | null {
  const inserted = useRef(false);

  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;
    return <script dangerouslySetInnerHTML={{ __html: bootScript }} />;
  });

  return null;
}
