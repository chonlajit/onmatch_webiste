import React from 'react';
import { ProductIconKey } from '../../types/product';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  color?: string;
}

/**
 * 1. Search / Magnifying Glass Icon (Figma 280:948 / 280:1068)
 */
export const SearchIcon: React.FC<IconProps> = ({ size = 64, color = 'currentColor', ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    {...props}
  >
    <circle cx="26" cy="26" r="16" stroke={color} strokeWidth="5" />
    <path
      d="M38 38L52 52"
      stroke={color}
      strokeWidth="5"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * 2. Matching / Interlocking Links Icon (Figma 280:921)
 */
export const MatchingIcon: React.FC<IconProps> = ({ size = 64, color = 'currentColor', ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    {...props}
  >
    <path
      d="M26 38L38 26M22 42L16 48C12.6863 51.3137 7.31371 51.3137 4 48C0.686292 44.6863 0.686292 39.3137 4 36L12 28C15.3137 24.6863 20.6863 24.6863 24 28M40 36L48 28C51.3137 24.6863 51.3137 19.3137 48 16C44.6863 12.6863 39.3137 12.6863 36 16L30 22C26.6863 25.3137 26.6863 30.6863 30 34"
      stroke={color}
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * 3. Chat / Speech Bubble Icon (Figma 280:893 / 280:1119)
 */
export const ChatIcon: React.FC<IconProps> = ({ size = 64, color = 'currentColor', ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    {...props}
  >
    <path
      d="M12 16C12 12.6863 14.6863 10 18 10H46C49.3137 10 52 12.6863 52 16V38C52 41.3137 49.3137 44 46 44H24L14 53V44H18C14.6863 44 12 41.3137 12 38V16Z"
      stroke={color}
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="24" cy="27" r="2.5" fill={color} />
    <circle cx="32" cy="27" r="2.5" fill={color} />
    <circle cx="40" cy="27" r="2.5" fill={color} />
  </svg>
);

/**
 * 4. Car Icon (Figma 280:1043)
 */
export const CarIcon: React.FC<IconProps> = ({ size = 64, color = 'currentColor', ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    {...props}
  >
    <path
      d="M10 38L15 22C16.5 17.5 20.5 15 25.5 15H38.5C43.5 15 47.5 17.5 49 22L54 38M6 46C6 41.5 9.5 38 14 38H50C54.5 38 58 41.5 58 46V49C58 50.1 57.1 51 56 51H54C52.9 51 52 50.1 52 49V47H12V49C12 50.1 11.1 51 10 51H8C6.9 51 6 50.1 6 49V46Z"
      stroke={color}
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="16" cy="44" r="3.5" fill={color} />
    <circle cx="48" cy="44" r="3.5" fill={color} />
    <path d="M19 28H45" stroke={color} strokeWidth="3" strokeLinecap="round" />
  </svg>
);

/**
 * 5. Swipe Matching Icon (Figma 280:1093)
 */
export const SwipeIcon: React.FC<IconProps> = ({ size = 64, color = 'currentColor', ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    {...props}
  >
    <rect x="18" y="10" width="28" height="40" rx="6" stroke={color} strokeWidth="4" />
    <path
      d="M10 22C7.79086 22 6 23.7909 6 26V46C6 48.2091 7.79086 50 10 50H36"
      stroke={color}
      strokeWidth="3.5"
      strokeLinecap="round"
      opacity="0.6"
    />
    <path
      d="M26 30L32 24L38 30M32 24V38"
      stroke={color}
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * 6. Search Filters / Sliders Icon (Figma 280:1147)
 */
export const FilterIcon: React.FC<IconProps> = ({ size = 64, color = 'currentColor', ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    {...props}
  >
    <path d="M10 20H24M34 20H54" stroke={color} strokeWidth="4" strokeLinecap="round" />
    <circle cx="29" cy="20" r="5" stroke={color} strokeWidth="4" />
    <path d="M10 44H30M40 44H54" stroke={color} strokeWidth="4" strokeLinecap="round" />
    <circle cx="35" cy="44" r="5" stroke={color} strokeWidth="4" />
  </svg>
);

/**
 * 7. Safety / Shield Check Icon (Figma 280:1176)
 */
export const ShieldIcon: React.FC<IconProps> = ({ size = 64, color = 'currentColor', ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    {...props}
  >
    <path
      d="M32 8L14 16V30C14 43 21.6863 51.5 32 56C42.3137 51.5 50 43 50 30V16L32 8Z"
      stroke={color}
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M24 31L29.5 36.5L40 26"
      stroke={color}
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * 8. Play Triangle Icon (Figma 223:469)
 */
export const PlayIcon: React.FC<IconProps> = ({ size = 48, color = 'currentColor', ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    {...props}
  >
    <polygon points="18,12 36,24 18,36" fill={color} />
  </svg>
);

export const PRODUCT_ICON_MAP: Record<ProductIconKey, React.FC<IconProps>> = {
  search: SearchIcon,
  matching: MatchingIcon,
  chat: ChatIcon,
  car: CarIcon,
  swipe: SwipeIcon,
  filter: FilterIcon,
  shield: ShieldIcon,
  play: PlayIcon,
};

interface ProductIconProps extends IconProps {
  name?: string;
}

/**
 * Dynamic Icon Resolver with safe fallback for unknown/missing icon names.
 */
export const ProductIcon: React.FC<ProductIconProps> = ({
  name,
  size = 52,
  color = 'currentColor',
  ...props
}) => {
  const key = (name?.trim().toLowerCase() || '') as ProductIconKey;
  const IconComponent = PRODUCT_ICON_MAP[key] || ShieldIcon;
  return <IconComponent size={size} color={color} {...props} />;
};
