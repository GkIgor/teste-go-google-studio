import React from 'react';
import { HeroSection, TextSection, ListSection, Experience, Project, Education, Skill, SocialLink } from '../../types';
import { Icons } from '../common/Icons';

export const HeroRenderer: React.FC<{ data: HeroSection['content'], socials: SocialLink[] }> = ({ data, socials }) => (
  <section className="min-h-[60vh] flex flex-col justify-center items-start animate-fade-in max-w-4xl mx-auto px-6 py-20">
    <div className="flex flex-col-reverse md:flex-row items-center gap-8 w-full">
      <div className="flex-1 space-y-4 text-center md:text-left">
        <span className="text-primary font-medium tracking-wider uppercase text-sm">{String(data.greeting || '')}</span>
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900">{String(data.fullName || '')}</h1>
        <p className="text-xl text-gray-600 max-w-lg mx-auto md:mx-0">{String(data.tagline || '')}</p>
        
        <div className="flex gap-4 justify-center md:justify-start pt-4">
          {(socials || []).map((s, i) => {
            // Dynamically lookup icon, fallback to Globe
            const IconComponent = (Icons as any)[s.icon] || Icons.Globe;
            return (
              <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" className="p-2 bg-gray-100 rounded-full hover:bg-primary hover:text-white transition-colors">
                <IconComponent size={20} />
              </a>
            );
          })}
          {data.resumeUrl && (
            <a href={data.resumeUrl} target="_blank" rel="noopener noreferrer" className="px-6 py-2 bg-primary text-white rounded-full font-medium hover:opacity-90 transition">
              Resume
            </a>
          )}
        </div>
      </div>
      {data.avatarUrl && (
        <div className="relative w-40 h-40 md:w-64 md:h-64 rounded-full overflow-hidden border-4 border-white shadow-lg shrink-0">
          <img src={data.avatarUrl} alt={String(data.fullName || 'Avatar')} className="w-full h-full object-cover" />
        </div>
      )}
    </div>
  </section>
);

export const AboutRenderer: React.FC<{ data: TextSection['content'] }> = ({ data }) => (
  <section className="py-16 bg-white max-w-4xl mx-auto px-6">
    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
      <Icons.User className="text-primary" /> About
    </h2>
    <div className="prose prose-lg text-gray-700 leading-relaxed whitespace-pre-wrap">
      {String(data.text || '')}
    </div>
  </section>
);

export const ExperienceRenderer: React.FC<{ items: Experience[] }> = ({ items }) => (
  <section className="py-16 max-w-4xl mx-auto px-6">
    <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
      <Icons.Work className="text-primary" /> Experience
    </h2>
    <div className="space-y-8 border-l-2 border-gray-200 ml-3 pl-8 relative">
      {(items || []).map((exp) => (
        <div key={exp.id || Math.random()} className="relative">
          <div className="absolute -left-[41px] top-1 w-5 h-5 bg-white border-4 border-primary rounded-full" />
          <h3 className="text-xl font-semibold text-gray-900">{String(exp.role || '')}</h3>
          <div className="flex justify-between items-baseline mb-2">
            <span className="text-primary font-medium">{String(exp.company || '')}</span>
            <span className="text-sm text-gray-500">{String(exp.startDate || '')} - {String(exp.endDate || '')}</span>
          </div>
          <p className="text-gray-600 whitespace-pre-line">{String(exp.description || '')}</p>
        </div>
      ))}
    </div>
  </section>
);

export const ProjectsRenderer: React.FC<{ items: Project[] }> = ({ items }) => (
  <section className="py-16 bg-gray-50">
    <div className="max-w-4xl mx-auto px-6">
      <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
        <Icons.Code className="text-primary" /> Projects
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {(items || []).map((proj) => (
          <div key={proj.id || Math.random()} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden border border-gray-100 flex flex-col">
             {proj.imageUrl ? (
               <img src={proj.imageUrl} alt={String(proj.title || '')} className="w-full h-48 object-cover" />
             ) : (
               <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-400">No Image</div>
             )}
             <div className="p-6 flex flex-col flex-1">
               <h3 className="text-lg font-bold mb-2">{String(proj.title || '')}</h3>
               <p className="text-gray-600 text-sm mb-4 flex-1">{String(proj.description || '')}</p>
               <div className="flex flex-wrap gap-2 mb-4">
                 {(proj.tags || []).map(t => (
                   <span key={String(t)} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-md">{String(t)}</span>
                 ))}
               </div>
               <div className="flex gap-4 text-sm font-medium">
                 {proj.repoUrl && <a href={proj.repoUrl} className="text-gray-600 hover:text-primary">Code</a>}
                 {proj.demoUrl && <a href={proj.demoUrl} className="text-primary hover:underline">Live Demo</a>}
               </div>
             </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export const SkillsRenderer: React.FC<{ items: Skill[] }> = ({ items }) => (
  <section className="py-16 max-w-4xl mx-auto px-6">
    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
      <Icons.Code className="text-primary" /> Skills
    </h2>
    <div className="flex flex-wrap gap-4">
      {(items || []).map((skill, idx) => (
        <div key={idx} className="bg-white border border-gray-200 px-4 py-2 rounded-lg shadow-sm flex items-center gap-2">
           <span className="font-medium text-gray-800">{String(skill.name || '')}</span>
           {/* Simple dot indicator for level */}
           <div className="flex gap-0.5">
             {[...Array(5)].map((_, i) => (
               <div key={i} className={`w-1.5 h-1.5 rounded-full ${i < Math.round((skill.level || 0) / 20) ? 'bg-primary' : 'bg-gray-200'}`} />
             ))}
           </div>
        </div>
      ))}
    </div>
  </section>
);

export const EducationRenderer: React.FC<{ items: Education[] }> = ({ items }) => (
  <section className="py-16 bg-gray-50">
    <div className="max-w-4xl mx-auto px-6">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Icons.School className="text-primary" /> Education
      </h2>
      <div className="space-y-4">
        {(items || []).map(edu => (
          <div key={edu.id || Math.random()} className="flex flex-col md:flex-row justify-between md:items-center bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
            <div>
              <h3 className="font-bold text-gray-900">{String(edu.institution || '')}</h3>
              <p className="text-gray-600">{String(edu.degree || '')}</p>
            </div>
            <span className="text-primary font-medium text-sm mt-2 md:mt-0">{String(edu.year || '')}</span>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export const ContactRenderer: React.FC<{ data: TextSection['content'] }> = ({ data }) => (
  <section className="py-20 max-w-4xl mx-auto px-6 text-center">
    <h2 className="text-3xl font-bold mb-6">Get In Touch</h2>
    <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">{String(data.text || '')}</p>
    {data.email && (
      <a href={`mailto:${data.email}`} className="inline-block px-8 py-3 bg-primary text-white rounded-lg font-medium shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all">
        Send Email
      </a>
    )}
  </section>
);