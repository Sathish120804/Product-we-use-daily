import React from "react";

interface LogoProps {
  className?: string;
  size?: number;
}

export function Logo({ className = "", size = 34 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pwud-grad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4F46E5" />
          <stop offset="55%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="10" fill="url(#pwud-grad)" />
      {/* Modular everyday toolkit tiles + document fold */}
      <rect x="9" y="9" width="9" height="9" rx="2.2" fill="white" fillOpacity="0.96" />
      <rect x="22" y="9" width="9" height="9" rx="2.2" fill="white" fillOpacity="0.72" />
      <rect x="9" y="22" width="9" height="9" rx="2.2" fill="white" fillOpacity="0.72" />
      <path
        d="M22 24.2C22 22.985 22.985 22 24.2 22H28.8C30.015 22 31 22.985 31 24.2V28.8C31 30.015 30.015 31 28.8 31H24.2C22.985 31 22 30.015 22 28.8V24.2Z"
        fill="white"
        fillOpacity="0.96"
      />
      <path
        d="M24.6 26.5L26 27.9L28.6 25.1"
        stroke="#4F46E5"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
