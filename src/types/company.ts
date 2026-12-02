/**
 * ONMATCH Company Information Data Model Specification
 * Single Source of Truth shared across Footer, Contact Page, Landing Page,
 * Social Media links, and External Links.
 */

export type SocialPlatform =
  | 'facebook'
  | 'instagram'
  | 'tiktok'
  | 'youtube'
  | 'line'
  | 'linkedin'
  | 'x'
  | 'other';

export interface SocialLinkItem {
  id: string;
  platform: SocialPlatform;
  displayName: string;
  url: string;
  icon?: string;
  displayOrder: number;
  enabled: boolean;
}

export interface CompanyExternalLink {
  id: string;
  label: string;
  url: string;
  displayOrder: number;
  enabled: boolean;
}

export interface CompanyProfile {
  nameTh: string;
  nameEn: string;
  descriptionTh: string;
  descriptionEn: string;
  logoUrl: string;
  coverImageUrl: string;
  tagline: string;
  aboutCompany: string;
}

export interface CompanyContact {
  primaryPhone: string;
  secondaryPhone: string;
  primaryEmail: string;
  contactEmail: string;
  addressTh: string;
  addressEn: string;
  googleMapsUrl: string;
  businessHours: string;
}

export interface CompanyInfo {
  profile: CompanyProfile;
  contact: CompanyContact;
  socialLinks: SocialLinkItem[];
  externalLinks: CompanyExternalLink[];
  updatedAt: string;
}
