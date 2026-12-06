"use client";

import { ImageField } from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import clsx from "clsx";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";

type AvatarProps = {
  image: ImageField;
  className?: string;
};

export default function Avatar({ image, className }: AvatarProps) {
  const component = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = component.current;
    if (!root) return;

    // GSAP is in charge from here on (see `.js-reveal` in globals.css).
    root
      .querySelectorAll(".js-reveal")
      .forEach((el) => el.classList.remove("js-reveal"));

    // Honour prefers-reduced-motion: only animate when motion is acceptable.
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        ".avatar",
        { opacity: 0, scale: 1.4 },
        { scale: 1, opacity: 1, duration: 1.3, ease: "power3.inOut" },
      );

      let frame = 0;
      let clientX = 0;

      // Runs at most once per animation frame, however fast the mouse moves.
      const update = () => {
        frame = 0;
        const rect = root.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const percentX = (clientX - centerX) / rect.width / 2;
        const distFromCenter = 1 - Math.abs(percentX);

        gsap
          .timeline({
            defaults: { duration: 0.5, overwrite: "auto", ease: "power3.out" },
          })
          .to(
            ".avatar",
            {
              rotation: gsap.utils.clamp(-2, 2, 5 * percentX),
              duration: 0.5,
            },
            0,
          )
          .to(
            ".highlight",
            {
              opacity: distFromCenter - 0.7,
              x: -10 + 20 * percentX,
              duration: 0.5,
            },
            0,
          );
      };

      const onMouseMove = (e: MouseEvent) => {
        clientX = e.clientX;
        if (!frame) frame = requestAnimationFrame(update);
      };

      window.addEventListener("mousemove", onMouseMove);

      // Runs when the effect is cleaned up or reduced motion is switched on.
      return () => {
        window.removeEventListener("mousemove", onMouseMove);
        if (frame) cancelAnimationFrame(frame);
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={component} className={clsx("relative h-full w-full", className)}>
      <div className="avatar js-reveal aspect-square overflow-hidden rounded-3xl border-2 border-slate-700">
        <PrismicNextImage
          field={image}
          className="avatar-image h-full w-full object-fill"
          imgixParams={{ q: 90 }}
        />
        <div className="highlight absolute inset-0 hidden w-full scale-110 bg-gradient-to-tr from-transparent via-white to-transparent opacity-0 md:block"></div>
      </div>
    </div>
  );
}
