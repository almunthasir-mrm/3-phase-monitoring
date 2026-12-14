import React from 'react';

export const UokCrestLogo: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="University of Kelaniya Crest"
  >
    {/* Outer golden ring */}
    <circle cx="32" cy="32" r="30" fill="#7c1d24" stroke="#f5b731" strokeWidth="2.8" />
    <circle cx="32" cy="32" r="24" fill="#5e1218" stroke="#f5b731" strokeWidth="1.2" strokeDasharray="2 2" />
    {/* Inner golden seal */}
    <circle cx="32" cy="32" r="19" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
    {/* Stylized lotus petals / Dharmachakra rays */}
    <path
      d="M32 16C35 21 36 25 32 29C28 25 29 21 32 16Z"
      fill="#b45309"
    />
    <path
      d="M20 27C25 26 28 28 30 31C26 32 22 30 20 27Z"
      fill="#b45309"
    />
    <path
      d="M44 27C39 26 36 28 34 31C38 32 42 30 44 27Z"
      fill="#b45309"
    />
    {/* Open book / knowledge base */}
    <path
      d="M21 35C24 33 28 33 32 35C36 33 40 33 43 35V42C39 40 35 40 32 42C29 40 25 40 21 42V35Z"
      fill="#7c1d24"
      stroke="#d97706"
      strokeWidth="1.2"
    />
    <line x1="32" y1="35" x2="32" y2="42" stroke="#fef3c7" strokeWidth="1.2" />
    {/* Motto banner arc */}
    <path
      d="M15 49C21 54 43 54 49 49"
      stroke="#f5b731"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </svg>
);

export const CampusBuildingIllustration: React.FC<{ className?: string }> = ({
  className = 'w-full h-auto',
}) => (
  <svg
    viewBox="0 0 220 110"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Ground arc */}
    <path
      d="M10 95C55 83 165 83 210 95"
      stroke="rgba(186, 212, 245, 0.38)"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M28 97C75 90 145 90 192 97"
      stroke="rgba(186, 212, 245, 0.2)"
      strokeWidth="1"
      strokeLinecap="round"
    />

    {/* Left Tree */}
    <line x1="44" y1="74" x2="44" y2="90" stroke="rgba(219, 234, 254, 0.55)" strokeWidth="2" />
    <path
      d="M44 50C35 50 30 57 32 64C29 67 31 75 44 75C57 75 59 67 56 64C58 57 53 50 44 50Z"
      fill="rgba(148, 185, 230, 0.12)"
      stroke="rgba(219, 234, 254, 0.55)"
      strokeWidth="1.4"
    />

    {/* Right Tree */}
    <line x1="176" y1="74" x2="176" y2="90" stroke="rgba(219, 234, 254, 0.55)" strokeWidth="2" />
    <path
      d="M176 50C167 50 162 57 164 64C161 67 163 75 176 75C189 75 191 67 188 64C190 57 185 50 176 50Z"
      fill="rgba(148, 185, 230, 0.12)"
      stroke="rgba(219, 234, 254, 0.55)"
      strokeWidth="1.4"
    />

    {/* Main Campus Building */}
    <rect
      x="64"
      y="43"
      width="92"
      height="45"
      rx="2"
      fill="rgba(20, 44, 82, 0.65)"
      stroke="rgba(219, 234, 254, 0.6)"
      strokeWidth="1.4"
    />
    {/* Roof / Pediment */}
    <path
      d="M58 43L110 25L162 43H58Z"
      fill="rgba(30, 58, 102, 0.75)"
      stroke="rgba(219, 234, 254, 0.65)"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <circle cx="110" cy="36" r="2.5" stroke="rgba(219, 234, 254, 0.6)" strokeWidth="1.2" />

    {/* Windows Row 1 */}
    <rect x="74" y="51" width="10" height="11" rx="1" stroke="rgba(219, 234, 254, 0.5)" strokeWidth="1.2" />
    <rect x="91" y="51" width="10" height="11" rx="1" stroke="rgba(219, 234, 254, 0.5)" strokeWidth="1.2" />
    <rect x="119" y="51" width="10" height="11" rx="1" stroke="rgba(219, 234, 254, 0.5)" strokeWidth="1.2" />
    <rect x="136" y="51" width="10" height="11" rx="1" stroke="rgba(219, 234, 254, 0.5)" strokeWidth="1.2" />

    {/* Windows Row 2 */}
    <rect x="74" y="69" width="10" height="11" rx="1" stroke="rgba(219, 234, 254, 0.5)" strokeWidth="1.2" />
    <rect x="136" y="69" width="10" height="11" rx="1" stroke="rgba(219, 234, 254, 0.5)" strokeWidth="1.2" />

    {/* Center Entrance Arch */}
    <path
      d="M101 88V68C101 63.5 105 60 110 60C115 60 119 63.5 119 68V88"
      fill="rgba(11, 28, 54, 0.8)"
      stroke="rgba(219, 234, 254, 0.65)"
      strokeWidth="1.4"
    />
    <line x1="110" y1="60" x2="110" y2="88" stroke="rgba(219, 234, 254, 0.35)" strokeWidth="1" />
  </svg>
);
