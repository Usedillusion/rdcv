"use client";

import type { JSX } from "react";
import { useEffect, useRef } from "react";

import { Content, KeyTextField } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";
import { gsap } from "gsap";
import Bounded from "@/components/Bounded";
import dynamic from "next/dynamic";

const Shapes = dynamic(() => import("./Shapes"), { ssr: false });


/**
 * Props for `Hero`.
 */
export type HeroProps = SliceComponentProps<Content.HeroSlice>;

/**
 * Component for "Hero" Slices.
 */
const Hero = ({ slice }: HeroProps): JSX.Element => {
  const component = useRef(null);

  useEffect(() => {
    const root = component.current as HTMLElement | null;
    if (!root) return;

    // GSAP is in charge from here on (see `.js-reveal` in globals.css).
    root
      .querySelectorAll(".js-reveal")
      .forEach((el) => el.classList.remove("js-reveal"));

    // Honour prefers-reduced-motion: only animate when motion is acceptable.
    // Otherwise the text is simply shown.
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline();

      tl.fromTo(
        ".name-animation",
        { x: -100, opacity: 0, rotate: -60 },
        {
          x: 0,
          opacity: 1,
          rotate: 0,
          ease: "circ.out",
          duration: 0.2,
          transformOrigin: "left top",
          stagger: {
            each: 0.1,
            from: "random",
          },
        },
      );

      tl.fromTo(
        ".job-title",
        { y: 20, opacity: 0, scale: 1.2 },
        {
          opacity: 1,
          y: 0,
          duration: 0.3,
          scale: 1,
          ease: "elastic.out(2,0.3)",
        },
      );
    });

    return () => mm.revert();
  }, []);

const renderLetters = (name:KeyTextField, key:string) =>{
  if (!name) return;
  return name.split("").map((letter, index) =>(
    <span key={index} className={`name-animation name-animation-${key} inline-block js-reveal`}>
      {letter}
    </span>
  ))
}

  return (
    <Bounded
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      ref={component}
    >
      <div className="grid min-h-[70vh] grid-cols-1 items-center md:grid-cols-2 ">
        <Shapes />
        <div className="col-start-1 md:row-start-1">
          <h1 className="mb-8 text-[clamp(3rem,20vmin,12rem)] font-extrabold leading-none tracking-tighter" 
            aria-label={
              slice.primary.first_name + " " + slice.primary.last_name
              }>  
      <span className="text-slate-300">
        {renderLetters(slice.primary.first_name, "first")}
      </span>
      <span className="-mt-[.2em] block text-slate-500">
        {renderLetters(slice.primary.last_name, "last")}
        </span>
          </h1>
          <span className="job-title block bg-gradient-to-tr from-yellow-500 via-yellow-200 to-yellow-500 bg-clip-text 
          text-2xl font-bold uppercase tracking-[.2em] text-transparent js-reveal md:text-4xl">
            {slice.primary.tag_line}
          </span>
      </div>
      </div>
    </Bounded>
  );
};

export default Hero;
