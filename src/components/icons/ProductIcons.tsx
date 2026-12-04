import React from 'react';
import { ProductIconKey } from '../../types/product';
import {
  decodeSafeSvgIcon,
  isCustomSvgValue,
  isIconUrlValue,
} from '../../utils/safeSvgIcon';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  color?: string;
}

const StrokeIcon24: React.FC<IconProps & { children: React.ReactNode }> = ({
  size = 52,
  color = 'currentColor',
  children,
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    {...props}
  >
    {children}
  </svg>
);

export const SearchIcon: React.FC<IconProps> = ({ size = 64, color = 'currentColor', ...props }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" {...props}>
    <circle cx="26" cy="26" r="16" stroke={color} strokeWidth="5" />
    <path d="M38 38L52 52" stroke={color} strokeWidth="5" strokeLinecap="round" />
  </svg>
);

export const MatchingIcon: React.FC<IconProps> = ({ size = 64, color = 'currentColor', ...props }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" {...props}>
    <path
      d="M26 38L38 26M22 42L16 48C12.6863 51.3137 7.31371 51.3137 4 48C0.686292 44.6863 0.686292 39.3137 4 36L12 28C15.3137 24.6863 20.6863 24.6863 24 28M40 36L48 28C51.3137 24.6863 51.3137 19.3137 48 16C44.6863 12.6863 39.3137 12.6863 36 16L30 22C26.6863 25.3137 26.6863 30.6863 30 34"
      stroke={color}
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ChatIcon: React.FC<IconProps> = ({ size = 64, color = 'currentColor', ...props }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" {...props}>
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

export const CarIcon: React.FC<IconProps> = ({ size = 64, color = 'currentColor', ...props }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" {...props}>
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

export const SwipeIcon: React.FC<IconProps> = ({ size = 64, color = 'currentColor', ...props }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" {...props}>
    <rect x="18" y="10" width="28" height="40" rx="6" stroke={color} strokeWidth="4" />
    <path d="M10 22C7.79086 22 6 23.7909 6 26V46C6 48.2091 7.79086 50 10 50H36" stroke={color} strokeWidth="3.5" strokeLinecap="round" opacity="0.6" />
    <path d="M26 30L32 24L38 30M32 24V38" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const FilterIcon: React.FC<IconProps> = ({ size = 64, color = 'currentColor', ...props }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" {...props}>
    <path d="M10 20H24M34 20H54" stroke={color} strokeWidth="4" strokeLinecap="round" />
    <circle cx="29" cy="20" r="5" stroke={color} strokeWidth="4" />
    <path d="M10 44H30M40 44H54" stroke={color} strokeWidth="4" strokeLinecap="round" />
    <circle cx="35" cy="44" r="5" stroke={color} strokeWidth="4" />
  </svg>
);

export const ShieldIcon: React.FC<IconProps> = ({ size = 64, color = 'currentColor', ...props }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" {...props}>
    <path d="M32 8L14 16V30C14 43 21.6863 51.5 32 56C42.3137 51.5 50 43 50 30V16L32 8Z" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M24 31L29.5 36.5L40 26" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PlayIcon: React.FC<IconProps> = ({ size = 48, color = 'currentColor', ...props }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" {...props}>
    <polygon points="18,12 36,24 18,36" fill={color} />
  </svg>
);

// ==================== EXTENDED PRESET ICONS (28 NEW) ====================
const BriefcaseIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <rect x="2" y="7" width="20" height="14" rx="2" />
    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
    <path d="M2 12h20" />
  </StrokeIcon24>
);

const BuildingIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <rect x="4" y="2" width="16" height="20" rx="2" />
    <path d="M9 22v-4h6v4" />
    <path d="M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01" />
  </StrokeIcon24>
);

const UsersIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </StrokeIcon24>
);

const UserCheckIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <polyline points="16 11 18 13 22 9" />
  </StrokeIcon24>
);

const AwardIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <circle cx="12" cy="8" r="6" />
    <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
  </StrokeIcon24>
);

const TrendingUpIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
    <polyline points="16 7 22 7 22 13" />
  </StrokeIcon24>
);

const TargetIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </StrokeIcon24>
);

const ClipboardIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <rect x="8" y="2" width="8" height="4" rx="1" />
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <path d="M9 12h6M9 16h6" />
  </StrokeIcon24>
);

const HomeIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9.5Z" />
    <path d="M9 21v-7h6v7" />
  </StrokeIcon24>
);

const MapPinIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </StrokeIcon24>
);

const KeyIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <circle cx="7.5" cy="15.5" r="5.5" />
    <path d="m21 2-9.6 9.6" />
    <path d="m15.5 7.5 3 3L22 7l-3-3" />
  </StrokeIcon24>
);

const CompassIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <circle cx="12" cy="12" r="10" />
    <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
  </StrokeIcon24>
);

const ZapIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </StrokeIcon24>
);

const SparklesIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z" />
  </StrokeIcon24>
);

const CpuIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <rect x="9" y="9" width="6" height="6" />
    <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
  </StrokeIcon24>
);

const GlobeIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <circle cx="12" cy="12" r="10" />
    <path d="M2 12h20" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
  </StrokeIcon24>
);

const SmartphoneIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <rect x="5" y="2" width="14" height="20" rx="2" />
    <path d="M12 18h.01" />
  </StrokeIcon24>
);

const BellIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </StrokeIcon24>
);

const ClockIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </StrokeIcon24>
);

const CalendarIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </StrokeIcon24>
);

const HeartIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
  </StrokeIcon24>
);

const StarIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </StrokeIcon24>
);

const CheckCircleIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <circle cx="12" cy="12" r="10" />
    <path d="m9 12 2 2 4-4" />
  </StrokeIcon24>
);

const LockIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </StrokeIcon24>
);

const CreditCardIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <path d="M2 10h20" />
  </StrokeIcon24>
);

const HeadsetIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
  </StrokeIcon24>
);

const ThumbsUpIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <path d="M7 10v12" />
    <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
  </StrokeIcon24>
);

const RocketIcon: React.FC<IconProps> = (p) => (
  <StrokeIcon24 {...p}>
    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z" />
    <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z" />
    <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
    <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
  </StrokeIcon24>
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
  briefcase: BriefcaseIcon,
  building: BuildingIcon,
  users: UsersIcon,
  'user-check': UserCheckIcon,
  award: AwardIcon,
  'trending-up': TrendingUpIcon,
  target: TargetIcon,
  clipboard: ClipboardIcon,
  home: HomeIcon,
  'map-pin': MapPinIcon,
  key: KeyIcon,
  compass: CompassIcon,
  zap: ZapIcon,
  sparkles: SparklesIcon,
  cpu: CpuIcon,
  globe: GlobeIcon,
  smartphone: SmartphoneIcon,
  bell: BellIcon,
  clock: ClockIcon,
  calendar: CalendarIcon,
  heart: HeartIcon,
  star: StarIcon,
  'check-circle': CheckCircleIcon,
  lock: LockIcon,
  'credit-card': CreditCardIcon,
  headset: HeadsetIcon,
  'thumbs-up': ThumbsUpIcon,
  rocket: RocketIcon,
};

