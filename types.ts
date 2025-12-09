export enum SectionType {
  HERO = 'hero',
  ABOUT = 'about',
  SKILLS = 'skills',
  EXPERIENCE = 'experience',
  PROJECTS = 'projects',
  EDUCATION = 'education',
  CONTACT = 'contact'
}

export interface SocialLink {
  platform: string;
  url: string;
  icon: string; // lucide icon name
}

export interface Project {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  repoUrl?: string;
  demoUrl?: string;
  tags: string[];
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  startDate: string;
  endDate: string; // 'Present' if current
  description: string;
  location?: string;
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  year: string;
}

export interface Skill {
  name: string;
  level: number; // 0-100
}

// Discriminators for section content
export interface BaseSection {
  id: string;
  type: SectionType;
  title: string;
  isVisible: boolean;
  order: number;
}

export interface HeroSection extends BaseSection {
  type: SectionType.HERO;
  content: {
    greeting: string;
    fullName: string;
    tagline: string;
    avatarUrl?: string;
    resumeUrl?: string;
  };
}

export interface TextSection extends BaseSection {
  type: SectionType.ABOUT | SectionType.CONTACT;
  content: {
    text: string;
    email?: string; // specific to contact
  };
}

export interface ListSection extends BaseSection {
  type: SectionType.EXPERIENCE | SectionType.PROJECTS | SectionType.EDUCATION | SectionType.SKILLS;
  items: (Project | Experience | Education | Skill)[];
}

export type Section = HeroSection | TextSection | ListSection;

export interface SiteTheme {
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
}

export interface SEOConfig {
  title: string;
  description: string;
  keywords: string;
  ogImage?: string;
}

export interface PortfolioData {
  id?: string; // Firestore ID
  ownerId: string;
  theme: SiteTheme;
  seo: SEOConfig;
  socials: SocialLink[];
  sections: Section[];
}

export const DEFAULT_PORTFOLIO: PortfolioData = {
  ownerId: 'default',
  theme: {
    primaryColor: '#2563eb',
    secondaryColor: '#475569',
    fontFamily: 'Inter',
  },
  seo: {
    title: 'My Portfolio',
    description: 'Welcome to my professional portfolio.',
    keywords: 'portfolio, developer, resume',
  },
  socials: [],
  sections: [
    {
      id: 'hero-1',
      type: SectionType.HERO,
      title: 'Intro',
      isVisible: true,
      order: 0,
      content: {
        greeting: 'Hello, I am',
        fullName: 'John Doe',
        tagline: 'Full Stack Developer',
      },
    },
    {
      id: 'about-1',
      type: SectionType.ABOUT,
      title: 'About Me',
      isVisible: true,
      order: 1,
      content: {
        text: 'Passionate developer with expertise in React and Firebase.',
      },
    },
  ],
};