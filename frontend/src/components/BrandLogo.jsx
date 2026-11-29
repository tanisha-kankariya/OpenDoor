import React from 'react';

export default function BrandLogo({ size = 'md' }) {
  const boxClass = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-10 w-10 rounded-xl';
  const svgClass = size === 'sm' ? 'h-5 w-5' : 'h-6 w-6';

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-teal-900 via-teal-800 to-emerald-950 text-[#FDFBF7] shadow-md shadow-teal-950/20 ring-1 ring-amber-400/30 ${boxClass}`}
    >
      <svg
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={svgClass}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="od-beam" x1="12" y1="6" x2="23" y2="23" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* Warm golden light spilling out of the open door */}
        <path
          d="M15 6.5L22.5 22.5H11.5L15 6.5Z"
          fill="url(#od-beam)"
        />

        {/* Crisp outer portal frame */}
        <path
          d="M6.5 22.5V7.5C6.5 6.12 7.62 5 9 5H19C20.38 5 21.5 6.12 21.5 7.5V22.5"
          stroke="#FDFBF7"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Swinging open door panel */}
        <path
          d="M6.5 5.6L14.5 7.6V21.2L6.5 22.5V5.6Z"
          fill="#FDFBF7"
        />

        {/* Door handle */}
        <circle cx="12.2" cy="14" r="1.05" fill="#134E4A" />

        {/* Guiding spark outside the door */}
        <path
          d="M21.5 7L22.1 8.4L23.5 9L22.1 9.6L21.5 11L20.9 9.6L19.5 9L20.9 8.4L21.5 7Z"
          fill="#FDE68A"
        />

        {/* Ground threshold */}
        <path
          d="M4.5 22.5H23.5"
          stroke="#F59E0B"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