export const PRESET_ICON_CATALOG: ReadonlyArray<{ key: ProductIconKey; label: string }> = [
  { key: 'search', label: 'ค้นหา (Search)' },
  { key: 'matching', label: 'จับคู่ (Matching)' },
  { key: 'chat', label: 'แชท (Chat)' },
  { key: 'swipe', label: 'ปัดเลือก (Swipe)' },
  { key: 'filter', label: 'ตัวกรอง (Filter)' },
  { key: 'shield', label: 'ปลอดภัย (Shield)' },
  { key: 'car', label: 'รถยนต์ (Car)' },
  { key: 'briefcase', label: 'งาน/อาชีพ (Briefcase)' },
  { key: 'building', label: 'บริษัท/องค์กร (Building)' },
  { key: 'users', label: 'ผู้คน/ทีม (Users)' },
  { key: 'user-check', label: 'ยืนยันตัวตน (User Check)' },
  { key: 'award', label: 'รางวัล/คุณภาพ (Award)' },
  { key: 'trending-up', label: 'เติบโต (Trending)' },
  { key: 'target', label: 'ตรงเป้า (Target)' },
  { key: 'clipboard', label: 'รายการ/เอกสาร (Clipboard)' },
  { key: 'home', label: 'บ้าน/ที่อยู่อาศัย (Home)' },
  { key: 'map-pin', label: 'ทำเล/แผนที่ (Map Pin)' },
  { key: 'key', label: 'กุญแจ/สิทธิ์ (Key)' },
  { key: 'compass', label: 'นำทาง (Compass)' },
  { key: 'zap', label: 'รวดเร็ว (Zap)' },
  { key: 'sparkles', label: 'AI/อัจฉริยะ (Sparkles)' },
  { key: 'cpu', label: 'เทคโนโลยี (CPU)' },
  { key: 'globe', label: 'ทั่วโลก (Globe)' },
  { key: 'smartphone', label: 'มือถือ/แอป (Smartphone)' },
  { key: 'bell', label: 'แจ้งเตือน (Bell)' },
  { key: 'clock', label: 'เวลา/24ชม. (Clock)' },
  { key: 'calendar', label: 'นัดหมาย (Calendar)' },
  { key: 'heart', label: 'ถูกใจ (Heart)' },
  { key: 'star', label: 'รีวิว/ดาว (Star)' },
  { key: 'check-circle', label: 'ยืนยันสำเร็จ (Check)' },
  { key: 'lock', label: 'ความเป็นส่วนตัว (Lock)' },
  { key: 'credit-card', label: 'ชำระเงิน (Card)' },
  { key: 'headset', label: 'ซัพพอร์ต (Headset)' },
  { key: 'thumbs-up', label: 'แนะนำ (Thumbs Up)' },
  { key: 'rocket', label: 'เริ่มต้นเร็ว (Rocket)' },
  { key: 'play', label: 'เล่นวิดีโอ (Play)' },
];

function toReactSvgAttrs(attrs: Record<string, string>): Record<string, string> {
  const mapped: Record<string, string> = {};
  for (const [k, v] of Object.entries(attrs)) {
    const camel = k.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
    mapped[camel] = v;
  }
  return mapped;
}

interface ProductIconProps extends IconProps {
  name?: string;
}

/**
 * Dynamic Icon Resolver supporting:
 * 1) 36 built-in preset icons
 * 2) Safe sanitized local .svg geometry (auto-tinted to standard brand color)
 * 3) Safe external/local icon URL via CSS mask-image (auto-tinted to standard brand color, zero XSS)
 */
export const ProductIcon: React.FC<ProductIconProps> = ({
  name,
  size = 52,
  color = 'currentColor',
  ...props
}) => {
  const raw = name?.trim() || '';

  // 1) Sanitized local .svg icon -> rendered safely via React.createElement with forced standard color
  if (isCustomSvgValue(raw)) {
    const spec = decodeSafeSvgIcon(raw);
    if (spec) {
      return (
        <svg
          width={size}
          height={size}
          viewBox={spec.vb}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          {...props}
        >
          {spec.s.map((shape, i) => {
            const reactAttrs = toReactSvgAttrs(shape.a);
            const colorProps =
              shape.m === 'stroke'
                ? {
                    fill: 'none',
                    stroke: color,
                    strokeWidth: reactAttrs.strokeWidth || '2',
                    strokeLinecap: reactAttrs.strokeLinecap || 'round',
                    strokeLinejoin: reactAttrs.strokeLinejoin || 'round',
                  }
                : { fill: color, stroke: 'none' };
            return React.createElement(shape.t, {
              key: i,
              ...reactAttrs,
              ...colorProps,
            });
          })}
        </svg>
      );
    }
  }

  // 2) Safe URL icon (.svg / .png / .webp) -> CSS mask-image auto-tints to standard color with zero XSS
  if (isIconUrlValue(raw)) {
    const px = typeof size === 'number' ? `${size}px` : size;
    const safeCssUrl = `url("${raw.replace(/"/g, '\\"')}")`;
    return (
      <span
        aria-hidden="true"
        style={{
          display: 'inline-block',
          width: px,
          height: px,
          backgroundColor: color,
          WebkitMaskImage: safeCssUrl,
          maskImage: safeCssUrl,
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center',
          maskPosition: 'center',
          WebkitMaskSize: 'contain',
          maskSize: 'contain',
          flexShrink: 0,
        }}
      />
    );
  }

  // 3) Preset Icon Key
  const key = raw.toLowerCase() as ProductIconKey;
  const IconComponent = PRODUCT_ICON_MAP[key] || ShieldIcon;
  return <IconComponent size={size} color={color} {...props} />;
};
