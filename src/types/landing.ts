/**
 * ONMATCH Corporate Landing Page Data Model Specification
 */

export interface HeroSectionContent {
  title: string;
  subtitle: string;
  tagline: string;
  ctaText: string;
  ctaLink: string;
}

export interface AboutSectionContent {
  eyebrow: string;
  title: string;
  description: string;
  statistics: Array<{
    value: string;
    label: string;
  }>;
}

export interface MissionPillar {
  number: string; // "01", "02", "03", "04"
  title: string;
  description: string;
}

export interface MissionSectionContent {
  eyebrow: string;
  title: string;
  description: string;
  pillars: MissionPillar[];
}

export interface ProductTeaser {
  id: string;
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  hoverDescription?: string;
  link: string;
  step?: string;
  badge?: string;
  image?: string;
  videoUrl?: string;
  videoPoster?: string;
}

export interface ProductsSectionContent {
  eyebrow: string;
  title: string;
  description: string;
  bottomTagline?: string;
  items: ProductTeaser[];
}

export interface NewsItem {
  id: string;
  title: string;
  date: string;
  category: string;
  summary: string;
  link: string;
  image?: string;
  videoUrl?: string;
  videoPoster?: string;
}

export interface NewsSectionContent {
  eyebrow: string;
  title: string;
  items: NewsItem[];
}

export interface ContactSectionContent {
  title: string;
  subtitle: string;
  email: string;
  phone: string;
  address: string;
}

export interface LandingPageContent {
  hero: HeroSectionContent;
  about: AboutSectionContent;
  mission: MissionSectionContent;
  products: ProductsSectionContent;
  news: NewsSectionContent;
  contact: ContactSectionContent;
}
