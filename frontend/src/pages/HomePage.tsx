import { useEffect } from 'react';
import { PageTransition } from '../components/MotionPrimitives';
import { useListingPreview } from '../layouts/MainLayout';
import { HeroSection } from '../sections/HeroSection';
import { RecentListingsSection } from '../sections/RecentListingsSection';
import { HowItWorksSection } from '../sections/HowItWorksSection';
import { FeaturesSection } from '../sections/FeaturesSection';
import { TestimonialsSection } from '../sections/TestimonialsSection';
import { CitiesAndLocalitiesSection } from '../sections/CitiesAndLocalitiesSection';
import { FinalCtaSection } from '../sections/FinalCtaSection';

export function HomePage() {
  const { openListing } = useListingPreview();

  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      document.documentElement.scrollTop = 0;
    }
  }, []);

  return (
    <PageTransition>
      <HeroSection onSelectListing={openListing} />
      <RecentListingsSection onSelectListing={openListing} />
      <HowItWorksSection />
      <FeaturesSection />
      <TestimonialsSection />
      <CitiesAndLocalitiesSection />
      <FinalCtaSection />
    </PageTransition>
  );
}
