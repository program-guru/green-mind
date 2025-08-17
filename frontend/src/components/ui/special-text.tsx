"use client";
import React, { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";

export const TextHoverEffect = ({
  text,
  duration,
}: {
  text: string;
  duration?: number;
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);
  const [maskPosition, setMaskPosition] = useState({ cx: "50%", cy: "50%" });

  useEffect(() => {
    if (svgRef.current && cursor.x !== null && cursor.y !== null) {
      const svgRect = svgRef.current.getBoundingClientRect();
      const cxPercentage = ((cursor.x - svgRect.left) / svgRect.width) * 100;
      const cyPercentage = ((cursor.y - svgRect.top) / svgRect.height) * 100;
      setMaskPosition({
        cx: `${cxPercentage}%`,
        cy: `${cyPercentage}%`,
      });
    }
  }, [cursor]);

  return (
    <svg
      ref={svgRef}
      width="100%"
      height="100%"
      viewBox="0 0 300 100"
      xmlns="http://www.w3.org/2000/svg"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={(e) => setCursor({ x: e.clientX, y: e.clientY })}
      className="select-none"
      fill=""
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        {/* Gradient for text fill */}
        <linearGradient id="textGradient" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="50%" stopColor="#14b8a6" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>

        {/* Cursor-follow gradient mask */}
        <motion.radialGradient
          id="revealMask"
          gradientUnits="userSpaceOnUse"
          r="30%"
          initial={{ cx: "50%", cy: "50%" }}
          animate={maskPosition}
          transition={{
            type: "spring",
            stiffness: 150,
            damping: 25,
            duration: duration ?? 0.3,
          }}
        >
          <stop offset="0%" stopColor="white" stopOpacity="1" />
          <stop offset="100%" stopColor="black" stopOpacity="0" />
        </motion.radialGradient>

        {/* Apply alpha mask instead of white rect */}
        <mask id="textMask" maskUnits="userSpaceOnUse" mask-type="alpha">
          <rect width="100%" height="100%" fill="url(#revealMask)" />
        </mask>
      </defs>

      {/* Base outline text */}
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="middle"
        strokeWidth="0.3"
        className="fill-transparent  font-semibold 
                   text-[clamp(1.3rem,3.5vw,2.6rem)]
                   stroke-slate-700 dark:stroke-slate-300"
      >
        {text}
      </text>

      {/* Gradient fill with mask */}
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="url(#textGradient)"
        mask="url(#textMask)"
        strokeWidth="0.6"
        className=" font-semibold 
                   text-[clamp(1.3rem,3.5vw,2.6rem)]
                   stroke-slate-700 dark:stroke-slate-300"
        style={{
          opacity: hovered ? 1 : 0,
          filter: hovered ? "drop-shadow(0 0 6px rgba(20,184,166,0.5))" : "none",
          transition: "opacity 0.5s ease-in-out, filter 0.5s ease-in-out",
        }}
      >
        {text}
      </text>
    </svg>
  );
};
