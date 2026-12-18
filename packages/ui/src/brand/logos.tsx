import React from 'react';

export interface LogoProps {
  size?: number;
  variant?: 'default' | 'light' | 'dark' | 'monochrome';
  className?: string;
}

export interface LogoConceptMeta {
  id: string;
  name: string;
  rationale: string;
  selected?: boolean;
  Component: React.FC<LogoProps>;
}

/**
 * Concept 1 (Selected Primary Mark): "The Pinned Cup"
 * Combines a warm cup vessel, a speech-bubble handle, and an Ember pin-head dot
 * anchored on the rim. Crisp at 16px favicon, inside the launcher, and at hero scale.
 */
export const PinnedCupLogo: React.FC<LogoProps> = ({
  size = 32,
  variant = 'default',
  className = ''
}) => {
  const strokeColor =
    variant === 'light'
      ? '#F8F6F0'
      : variant === 'dark'
        ? '#212321'
        : variant === 'monochrome'
          ? 'currentColor'
          : '#F8F6F0';

  const pinColor = variant === 'monochrome' ? 'currentColor' : '#EF623E';
  const sageAccent = variant === 'monochrome' ? 'currentColor' : '#A9C5A0';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="PINCUP Logo"
    >
      {/* Warm cup body with speech-bubble tail */}
      <path
        d="M7 10.5C7 9.67157 7.67157 9 8.5 9H21.5C22.3284 9 23 9.67157 23 10.5V16.5C23 20.6421 19.6421 24 15.5 24H12.2L8.3 26.8C7.76 27.18 7 26.8 7 26.14V10.5Z"
        stroke={strokeColor}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Cup handle forming an open conversation loop */}
      <path
        d="M23 12H25C26.6569 12 28 13.3431 28 15C28 16.6569 26.6569 18 25 18H23"
        stroke={strokeColor}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Subtle grounded reply line inside cup */}
      <path
        d="M11.5 16H17.5"
        stroke={sageAccent}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Ember pin head anchored at rim */}
      <circle cx="15" cy="6.5" r="3.2" fill={pinColor} />
    </svg>
  );
};

/** Concept 2: "Signal Pin & Handle" */
export const SignalPinCupLogo: React.FC<LogoProps> = ({
  size = 32,
  variant = 'default',
  className = ''
}) => {
  const stroke = variant === 'dark' ? '#212321' : variant === 'monochrome' ? 'currentColor' : '#F8F6F0';
  const ember = variant === 'monochrome' ? 'currentColor' : '#EF623E';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-label="Signal Pin Concept">
      <rect x="6" y="10" width="16" height="14" rx="5" stroke={stroke} strokeWidth="2.2" />
      <path d="M22 13.5H25C26.6569 13.5 28 14.8431 28 16.5C28 18.1569 26.6569 19.5 25 19.5H22" stroke={stroke} strokeWidth="2.2" />
      <path d="M14 4V11" stroke={ember} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="14" cy="4.5" r="2.5" fill={ember} />
    </svg>
  );
};

/** Concept 3: "Warmth Bridge" */
export const WarmthBridgeLogo: React.FC<LogoProps> = ({
  size = 32,
  variant = 'default',
  className = ''
}) => {
  const stroke = variant === 'dark' ? '#212321' : variant === 'monochrome' ? 'currentColor' : '#F8F6F0';
  const ember = variant === 'monochrome' ? 'currentColor' : '#EF623E';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-label="Warmth Bridge Concept">
      <path d="M6 12C6 18.6274 10.4772 24 16 24C21.5228 24 26 18.6274 26 12" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M9 12H23" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="16" cy="7" r="3" fill={ember} />
      <path d="M11 26.5H21" stroke="#A9C5A0" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
};

