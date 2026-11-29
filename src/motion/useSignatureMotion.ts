import { useEffect, useRef } from "react";
import { createScope, createTimeline, stagger } from "animejs";

export type MotionMoment = "gate" | "artifact" | "fingerprint";

/**
 * Three deliberate moments only. Each timeline is scoped to its root and
 * reverted on unmount or signature change; reduced motion skips it entirely.
 */
export function useSignatureMotion<T extends HTMLElement>(
  signature: string,
  moment: MotionMoment,
) {
  const root = useRef<T>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;

    const selector = moment === "artifact" ? "[data-reveal]" : "[data-animate]";
    const targets = Array.from(element.querySelectorAll<HTMLElement>(selector));
    if (targets.length === 0) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      targets.forEach((target) => {
        target.style.opacity = "1";
        target.style.transform = "none";
      });
      return;
    }

    const scope = createScope({ root }).add(() => {
      if (moment === "gate") {
        createTimeline({ defaults: { ease: "outExpo", duration: 620 } })
          .add(targets, { opacity: [0, 1], translateY: [8, 0], delay: stagger(70) }, 0);
      } else if (moment === "artifact") {
        createTimeline({ defaults: { ease: "outExpo", duration: 480 } })
          .add(targets, { opacity: [0, 1], translateY: [10, 0], delay: stagger(70) }, 0);
      } else {
        createTimeline({ defaults: { ease: "outExpo", duration: 240 } })
          .add(targets, { opacity: [0.25, 1], translateX: [10, 0] }, 0);
      }
    });

    return () => scope.revert();
  }, [signature, moment]);

  return root;
}
