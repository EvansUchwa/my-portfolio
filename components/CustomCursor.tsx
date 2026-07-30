"use client";

import { useEffect } from "react";

export default function CustomCursor() {
  useEffect(() => {
    const customCursor = document.querySelector(
      ".customCursor"
    ) as HTMLDivElement | null;
    if (!customCursor) return;

    let isCursorInited = false;
    let rafId = 0;
    let latestX = 0;
    let latestY = 0;

    function initCursor() {
      customCursor!.classList.add("customCursorInit");
      isCursorInited = true;
    }

    function destroyCursor() {
      customCursor!.classList.remove("customCursorInit");
      isCursorInited = false;
    }

    const onLinkEnter = (e: Event) => {
      const link = e.currentTarget as HTMLElement;
      const haveFont = link.firstElementChild as HTMLElement | null;

      if (haveFont && haveFont.tagName.toLowerCase() === "font") {
        haveFont.style.letterSpacing = "6px";
      } else {
        link.style.letterSpacing = "6px";
      }
      customCursor!.classList.add("customCursorHoveredLink");
    };

    const onLinkLeave = (e: Event) => {
      const link = e.currentTarget as HTMLElement;
      const haveFont = link.firstElementChild as HTMLElement | null;

      if (haveFont && haveFont.tagName.toLowerCase() === "font") {
        haveFont.style.letterSpacing = "initial";
      } else {
        link.style.letterSpacing = "initial";
      }
      customCursor!.classList.remove("customCursorHoveredLink");
    };

    const links = Array.from(
      document.querySelectorAll<HTMLElement>("a, .navBtn, button")
    );

    links.forEach((element) => {
      element.addEventListener("mouseover", onLinkEnter);
      element.addEventListener("mouseout", onLinkLeave);
    });

    const onMouseMove = (e: MouseEvent) => {
      latestX = e.clientX;
      latestY = e.clientY;

      if (!isCursorInited) initCursor();

      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        customCursor!.style.translate = `${latestX}px ${latestY}px`;
        rafId = 0;
      });
    };

    document.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseout", destroyCursor);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      links.forEach((element) => {
        element.removeEventListener("mouseover", onLinkEnter);
        element.removeEventListener("mouseout", onLinkLeave);
      });
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseout", destroyCursor);
    };
  }, []);

  return null;
}
