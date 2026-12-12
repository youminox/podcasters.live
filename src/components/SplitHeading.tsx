"use client";

import { useEffect, useRef, useState } from "react";

export default function SplitHeading({
  as: Tag = "h2",
  children,
  className = "",
}: {
  as?: "h1" | "h2" | "h3";
  children: string;
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const words = children.split(" ");

  return (
    <Tag ref={ref} className={`${className} ${shown ? "split-in" : ""}`}>
      {words.map((w, i) => (
        <span
          key={`${w}-${i}`}
          className="split-word mr-[0.26em]"
          style={{ transitionDelay: `${Math.min(i * 35, 350)}ms` }}
        >
          {w}
        </span>
      ))}
    </Tag>
  );
}
