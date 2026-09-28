import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import WorkedWithMarquee from '@/components/WorkedWithMarquee';
import ProjectsSection from '@/components/ProjectsSection';
import SkillsSection from '@/components/SkillsSection';
import EducationAndAwards from '@/components/EducationAndAwards';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: '1 0 auto' }}>
        <Hero />
        <WorkedWithMarquee />
        <ProjectsSection />
        <SkillsSection />
        <EducationAndAwards />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
