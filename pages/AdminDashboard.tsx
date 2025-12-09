import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { getPortfolioData, updatePortfolioData, uploadImage } from '../services/dataService';
import { PortfolioData, Section, SectionType, SocialLink } from '../types';
import { Icons } from '../components/common/Icons';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'theme' | 'seo' | 'socials'>('content');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const pData = await getPortfolioData();
    setData(pData);
  };

  const handleSave = async () => {
    if (!data) return;
    setLoading(true);
    await updatePortfolioData(data);
    setLoading(false);
    alert('Changes saved!');
  };

  const handleLogout = () => {
    signOut(auth);
    navigate('/login');
  };

  if (!data) return <div className="p-10">Loading Admin...</div>;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Admin Header */}
      <header className="bg-white shadow px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <h1 className="text-xl font-bold text-gray-800">Portfolio Builder</h1>
        <div className="flex gap-4">
          <button onClick={() => window.open('/', '_blank')} className="text-blue-600 hover:underline flex items-center gap-1">
            <Icons.Globe size={16} /> View Site
          </button>
          <button onClick={handleSave} disabled={loading} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 flex items-center gap-2">
            <Icons.Save size={16} /> {loading ? 'Saving...' : 'Save Changes'}
          </button>
          <button onClick={handleLogout} className="text-gray-500 hover:text-red-500">
            <Icons.Logout size={20} />
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r p-4 overflow-y-auto hidden md:block">
          <nav className="space-y-2">
            <button onClick={() => setActiveTab('content')} className={`w-full text-left px-4 py-2 rounded ${activeTab === 'content' ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
              Sections & Content
            </button>
            <button onClick={() => setActiveTab('socials')} className={`w-full text-left px-4 py-2 rounded ${activeTab === 'socials' ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
              Social Links
            </button>
            <button onClick={() => setActiveTab('theme')} className={`w-full text-left px-4 py-2 rounded ${activeTab === 'theme' ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
              Theme & Colors
            </button>
            <button onClick={() => setActiveTab('seo')} className={`w-full text-left px-4 py-2 rounded ${activeTab === 'seo' ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
              SEO & Metadata
            </button>
          </nav>
        </aside>

        {/* Main Editor Area */}
        <main className="flex-1 p-6 overflow-y-auto">
          {activeTab === 'content' && <ContentEditor data={data} onChange={setData} />}
          {activeTab === 'socials' && <SocialsEditor data={data} onChange={setData} />}
          {activeTab === 'theme' && <ThemeEditor data={data} onChange={setData} />}
          {activeTab === 'seo' && <SEOEditor data={data} onChange={setData} />}
        </main>
      </div>
    </div>
  );
};

// Sub-components

const ContentEditor: React.FC<{ data: PortfolioData; onChange: (d: PortfolioData) => void }> = ({ data, onChange }) => {
  // Use a sorted copy for display to avoid mutating the state directly in render
  const sortedSections = [...data.sections].sort((a, b) => a.order - b.order);

  const moveSection = (id: string, direction: 'up' | 'down') => {
    const currentIndex = sortedSections.findIndex(s => s.id === id);
    if (currentIndex === -1) return;
    if (direction === 'up' && currentIndex === 0) return;
    if (direction === 'down' && currentIndex === sortedSections.length - 1) return;

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    const currentSection = sortedSections[currentIndex];
    const targetSection = sortedSections[targetIndex];

    // Swap orders in the full dataset
    const newSections = data.sections.map(s => {
      if (s.id === currentSection.id) return { ...s, order: targetSection.order };
      if (s.id === targetSection.id) return { ...s, order: currentSection.order };
      return s;
    });

    onChange({ ...data, sections: newSections });
  };

  const toggleVisibility = (id: string) => {
    const newSections = data.sections.map(s => 
      s.id === id ? { ...s, isVisible: !s.isVisible } : s
    );
    onChange({ ...data, sections: newSections });
  };

  const deleteSection = (id: string) => {
    if (!window.confirm("Are you sure you want to delete this section?")) return;
    const newSections = data.sections.filter(s => s.id !== id);
    onChange({ ...data, sections: newSections });
  };

  const addSection = (type: SectionType) => {
    const maxOrder = data.sections.reduce((max, s) => Math.max(max, s.order), -1);
    const newSection: Section = {
      id: `${type}-${Date.now()}`,
      type,
      title: type.charAt(0).toUpperCase() + type.slice(1),
      isVisible: true,
      order: maxOrder + 1,
      content: {},
      items: []
    } as any;

    // Defaults
    if (type === SectionType.HERO) {
      (newSection as any).content = { greeting: 'Hi there', fullName: 'Name', tagline: 'Role' };
    } else if (type === SectionType.ABOUT || type === SectionType.CONTACT) {
      (newSection as any).content = { text: 'Edit this text...' };
    } else {
      (newSection as any).items = [];
    }

    onChange({ ...data, sections: [...data.sections, newSection] });
  };

  const updateSectionContent = (id: string, newContent: any) => {
      const newSections = data.sections.map(s => {
        if (s.id !== id) return s;
        // Deep clone to avoid mutation
        const section = JSON.parse(JSON.stringify(s));
        if ('items' in section) {
            section.items = newContent;
        } else {
            section.content = { ...section.content, ...newContent };
        }
        return section;
      });
      onChange({ ...data, sections: newSections });
  };

  const handleImageUpload = async (file: File, sectionId: string, field: string) => {
      try {
          const url = await uploadImage(file, `portfolio/${Date.now()}_${file.name}`);
          const newSections = data.sections.map(s => {
            if (s.id !== sectionId) return s;
            const section = JSON.parse(JSON.stringify(s));
            if (section.content) section.content[field] = url;
            return section;
          });
          onChange({ ...data, sections: newSections });
      } catch (e) {
          console.error(e);
          alert("Upload failed");
      }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-20">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Sections</h2>
        <div className="flex gap-2">
            <button onClick={() => addSection(SectionType.ABOUT)} className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200">+ Text</button>
            <button onClick={() => addSection(SectionType.EXPERIENCE)} className="px-3 py-1 bg-purple-100 text-purple-700 rounded text-sm hover:bg-purple-200">+ List</button>
            <button onClick={() => addSection(SectionType.HERO)} className="px-3 py-1 bg-orange-100 text-orange-700 rounded text-sm hover:bg-orange-200">+ Hero</button>
        </div>
      </div>

      {sortedSections.map((section, index) => (
        <div key={section.id} className="bg-white rounded-lg border shadow-sm p-4">
          <div className="flex justify-between items-center mb-4 border-b pb-2">
            <div className="flex items-center gap-2">
              <span className="text-gray-400 font-mono text-sm">#{index + 1}</span>
              <input 
                 className="font-bold text-lg uppercase text-gray-700 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 outline-none w-48" 
                 value={section.title}
                 onChange={(e) => {
                     const updated = data.sections.map(s => s.id === section.id ? {...s, title: e.target.value} : s);
                     onChange({...data, sections: updated});
                 }}
              />
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">{section.type}</span>
            </div>
            <div className="flex gap-2">
                <button onClick={() => moveSection(section.id, 'up')} disabled={index === 0} className="p-1 hover:bg-gray-100 rounded disabled:opacity-30"><Icons.Up size={18}/></button>
                <button onClick={() => moveSection(section.id, 'down')} disabled={index === sortedSections.length - 1} className="p-1 hover:bg-gray-100 rounded disabled:opacity-30"><Icons.Down size={18}/></button>
                <button onClick={() => toggleVisibility(section.id)} className={`px-2 py-1 text-xs rounded font-medium ${section.isVisible ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {section.isVisible ? 'Visible' : 'Hidden'}
                </button>
                <button onClick={() => deleteSection(section.id)} className="p-1 text-red-500 hover:bg-red-50 rounded"><Icons.Delete size={18}/></button>
            </div>
          </div>
          
          <div className="space-y-4">
             {section.type === SectionType.HERO && (
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <label className="text-xs font-semibold text-gray-500">Greeting</label>
                        <input type="text" className="w-full border p-2 rounded" value={(section as any).content.greeting || ''} onChange={(e) => updateSectionContent(section.id, { greeting: e.target.value })} />
                     </div>
                     <div className="space-y-2">
                        <label className="text-xs font-semibold text-gray-500">Full Name</label>
                        <input type="text" className="w-full border p-2 rounded" value={(section as any).content.fullName || ''} onChange={(e) => updateSectionContent(section.id, { fullName: e.target.value })} />
                     </div>
                     <div className="space-y-2 md:col-span-2">
                        <label className="text-xs font-semibold text-gray-500">Tagline</label>
                        <input type="text" className="w-full border p-2 rounded" value={(section as any).content.tagline || ''} onChange={(e) => updateSectionContent(section.id, { tagline: e.target.value })} />
                     </div>
                     <div className="space-y-2 md:col-span-2">
                        <label className="text-xs font-semibold text-gray-500">Resume URL</label>
                        <input type="text" className="w-full border p-2 rounded" value={(section as any).content.resumeUrl || ''} onChange={(e) => updateSectionContent(section.id, { resumeUrl: e.target.value })} />
                     </div>
                     <div className="flex items-center gap-4 md:col-span-2 border p-3 rounded bg-gray-50">
                        {(section as any).content.avatarUrl ? (
                          <img src={(section as any).content.avatarUrl} alt="Avatar" className="w-12 h-12 rounded-full object-cover"/>
                        ) : <div className="w-12 h-12 bg-gray-200 rounded-full"/>}
                        <div className="flex-1">
                          <label className="text-sm font-medium">Profile Photo</label>
                          <input type="file" className="text-sm mt-1" onChange={(e) => e.target.files && handleImageUpload(e.target.files[0], section.id, 'avatarUrl')} />
                        </div>
                     </div>
                 </div>
             )}
             
             {(section.type === SectionType.ABOUT || section.type === SectionType.CONTACT) && (
                 <div>
                    <label className="text-xs font-semibold text-gray-500 block mb-1">Text Content</label>
                    <textarea className="w-full border p-2 rounded h-32 text-sm" value={(section as any).content.text || ''} onChange={(e) => updateSectionContent(section.id, { text: e.target.value })} />
                    {section.type === SectionType.CONTACT && (
                       <div className="mt-2">
                          <label className="text-xs font-semibold text-gray-500 block mb-1">Email Address</label>
                          <input type="email" className="w-full border p-2 rounded" value={(section as any).content.email || ''} onChange={(e) => updateSectionContent(section.id, { email: e.target.value })} />
                       </div>
                    )}
                 </div>
             )}

             {['experience', 'projects', 'education', 'skills'].includes(section.type) && (
                 <div className="bg-gray-50 p-4 rounded border">
                     <div className="flex justify-between items-center mb-2">
                        <h4 className="text-sm font-bold text-gray-600">Items (JSON Editor)</h4>
                        <span className="text-xs text-gray-500">Edit raw JSON for list items</span>
                     </div>
                     <textarea 
                        className="w-full h-48 font-mono text-xs border p-2 rounded"
                        value={JSON.stringify((section as any).items || [], null, 2)}
                        onChange={(e) => {
                            try {
                                const parsed = JSON.parse(e.target.value);
                                updateSectionContent(section.id, parsed);
                            } catch(e) {}
                        }}
                     />
                 </div>
             )}
          </div>
        </div>
      ))}
    </div>
  );
};

const SocialsEditor: React.FC<{ data: PortfolioData; onChange: (d: PortfolioData) => void }> = ({ data, onChange }) => {
    const addSocial = () => {
        const newSocial: SocialLink = { platform: 'New', url: 'https://', icon: 'Globe' };
        onChange({ ...data, socials: [...data.socials, newSocial] });
    };

    const updateSocial = (index: number, field: keyof SocialLink, value: string) => {
        const newSocials = [...data.socials];
        newSocials[index] = { ...newSocials[index], [field]: value };
        onChange({ ...data, socials: newSocials });
    };

    const removeSocial = (index: number) => {
        onChange({ ...data, socials: data.socials.filter((_, i) => i !== index) });
    };

    return (
        <div className="bg-white p-6 rounded shadow max-w-2xl mx-auto">
            <div className="flex justify-between mb-4">
                <h2 className="text-xl font-bold">Social Links</h2>
                <button onClick={addSocial} className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">+ Add Link</button>
            </div>
            <div className="space-y-3">
                {data.socials.map((social, idx) => (
                    <div key={idx} className="flex gap-2 items-center border p-2 rounded">
                        <select 
                          className="border p-2 rounded w-32"
                          value={social.icon} 
                          onChange={(e) => updateSocial(idx, 'icon', e.target.value)}
                        >
                           {Object.keys(Icons).map(iconName => (
                               <option key={iconName} value={iconName}>{iconName}</option>
                           ))}
                        </select>
                        <input 
                            type="text" 
                            className="flex-1 border p-2 rounded" 
                            placeholder="URL"
                            value={social.url}
                            onChange={(e) => updateSocial(idx, 'url', e.target.value)}
                        />
                        <button onClick={() => removeSocial(idx)} className="text-red-500 p-2 hover:bg-red-50 rounded"><Icons.Delete size={18} /></button>
                    </div>
                ))}
                {data.socials.length === 0 && <p className="text-gray-500 italic">No social links added.</p>}
            </div>
        </div>
    );
};

const ThemeEditor: React.FC<{ data: PortfolioData; onChange: (d: PortfolioData) => void }> = ({ data, onChange }) => (
    <div className="bg-white p-6 rounded shadow max-w-2xl mx-auto">
        <h2 className="text-xl font-bold mb-4">Theme Configuration</h2>
        <div className="grid gap-4">
            <div>
                <label className="block text-sm font-medium mb-1">Primary Color</label>
                <div className="flex gap-2">
                    <input type="color" value={data.theme.primaryColor} onChange={(e) => onChange({...data, theme: {...data.theme, primaryColor: e.target.value}})} className="h-10 w-20 cursor-pointer"/>
                    <input type="text" value={data.theme.primaryColor} onChange={(e) => onChange({...data, theme: {...data.theme, primaryColor: e.target.value}})} className="border p-2 rounded flex-1"/>
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium mb-1">Secondary Color</label>
                <div className="flex gap-2">
                    <input type="color" value={data.theme.secondaryColor} onChange={(e) => onChange({...data, theme: {...data.theme, secondaryColor: e.target.value}})} className="h-10 w-20 cursor-pointer"/>
                    <input type="text" value={data.theme.secondaryColor} onChange={(e) => onChange({...data, theme: {...data.theme, secondaryColor: e.target.value}})} className="border p-2 rounded flex-1"/>
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium mb-1">Font Family</label>
                <select value={data.theme.fontFamily} onChange={(e) => onChange({...data, theme: {...data.theme, fontFamily: e.target.value}})} className="w-full border p-2 rounded">
                    <option value="Inter, sans-serif">Inter (Clean)</option>
                    <option value="'Times New Roman', serif">Serif (Classic)</option>
                    <option value="'Courier New', monospace">Monospace (Code)</option>
                    <option value="'Roboto', sans-serif">Roboto</option>
                    <option value="'Open Sans', sans-serif">Open Sans</option>
                </select>
            </div>
        </div>
    </div>
);

const SEOEditor: React.FC<{ data: PortfolioData; onChange: (d: PortfolioData) => void }> = ({ data, onChange }) => (
    <div className="bg-white p-6 rounded shadow max-w-2xl mx-auto">
        <h2 className="text-xl font-bold mb-4">SEO Settings</h2>
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium mb-1">Page Title</label>
                <input type="text" className="w-full border p-2 rounded" value={data.seo.title} onChange={(e) => onChange({...data, seo: {...data.seo, title: e.target.value}})} />
            </div>
            <div>
                <label className="block text-sm font-medium mb-1">Meta Description</label>
                <textarea className="w-full border p-2 rounded h-24" value={data.seo.description} onChange={(e) => onChange({...data, seo: {...data.seo, description: e.target.value}})} />
            </div>
            <div>
                <label className="block text-sm font-medium mb-1">Keywords (comma separated)</label>
                <input type="text" className="w-full border p-2 rounded" value={data.seo.keywords} onChange={(e) => onChange({...data, seo: {...data.seo, keywords: e.target.value}})} />
            </div>
            <div>
                <label className="block text-sm font-medium mb-1">OG Image URL</label>
                <input type="text" className="w-full border p-2 rounded" value={data.seo.ogImage || ''} onChange={(e) => onChange({...data, seo: {...data.seo, ogImage: e.target.value}})} />
            </div>
        </div>
    </div>
);

export default AdminDashboard;