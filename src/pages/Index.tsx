import { Layout } from "@/components/layout/Layout";
import { ServicePaths } from "@/components/sections/ServicePaths";
import { KlagemConfigurator } from "@/components/sections/KlagemConfigurator";
import { InstagramProjects } from "@/components/sections/InstagramProjects";
import { HeroV3 } from "@/components/sections/HeroV3";
import { ClientMarqueeV3 } from "@/components/sections/ClientMarqueeV3";
import { ProcessV3 } from "@/components/sections/ProcessV3";
import { SEOHead } from "@/components/seo/SEOHead";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { LocalBusinessSchema, OrganizationSchema } from "@/components/seo/StructuredData";

// The page itself is code-split in App. Keep its sections in one hydration
// boundary so their existing HTML also survives early context updates.
import { FeaturedFilms } from "@/components/sections/FeaturedFilms";
import { Services } from "@/components/sections/Services";
import { CaseStudies } from "@/components/sections/CaseStudies";
import { OfficeGallery } from "@/components/sections/OfficeGallery";
import { HomeFAQ } from "@/components/sections/HomeFAQ";
import { NewsletterSection } from "@/components/sections/NewsletterSection";
import { FinalCTA } from "@/components/sections/FinalCTA";

const Index = () => {
  return (
    <>
      <SEOHead
        title="Agencja Marketingowa Poznań — SEO, WWW i Reklamy"
        description="Fotz Studio — agencja marketingowa z Poznania. Strony internetowe, SEO, Google Ads, social media, produkcja wideo. Kompleksowa obsługa marki premium."
        keywords="agencja marketingowa, marketing Poznań, strony internetowe Poznań, social media, kampanie reklamowe, lead generation, marketing premium"
        canonical="https://www.fotz-studio.pl"
      >
      </SEOHead>
      <LocalBusinessSchema />
      <OrganizationSchema />
      <Layout workPlacement="manual">
        <HeroV3 />
        <section aria-labelledby="fotz-showreel-title" className="container mx-auto px-5 pt-10 md:pt-16">
          <div className="mx-auto max-w-6xl">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="fotz-showreel-title" className="text-3xl font-semibold tracking-tight md:text-5xl">Showreel 2026</h2>
              <a className="text-sm underline underline-offset-4" href="https://youtu.be/64CHN_bLkSs" target="_blank" rel="noopener noreferrer">Obejrzyj na YouTube ↗</a>
            </div>
            <video
              className="block aspect-video w-full rounded-2xl bg-black"
              width={1920} height={1080} playsInline controls preload="none"
              aria-label="FOTZ Studio – 76 sekund realizacji filmowych, stron WWW i kampanii"
              poster="https://fotz.pl/wp-content/plugins/fotz-showreel-2026/kadr.jpg"
              src="https://fotz.pl/wp-content/uploads/2026/12/fotz-showreel-2026.mp4"
            >
              <a href="https://youtu.be/64CHN_bLkSs">Obejrzyj showreel FOTZ Studio na YouTube</a>
            </video>
          </div>
        </section>
        <InstagramProjects compact title="Nasze realizacje. Zobacz je w ruchu." />
        <ServicePaths />
        <ClientMarqueeV3 />
        <FeaturedFilms />
        <KlagemConfigurator />
        <Services />
        <CaseStudies />
        <ProcessV3 />
        <SelectedWork />
        <OfficeGallery compact />
        <HomeFAQ />
        <NewsletterSection />
        <FinalCTA />

      </Layout>
    </>
  );
};

export default Index;
