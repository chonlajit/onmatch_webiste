import React, { useId } from 'react';
import { SupportedLanguage } from '../../i18n/translations';

interface FlagIconProps {
  lang: SupportedLanguage;
  className?: string;
}

export const FlagIcon: React.FC<FlagIconProps> = ({ lang, className = 'site-header__lang-flag' }) => {
  const clipId = useId();

  if (lang === 'th') {
    return (
      <svg
        viewBox="0 0 28 20"
        className={className}
        aria-hidden="true"
        role="img"
      >
        <clipPath id={clipId}>
          <rect width="28" height="20" rx="3" />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          <rect width="28" height="20" fill="#A51931" />
          <rect y="3.33" width="28" height="13.34" fill="#F4F5F8" />
          <rect y="6.67" width="28" height="6.66" fill="#2D2A4A" />
        </g>
        <rect width="28" height="20" rx="3" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="0.75" />
      </svg>
    );
  }

  if (lang === 'en') {
    return (
      <svg
        viewBox="0 0 28 20"
        className={className}
        aria-hidden="true"
        role="img"
      >
        <clipPath id={clipId}>
          <rect width="28" height="20" rx="3" />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          <rect width="28" height="20" fill="#012169" />
          <path d="M0,0 L28,20 M28,0 L0,20" stroke="#FFFFFF" strokeWidth="4" />
          <path d="M0,0 L28,20 M28,0 L0,20" stroke="#C8102E" strokeWidth="2" />
          <path d="M14,0 V20 M0,10 H28" stroke="#FFFFFF" strokeWidth="6" />
          <path d="M14,0 V20 M0,10 H28" stroke="#C8102E" strokeWidth="3.4" />
        </g>
        <rect width="28" height="20" rx="3" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="0.75" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 28 20"
      className={className}
      aria-hidden="true"
      role="img"
    >
      <clipPath id={clipId}>
        <rect width="28" height="20" rx="3" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <rect width="28" height="20" fill="#DE2910" />
        {/* Main star */}
        <polygon
          fill="#FFDE00"
          points="5.5,3.2 6.2,5.3 8.4,5.3 6.6,6.6 7.3,8.7 5.5,7.4 3.7,8.7 4.4,6.6 2.6,5.3 4.8,5.3"
        />
        {/* 4 small stars */}
        <circle cx="10.4" cy="2.9" r="0.85" fill="#FFDE00" />
        <circle cx="12.1" cy="4.7" r="0.85" fill="#FFDE00" />
        <circle cx="12.1" cy="7.2" r="0.85" fill="#FFDE00" />
        <circle cx="10.4" cy="9.0" r="0.85" fill="#FFDE00" />
      </g>
      <rect width="28" height="20" rx="3" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="0.75" />
    </svg>
  );
};
