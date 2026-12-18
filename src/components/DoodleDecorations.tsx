import React from 'react';

interface IconProps {
  className?: string;
}

export function CrescentMoonDoodle({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M39.5 11.5C27.2 12.2 17.5 22.4 17.5 34.8C17.5 47.7 28 58 40.9 58C46.8 58 52.2 55.8 56.3 52.2C47.4 53.5 38.6 47.8 36.4 38.7C34.2 29.5 39.2 20.1 47.7 16.5C45.2 13.5 42.6 11.3 39.5 11.5Z"
        fill="#FFF099"
        stroke="#E5B84B"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M27.5 26C25.2 31.2 25.4 37.8 28.5 43.2"
        stroke="#FFFDF0"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  );
}

export function SaturnDoodle({ className = 'w-14 h-14' }: IconProps) {
  return (
    <svg
      viewBox="0 0 80 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Back ring */}
      <path
        d="M12 41C6.5 38.2 5.2 34 9.5 30.2C14.8 25.5 27.6 22.8 41.2 23.6C54.8 24.4 66.2 28.4 70.6 33.4"
        stroke="#C084FC"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="1 0"
      />
      {/* Planet body */}
      <circle
        cx="40"
        cy="32"
        r="16.5"
        fill="#E9D5FF"
        stroke="#A855F7"
        strokeWidth="2.4"
      />
      {/* Soft pastel stripes on Saturn */}
      <path
        d="M26 25.5C32 23.5 45 23.5 53.5 26"
        stroke="#FBCFE8"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M25.5 38.5C33.5 41 46 40.5 54 37.5"
        stroke="#FDE68A"
        strokeWidth="3.2"
        strokeLinecap="round"
        opacity="0.85"
      />
      {/* Cute tiny kawaii blush & eyes */}
      <circle cx="35" cy="31.5" r="1.4" fill="#6B21A8" />
      <circle cx="44.5" cy="31.5" r="1.4" fill="#6B21A8" />
      <path
        d="M38.2 33.5C39.2 34.7 40.8 34.7 41.8 33.5"
        stroke="#6B21A8"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <ellipse cx="32.2" cy="33.8" rx="2.1" ry="1.2" fill="#F9A8D4" opacity="0.8" />
      <ellipse cx="47.2" cy="33.8" rx="2.1" ry="1.2" fill="#F9A8D4" opacity="0.8" />
      {/* Front ring */}
      <path
        d="M9.5 35.8C13.5 41.8 27.2 44.5 42.5 42.6C57.8 40.7 69.8 35.2 71.5 29.8"
        stroke="#A855F7"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M15 39C25 42.2 46 41.8 64.5 35"
        stroke="#FDE68A"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.9"
      />
    </svg>
  );
}

export function ButterflyDoodle({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M32 33C25 19 11 16 11 26C11 33 21 36 27 36C18 39 14 48 21 51C27 53 31 44 32 38"
        fill="#F3E8FF"
        stroke="#C084FC"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M32 33C39 19 53 16 53 26C53 33 43 36 37 36C46 39 50 48 43 51C37 53 33 44 32 38"
        fill="#FCE7F3"
        stroke="#C084FC"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M32 24V44" stroke="#9333EA" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M32 25C30 20 27 18 25 18" stroke="#9333EA" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M32 25C34 20 37 18 39 18" stroke="#9333EA" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function SparkleDoodle({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 3C16.8 11.2 20.8 15.2 29 16C20.8 16.8 16.8 20.8 16 29C15.2 20.8 11.2 16.8 3 16C11.2 15.2 15.2 11.2 16 3Z"
        fill="#FEF08A"
        stroke="#C084FC"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FlowerDoodle({ className = 'w-7 h-7' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="20" cy="11" r="5" fill="#F3E8FF" stroke="#C084FC" strokeWidth="1.6" />
      <circle cx="28.5" cy="17.2" r="5" fill="#FCE7F3" stroke="#C084FC" strokeWidth="1.6" />
      <circle cx="25.2" cy="27.2" r="5" fill="#F3E8FF" stroke="#C084FC" strokeWidth="1.6" />
      <circle cx="14.8" cy="27.2" r="5" fill="#FCE7F3" stroke="#C084FC" strokeWidth="1.6" />
      <circle cx="11.5" cy="17.2" r="5" fill="#F3E8FF" stroke="#C084FC" strokeWidth="1.6" />
      <circle cx="20" cy="20" r="3.6" fill="#FEF08A" stroke="#E5B84B" strokeWidth="1.4" />
    </svg>
  );
}

export function MusicNoteDoodle({ className = 'w-7 h-7' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 28V11L31 8V25"
        stroke="#A855F7"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M16 16L31 13" stroke="#EC4899" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="12.5" cy="29" rx="4.5" ry="3.5" fill="#FBCFE8" stroke="#A855F7" strokeWidth="2" />
      <ellipse cx="27.5" cy="26" rx="4.5" ry="3.5" fill="#FEF08A" stroke="#A855F7" strokeWidth="2" />
    </svg>
  );
}

export function GlobalDoodleBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none">
      {/* Soft hand-painted pastel lavender & blush sky streaks */}
      <div className="absolute -left-20 top-10 h-80 w-[44rem] -rotate-6 rounded-full bg-purple-200/35 blur-3xl" />
      <div className="absolute -right-24 top-44 h-72 w-[40rem] rotate-6 rounded-full bg-pink-200/35 blur-3xl" />
      <div className="absolute bottom-10 left-1/4 h-80 w-[42rem] -rotate-3 rounded-full bg-amber-100/45 blur-3xl" />

      {/* Subtle floating cute cartoon motifs across the whole app */}
      <CrescentMoonDoodle className="animate-float-slow absolute right-[6%] top-24 h-12 w-12 opacity-65" />
      <SaturnDoodle className="animate-float-delayed absolute left-[4%] top-40 h-16 w-16 -rotate-12 opacity-60" />
      <ButterflyDoodle className="animate-float-slow absolute right-[12%] top-[42%] h-10 w-10 rotate-12 opacity-50" />
      <FlowerDoodle className="absolute left-[7%] top-[62%] h-9 w-9 opacity-45" />
      <SaturnDoodle className="animate-float-slow absolute right-[5%] bottom-24 h-16 w-16 rotate-6 opacity-55" />
      <CrescentMoonDoodle className="animate-float-delayed absolute left-[10%] bottom-16 h-10 w-10 -rotate-12 opacity-50" />
      <SparkleDoodle className="animate-twinkle absolute left-[22%] top-28 h-6 w-6 opacity-60" />
      <SparkleDoodle className="animate-twinkle absolute right-[24%] top-36 h-5 w-5 opacity-55" />
      <FlowerDoodle className="absolute right-[18%] bottom-40 h-7 w-7 opacity-40" />
      <MusicNoteDoodle className="animate-float-slow absolute left-[3%] top-[35%] h-8 w-8 opacity-45" />
    </div>
  );
}
