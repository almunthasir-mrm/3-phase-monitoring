import React from 'react';

export const UokCrestLogo: React.FC<{ className?: string }> = ({ className = 'h-10 w-10' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="University of Kelaniya crest"
  >
    <circle cx="32" cy="32" r="30" fill="#7c1d24" stroke="#f5b731" strokeWidth="2.8" />
    <circle cx="32" cy="32" r="24" fill="#5e1218" stroke="#f5b731" strokeWidth="1.2" strokeDasharray="2 2" />
    <circle cx="32" cy="32" r="19" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
    <path d="M32 16C35 21 36 25 32 29C28 25 29 21 32 16Z" fill="#b45309" />
    <path d="M20 27C25 26 28 28 30 31C26 32 22 30 20 27Z" fill="#b45309" />
    <path d="M44 27C39 26 36 28 34 31C38 32 42 30 44 27Z" fill="#b45309" />
    <path
      d="M21 35C24 33 28 33 32 35C36 33 40 33 43 35V42C39 40 35 40 32 42C29 40 25 40 21 42V35Z"
      fill="#7c1d24"
      stroke="#d97706"
      strokeWidth="1.2"
    />
    <line x1="32" y1="35" x2="32" y2="42" stroke="#fef3c7" strokeWidth="1.2" />
    <path d="M15 49C21 54 43 54 49 49" stroke="#f5b731" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);