/** Concept 4: "Bookmark Vessel" */
export const BookmarkVesselLogo: React.FC<LogoProps> = ({
  size = 32,
  variant = 'default',
  className = ''
}) => {
  const stroke = variant === 'dark' ? '#212321' : variant === 'monochrome' ? 'currentColor' : '#F8F6F0';
  const ember = variant === 'monochrome' ? 'currentColor' : '#EF623E';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-label="Bookmark Vessel Concept">
      <path d="M8 8H22V23C22 24.6569 20.6569 26 19 26H11C9.34315 26 8 24.6569 8 23V8Z" stroke={stroke} strokeWidth="2.2" />
      <path d="M22 11.5H24.5C26.1569 11.5 27.5 12.8431 27.5 14.5C27.5 16.1569 26.1569 17.5 24.5 17.5H22" stroke={stroke} strokeWidth="2.2" />
      <path d="M13 8V15L15.5 13.2L18 15V8" fill={ember} />
    </svg>
  );
};

/** Concept 5: "Monogram P-Cup" */
export const MonogramPCupLogo: React.FC<LogoProps> = ({
  size = 32,
  variant = 'default',
  className = ''
}) => {
  const stroke = variant === 'dark' ? '#212321' : variant === 'monochrome' ? 'currentColor' : '#F8F6F0';
  const ember = variant === 'monochrome' ? 'currentColor' : '#EF623E';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-label="Monogram P-Cup Concept">
      <path d="M9 27V7H18C21.866 7 25 10.134 25 14C25 17.866 21.866 21 18 21H9" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="17.5" cy="14" r="3" fill={ember} />
    </svg>
  );
};

/** Concept 6: "Folded Receipt" */
export const FoldedReceiptLogo: React.FC<LogoProps> = ({
  size = 32,
  variant = 'default',
  className = ''
}) => {
  const stroke = variant === 'dark' ? '#212321' : variant === 'monochrome' ? 'currentColor' : '#F8F6F0';
  const ember = variant === 'monochrome' ? 'currentColor' : '#EF623E';
  const sage = variant === 'monochrome' ? 'currentColor' : '#A9C5A0';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-label="Folded Receipt Concept">
      <path d="M7 7H20L25 12V25L21 22.5L17 25L13 22.5L9 25L7 23.5V7Z" stroke={stroke} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M20 7V12H25" stroke={ember} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M11 16H19" stroke={sage} strokeWidth="2" strokeLinecap="round" />
      <path d="M11 19.5H16" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};

/** Concept 7: "Dual Orbit" */
export const DualOrbitLogo: React.FC<LogoProps> = ({
  size = 32,
  variant = 'default',
  className = ''
}) => {
  const stroke = variant === 'dark' ? '#212321' : variant === 'monochrome' ? 'currentColor' : '#F8F6F0';
  const ember = variant === 'monochrome' ? 'currentColor' : '#EF623E';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-label="Dual Orbit Concept">
      <circle cx="13.5" cy="16" r="7.5" stroke={stroke} strokeWidth="2.2" />
      <circle cx="20.5" cy="16" r="6" stroke={ember} strokeWidth="2.2" />
      <circle cx="13.5" cy="16" r="2" fill={stroke} />
    </svg>
  );
};

/** Concept 8: "Cornerstone" */
export const CornerstoneLogo: React.FC<LogoProps> = ({
  size = 32,
  variant = 'default',
  className = ''
}) => {
  const stroke = variant === 'dark' ? '#212321' : variant === 'monochrome' ? 'currentColor' : '#F8F6F0';
  const ember = variant === 'monochrome' ? 'currentColor' : '#EF623E';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-label="Cornerstone Concept">
      <path d="M16 5L26 10.5V21.5L16 27L6 21.5V10.5L16 5Z" stroke={stroke} strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M16 16V27M16 16L26 10.5M16 16L6 10.5" stroke={stroke} strokeWidth="1.8" opacity="0.7" />
      <circle cx="16" cy="10.5" r="2.6" fill={ember} />
    </svg>
  );
};

