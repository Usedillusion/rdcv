
"use client";

import React, { useRef, useState, useEffect, useMemo } from "react";
import { asImageSrc, isFilled } from "@prismicio/client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MdArrowOutward } from "react-icons/md";
import { Content } from "@prismicio/client";

gsap.registerPlugin(ScrollTrigger);

type ContentListProps = {
  items: Content.BlogPostDocument[] | Content.ProjectDocument[];
  contentType: Content.ContentIndexSlice["primary"]["content_type"];
  fallbackItemImage: Content.ContentIndexSlice["primary"]["fallback_item_image"];
  viewMoreText: Content.ContentIndexSlice["primary"]["view_more_text"];
};

export default function ContentList({
  items,
  contentType,
  fallbackItemImage,
  viewMoreText = "Read More",
}: ContentListProps) {
  // (optional) add concrete element types for these refs:
  const component = useRef<HTMLUListElement | null>(null);
  const itemsRef = useRef<(HTMLLIElement | null)[]>([]);
  const revealRef = useRef<HTMLDivElement | null>(null);

  const [currentItem, setCurrentItem] = useState<null | number>(null);
  // The mousemove handler is attached once and reads these refs, so it never
  // has to be re-subscribed when the hovered item changes.
  const currentItemRef = useRef<null | number>(null);
  const hoveringRef = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  const urlPrefix = contentType == "Blog" ? "/blog" : "/projects";

  useEffect(() => {
    const root = component.current;
    if (!root) return;

    // GSAP is in charge from here on (see `.js-reveal` in globals.css).
    root
      .querySelectorAll(".js-reveal")
      .forEach((el) => el.classList.remove("js-reveal"));

    // Honour prefers-reduced-motion: only animate when motion is acceptable.
    // Otherwise the items are simply shown.
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Animate list-items in as they scroll into view
      itemsRef.current.forEach((item) => {
        if (!item) return;
        gsap.fromTo(
          item,
          {
            opacity: 0,
            y: 20,
          },
          {
            opacity: 1,
            y: 0,
            duration: 1.3,
            ease: "elastic.out(1,0.3)",
            scrollTrigger: {
              trigger: item,
              start: "top bottom-=100px",
              end: "bottom center",
              toggleActions: "play none none none",
            },
          },
        );
      });
    });

    // Reverts the tweens and kills their ScrollTriggers.
    return () => mm.revert();
  }, []);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ctx = gsap.context(() => {}, component);
    let frame = 0;
    let latest: { x: number; y: number } | null = null;

    // Runs at most once per animation frame, however fast the mouse moves.
    const update = () => {
      frame = 0;
      if (!latest) return;
      const mousePos = latest;
      latest = null;

      // Calculate speed and direction
      const speed = Math.sqrt(Math.pow(mousePos.x - lastMousePos.current.x, 2));

      // Animate the image holder
      if (currentItemRef.current !== null) {
        const maxY = window.scrollY + window.innerHeight - 350;
        const maxX = window.innerWidth - 250;
        const calm = reduceMotion.matches;

        ctx.add(() => {
          gsap.to(revealRef.current, {
            x: gsap.utils.clamp(0, maxX, mousePos.x - 110),
            y: gsap.utils.clamp(0, maxY, mousePos.y - 160),
            // Rotate based on speed and direction (not for reduced motion)
            rotation: calm
              ? 0
              : speed * (mousePos.x > lastMousePos.current.x ? 1 : -1),
            ease: "back.out(2)",
            duration: calm ? 0 : 1.3,
          });
          gsap.to(revealRef.current, {
            opacity: hoveringRef.current ? 1 : 0,
            visibility: "visible",
            ease: "power3.out",
            duration: calm ? 0 : 0.4,
          });
        });
      }
      lastMousePos.current = mousePos;
    };

    const handleMouseMove = (e: MouseEvent) => {
      latest = { x: e.clientX, y: e.clientY + window.scrollY };
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (frame) cancelAnimationFrame(frame);
      ctx.revert();
    };
  }, []);

  const onMouseEnter = (index: number) => {
    currentItemRef.current = index;
    hoveringRef.current = true;
    setCurrentItem(index);
  };

  const onMouseLeave = () => {
    currentItemRef.current = null;
    hoveringRef.current = false;
    setCurrentItem(null);
  };

  const contentImages = useMemo(
    () =>
      items.map((item) => {
        const image = isFilled.image(item.data.hover_image)
          ? item.data.hover_image
          : fallbackItemImage;
        return asImageSrc(image, {
          fit: "crop",
          w: 220,
          h: 320,
          exp: -10,
        });
      }),
    [items, fallbackItemImage],
  );

  // Preload images
  useEffect(() => {
    contentImages.forEach((url) => {
      if (!url) return;
      const img = new Image();
      img.src = url;
    });
  }, [contentImages]);

  return (
    <>
      <ul
        ref={component}
        className="grid border-b border-b-slate-100"
        onMouseLeave={onMouseLeave}
      >
        {items.map((post, index) => (
          <li
            key={index}
            ref={(el) => {
              itemsRef.current[index] = el;
            }}
            onMouseEnter={() => onMouseEnter(index)}
            className="list-item js-reveal"
          >
            <a
              href={`${urlPrefix}/${post.uid}`}
              className="flex flex-col justify-between border-t border-t-slate-100 py-10  text-slate-200 md:flex-row "
              aria-label={post.data.title || ""}
            >
              <div className="flex flex-col">
                <span className="text-3xl font-bold">{post.data.title}</span>
                <div className="flex gap-3 text-yellow-400">
                  {post.tags.map((tag, index) => (
                    <span key={index} className="text-lg font-bold">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <span className="ml-auto flex items-center gap-2 text-xl font-medium md:ml-0">
                {viewMoreText} <MdArrowOutward />
              </span>
            </a>
          </li>
        ))}
      </ul>
      {/* Hover element */}
      <div
        className="hover-reveal pointer-events-none absolute left-0 top-0 -z-10 h-[320px] w-[220px] rounded-lg bg-cover bg-center opacity-0 transition-[background] duration-300"
        style={{
          backgroundImage:
            currentItem !== null ? `url(${contentImages[currentItem] ?? ""})` : "",
        }}
        ref={revealRef}
      />
    </>
  );
}
