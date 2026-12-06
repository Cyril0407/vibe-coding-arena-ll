"use client";

import { useEffect, useRef, type RefObject } from "react";

const inFrame = () => window.self !== window.top;

/**
 * À chaque changement d'écran, remonte en haut et place le focus sur le titre.
 * Dans le téléphone de la présentation, l'écran d'ouverture ne prend pas le focus de la page.
 */
export function useScreenFocus(screen: string, surface: RefObject<HTMLElement | null>) {
  const firstScreen = useRef(screen);
  const leftFirstScreen = useRef(false);

  useEffect(() => {
    if (screen !== firstScreen.current) leftFirstScreen.current = true;
    if (!leftFirstScreen.current && inFrame()) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    surface.current?.scrollTo({ top: 0 });
    const heading = surface.current?.querySelector<HTMLElement>("h1");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }, [screen, surface]);
}

/** Dans le téléphone de la présentation, les flèches gauche et droite continuent de changer d'écran. */
export function useArrowForwarding() {
  useEffect(() => {
    if (!inFrame()) return;
    function forwardArrow(event: KeyboardEvent) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.target instanceof Element && event.target.closest("input, select, textarea, [contenteditable=true]")) return;
      window.parent.postMessage({ type: "flamel-arrow", key: event.key }, window.location.origin);
    }
    window.addEventListener("keydown", forwardArrow);
    return () => window.removeEventListener("keydown", forwardArrow);
  }, []);
}