/** Concept 9: "Thread Key" */
export const ThreadKeyLogo: React.FC<LogoProps> = ({
  size = 32,
  variant = 'default',
  className = ''
}) => {
  const stroke = variant === 'dark' ? '#212321' : variant === 'monochrome' ? 'currentColor' : '#F8F6F0';
  const ember = variant === 'monochrome' ? 'currentColor' : '#EF623E';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-label="Thread Key Concept">
      <rect x="6" y="7" width="20" height="16" rx="4" stroke={stroke} strokeWidth="2.2" />
      <path d="M11 23L9 27L15 23" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="16" cy="13.5" r="2.5" fill={ember} />
      <path d="M16 16V19.5" stroke={ember} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
};

/** Concept 10: "Pulse Vessel" */
export const PulseVesselLogo: React.FC<LogoProps> = ({
  size = 32,
  variant = 'default',
  className = ''
}) => {
  const stroke = variant === 'dark' ? '#212321' : variant === 'monochrome' ? 'currentColor' : '#F8F6F0';
  const ember = variant === 'monochrome' ? 'currentColor' : '#EF623E';
  const sage = variant === 'monochrome' ? 'currentColor' : '#A9C5A0';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-label="Pulse Vessel Concept">
      <path d="M8 9C6 12 6 20 8 23" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M24 9C26 12 26 20 24 23" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M11 16H14L15.5 12L17.5 20L19 16H21" stroke={ember} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 25.5H20" stroke={sage} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
};

export const LOGO_CONCEPTS: LogoConceptMeta[] = [
  {
    id: 'pinned-cup',
    name: '1. The Pinned Cup (Selected)',
    rationale: 'Combines a warm cup silhouette, a speech-bubble tail, and an Ember pin-head anchored on the rim.',
    selected: true,
    Component: PinnedCupLogo
  },
  {
    id: 'signal-pin',
    name: '2. Signal Pin & Handle',
    rationale: 'Pairs a rounded message vessel with a vertical push-pin stem.',
    Component: SignalPinCupLogo
  },
  {
    id: 'warmth-bridge',
    name: '3. Warmth Bridge',
    rationale: 'Open bowl/cup arc with an Ember focal point and Sage grounding bar.',
    Component: WarmthBridgeLogo
  },
  {
    id: 'bookmark-vessel',
    name: '4. Bookmark Vessel',
    rationale: 'A minimal cup whose pinned ribbon marks important customer threads.',
    Component: BookmarkVesselLogo
  },
  {
    id: 'monogram-pcup',
    name: '5. Monogram P-Cup',
    rationale: 'Lettermark P with a pinned Ember counter for compact square icons.',
    Component: MonogramPCupLogo
  },
  {
    id: 'folded-receipt',
    name: '6. Folded Receipt',
    rationale: 'Ledger receipt corner folded into a grounded dialogue frame (PINCUP Verify).',
    Component: FoldedReceiptLogo
  },
  {
    id: 'dual-orbit',
    name: '7. Dual Orbit',
    rationale: 'Concentric connected rings representing customer-owned human + AI loop.',
    Component: DualOrbitLogo
  },
  {
    id: 'cornerstone',
    name: '8. Cornerstone',
    rationale: 'Isometric architectural block anchored by an Ember pushpin.',
    Component: CornerstoneLogo
  },
  {
    id: 'thread-key',
    name: '9. Thread Key',
    rationale: 'Keyhole negative space inside a dialogue frame symbolizing data ownership.',
    Component: ThreadKeyLogo
  },
  {
    id: 'pulse-vessel',
    name: '10. Pulse Vessel',
    rationale: 'Opposing dialogue brackets framing a live verification pulse.',
    Component: PulseVesselLogo
  }
];

export const PincupWordmark: React.FC<{
  size?: number;
  variant?: 'default' | 'light' | 'dark' | 'monochrome';
  className?: string;
}> = ({ size = 28, variant = 'default', className = '' }) => {
  const textColor =
    variant === 'dark' ? 'text-[#212321]' : variant === 'monochrome' ? 'text-current' : 'text-[#F8F6F0]';
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <PinnedCupLogo size={size} variant={variant} />
      <span className={`font-semibold tracking-tight text-lg ${textColor}`}>
        pincup
      </span>
    </span>
  );
};
