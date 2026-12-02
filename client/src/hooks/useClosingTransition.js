"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Coordinates smooth CSS exit animations (`[data-closing]`) before unmounting an element.
 */
export function useClosingTransition(open, durationFallbackMs = 220) {
  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);
  const nodeRef = useRef(null);

  useEffect(() => {
    if (open) {
      setRendered(true);
      setClosing(false);
      return;
    }
    if (!rendered) return;

    setClosing(true);
    let cancelled = false;

    const finish = async () => {
      const el = nodeRef.current;
      if (el?.getAnimations) {
        const anims = el.getAnimations({ subtree: true });
        if (anims.length > 0) {
          await Promise.race([
            Promise.allSettled(anims.map((a) => a.finished)),
            new Promise((r) => setTimeout(r, durationFallbackMs)),
          ]);
        }
      } else {
        await new Promise((r) => setTimeout(r, durationFallbackMs));
      }
      if (!cancelled) {
        setClosing(false);
        setRendered(false);
      }
    };

    finish();
    return () => {
      cancelled = true;
    };
  }, [open, rendered, durationFallbackMs]);

  const setRef = useCallback((el) => {
    nodeRef.current = el;
  }, []);

  return { rendered, closing, ref: setRef };
}
