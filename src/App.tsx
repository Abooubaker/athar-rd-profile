import { useEffect, useState } from 'react';
import { Hero } from './components/Hero';
import { Questionnaire } from './components/Questionnaire';
import { Admin } from './components/Admin';

export function App() {
  const [adminView, setAdminView] = useState(() => window.location.hash === '#admin');

  useEffect(() => {
    const onHash = () => setAdminView(window.location.hash === '#admin');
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
  };

  if (adminView) {
    return <Admin onBack={closeAdmin} />;
  }

  return (
    <main className="min-h-screen w-full bg-black text-[#E1E0CC]">
      <Hero />
      <Questionnaire onOpenAdmin={openAdmin} />
    </main>
  );
}

export default App;
