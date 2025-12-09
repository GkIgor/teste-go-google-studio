import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { subscribeToPortfolio } from '../services/dataService';
import { PortfolioData, SectionType, Section } from '../types';
import { 
  HeroRenderer, AboutRenderer, ExperienceRenderer, 
  ProjectsRenderer, SkillsRenderer, EducationRenderer, ContactRenderer 
} from '../components/public/SectionComponents';
import { Icons } from '../components/common/Icons';

const PublicPortfolio: React.FC = () => {
  const [data, setData] = useState<PortfolioData | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToPortfolio((newData) => {
      setData(newData);
      // Update CSS variables for theme
      if (newData.theme) {
        document.documentElement.style.setProperty('--color-primary', newData.theme.primaryColor);
        document.documentElement.style.setProperty('--color-secondary', newData.theme.secondaryColor);
        document.body.style.fontFamily = newData.theme.fontFamily || 'Inter, sans-serif';
      }
    });
    return () => unsubscribe();
  }, []);

  if (!data) return <div className="h-screen flex items-center justify-center text-primary"><Icons.Layout className="animate-spin mr-2"/> Loading...</div>;

  const renderSection = (section: Section) => {
    if (!section.isVisible) return null;

    switch (section.type) {
      case SectionType.HERO:
        return <HeroRenderer key={section.id} data={section.content as any} socials={data.socials} />;
      case SectionType.ABOUT:
        return <AboutRenderer key={section.id} data={section.content as any} />;
      case SectionType.EXPERIENCE:
        return <ExperienceRenderer key={section.id} items={(section as any).items} />;
      case SectionType.PROJECTS:
        return <ProjectsRenderer key={section.id} items={(section as any).items} />;
      case SectionType.SKILLS:
        return <SkillsRenderer key={section.id} items={(section as any).items} />;
      case SectionType.EDUCATION:
        return <EducationRenderer key={section.id} items={(section as any).items} />;
      case SectionType.CONTACT:
        return <ContactRenderer key={section.id} data={section.content as any} />;
      default:
        return null;
    }
  };

  const sortedSections = [...data.sections].sort((a, b) => a.order - b.order);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": data.seo.title,
    "url": window.location.href,
    "description": data.seo.description
  };

  return (
    <>
      <Helmet>
        <title>{data.seo.title}</title>
        <meta name="description" content={data.seo.description} />
        <meta name="keywords" content={data.seo.keywords} />
        <meta property="og:title" content={data.seo.title} />
        <meta property="og:description" content={data.seo.description} />
        {data.seo.ogImage && <meta property="og:image" content={data.seo.ogImage} />}
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>

      <div className="min-h-screen bg-white text-gray-800 pb-20">
        {sortedSections.map(renderSection)}
        
        <footer className="py-8 text-center text-gray-400 text-sm border-t border-gray-100 mt-10">
          <p>© {new Date().getFullYear()} {data.seo.title}. All rights reserved.</p>
        </footer>
      </div>
    </>
  );
};

export default PublicPortfolio;