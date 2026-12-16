import { useEffect, useState } from 'react';
import { Hero } from './components/Hero';
import { Questionnaire } from './components/Questionnaire';
import { ProjectsForm } from './components/ProjectsForm';
import { Admin } from './components/Admin';
import { defaultCatalog, type Catalog, type FormMode } from './data/profileData';
import { fetchCatalog, fetchFormMode } from './lib/catalog';

export function App() {
  const [adminView, setAdminView] = useState(() => window.location.hash === '#admin');
  const [mode, setMode] = useState<FormMode>('classification');
  const [catalog, setCatalog] = useState<Catalog>(defaultCatalog);

  const refreshPublicData = () => {
    void fetchFormMode()
      .then(setMode)
      .catch(() => undefined);
    void fetchCatalog()
      .then(setCatalog)
      .catch(() => undefined);
  };

  useEffect(() => {
    refreshPublicData();
    const onHash = () => {
      const next = window.location.hash === '#admin';
      setAdminView(next);
      if (!next) refreshPublicData();
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const openAdmin = () => {
    window.location.hash = 'admin';
    setAdminView(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeAdmin = () => {
    window.location.hash = '';
    setAdminView(false);
    refreshPublicData();
  };

  if (adminView) {
    return <Admin onBack={closeAdmin} mode={mode} onModeChange={setMode} />;
  }

  return (
    <main className="min-h-screen w-full bg-black text-[#E1E0CC]">
      <Hero />
      {mode === 'projects' ? (
        <ProjectsForm
          onOpenAdmin={openAdmin}
          projects={catalog.projects}
          requirements={catalog.requirements}
        />
      ) : (
        <Questionnaire
          onOpenAdmin={openAdmin}
          classifications={catalog.classifications}
        />
      )}
    </main>
  );
}

export default App;
