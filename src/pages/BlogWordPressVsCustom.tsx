import { Link } from "react-router-dom";
import { SEOHead } from "@/components/seo/SEOHead";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Clock, User, ChevronRight, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import { RelatedArticles } from "@/components/blog/RelatedArticles";
import { RelatedServices, servicesByCategory } from "@/components/blog/RelatedServices";
import { FAQSchema } from "@/components/seo/StructuredData";

const cities = [
  { name: "Poznań", path: "/uslugi/strony-internetowe/poznan", active: true },
  { name: "Warszawa", path: "/uslugi/strony-internetowe/warszawa", active: true },
  { name: "Kraków", path: "/uslugi/strony-internetowe/krakow", active: true },
  { name: "Wrocław", path: "/uslugi/strony-internetowe/wroclaw", active: true },
  { name: "Gdańsk", path: "/uslugi/strony-internetowe/gdansk", active: true },
  { name: "Łódź", path: "/uslugi/strony-internetowe/lodz", active: true },
  { name: "Katowice", path: "/uslugi/strony-internetowe/katowice", active: true },
  { name: "Szczecin", path: "/uslugi/strony-internetowe/szczecin", active: true },
  { name: "Lublin", path: "/uslugi/strony-internetowe/lublin", active: true },
  { name: "Bydgoszcz", path: "/uslugi/strony-internetowe/bydgoszcz", active: true },
  { name: "Białystok", path: "/uslugi/strony-internetowe/bialystok", active: false },
  { name: "Rzeszów", path: "/uslugi/strony-internetowe/rzeszow", active: false },
];

const faqItems = [
  {
    question: "Czy WordPress nadaje się do pozycjonowania?",
    answer: "Tak. Sprawdź, czy redaktor może zmieniać tytuły i opisy, czy roboty widzą treść oraz czy mapa witryny zawiera właściwe adresy. Przetestuj też stronę na telefonie po dodaniu zdjęć i formularzy.",
  },
  {
    question: "Czy mogę mieć własny projekt graficzny na WordPressie?",
    answer: "Tak. Grafik może zaprojektować widoki, a programista wdrożyć je jako motyw i bloki do edycji. Poproś o demonstrację dodawania nowej realizacji bez pomocy programisty.",
  },
  {
    question: "Kiedy warto zamówić osobną aplikację?",
    answer: "Rozważ ją, gdy kilku użytkowników pracuje nad jednym zamówieniem, widzi różne ceny i musi przejść przez etapy akceptacji. Poproś wykonawcę o pokazanie całego procesu na przykładowym zamówieniu.",
  },
  {
    question: "Czy można połączyć WordPress z własnym kodem?",
    answer: "Tak. Opisy produktów i poradniki mogą zostać w WordPressie, a osobny moduł może obliczać wycenę i przekazywać ją do CRM. Ustal, kto odpowiada za wymianę danych po aktualizacjach.",
  },
  {
    question: "Jak przenieść stronę bez utraty dotychczasowych odnośników?",
    answer: "Zapisz stare adresy, zachowaj je tam, gdzie to możliwe, i dopasuj przekierowania 301 do nowych odpowiedników. Po uruchomieniu sprawdź najczęściej odwiedzane strony, formularze i raport indeksowania w Search Console.",
  },
  {
    question: "Co wpływa na termin wdrożenia?",
    answer: "Poproś o harmonogram z datą dostarczenia treści, prezentacji prototypu, testów integracji i odbioru. Przy migracji sklepu dolicz próbne przeniesienie katalogu i sprawdzenie zamówień.",
  },
];

const BlogWordPressVsCustom = () => {
  return (
    <>
      <SEOHead
        title="WordPress vs Strona na Zamówienie — Co Wybrać dla Firmy?"
        description="WordPress czy strona na zamówienie? Porównanie kosztów, czasu, wydajności i SEO. Kiedy wybrać WordPress, a kiedy dedykowaną stronę — wycena i porady"
        ogType="article"
        canonical="https://www.fotz-studio.pl/blog/wordpress-vs-strona-na-zamowienie"
        keywords="WordPress vs strona na zamówienie, WordPress czy własna strona, koszt WordPress, jak wybrać platformę"
        schemaJson={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": "WordPress vs strona na zamówienie — co wybrać dla firmy w 2026?",
            "description": "Kompleksowe porównanie WordPress i dedykowanej strony: koszty, wydajność, SEO, czas wdrożenia",
            "author": {
              "@type": "Organization",
              "name": "FOTZ"
            },
            "publisher": {
              "@type": "Organization",
              "name": "FOTZ",
              "logo": {
                "@type": "ImageObject",
                "url": "https://www.fotz-studio.pl/logo-fotz.jpg"
              }
            },
            "datePublished": "2026-04-11",
            "dateModified": "2026-12-29"
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Strona główna", "item": "https://www.fotz-studio.pl" },
              { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://www.fotz-studio.pl/blog" },
              { "@type": "ListItem", "position": 3, "name": "WordPress vs strona na zamówienie" }
            ]
          }
        ]}
      />

      <FAQSchema items={faqItems} />
      <Layout>
        {/* Breadcrumb */}
        <section className="pt-32 pb-4 bg-background">
          <div className="container mx-auto px-4">
            <nav className="flex items-center gap-2 text-sm text-muted-foreground">
              <Link to="/" className="hover:text-primary transition-colors">Strona główna</Link>
              <ChevronRight className="h-4 w-4" />
              <Link to="/blog" className="hover:text-primary transition-colors">Blog</Link>
              <ChevronRight className="h-4 w-4" />
              <span className="text-foreground">WordPress vs strona na zamówienie</span>
            </nav>
          </div>
        </section>

        {/* Article Header */}
        <article className="pb-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
              >
                <Link to="/blog" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6">
                  <ArrowLeft className="h-4 w-4" />
                  Wróć do bloga
                </Link>
                
                <span className="inline-block text-sm font-medium text-primary uppercase tracking-wider mb-4">
                  Strony internetowe
                </span>
                
                <h1 className="text-3xl md:text-5xl font-heading font-bold mb-6">
                  WordPress vs strona na zamówienie — co wybrać dla firmy w 2026?
                </h1>
                
                <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground mb-8">
                  <span className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Zespół FOTZ
                  </span>
                  <span className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    11 kwietnia 2026
                  </span>
                  <span className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    4 min czytania
                  </span>
                </div>

                <div className="aspect-video rounded-2xl overflow-hidden mb-8">
                  <img loading="lazy" 
                    src="/work/fotz-work-1200.webp"
                    alt="Praca przy komputerze — zdjęcie z sesji FOTZ"
                    className="w-full h-full object-cover"
                  />
                </div>
              </motion.div>

              {/* Article Content */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="prose prose-lg prose-invert max-w-none"
              >
                <p className="lead text-xl text-muted-foreground mb-8">
                  Stronę na zamówienie można zbudować także na WordPressie. Przy wyborze technologii zacznij od jednego zadania, które klient ma wykonać w serwisie. Zobacz, jak zmienia się wycena w zależności od tego, czy wysyła zapytanie, czy sam konfiguruje produkt i oblicza cenę.
                </p>

                <h2 className="text-2xl md:text-3xl font-heading font-bold mt-12 mb-6">
                  Kiedy wystarczy WordPress?
                </h2>
                <p className="text-muted-foreground mb-6">
                  Producent bram pokazuje modele, zdjęcia montaży oraz formularz wyceny. Handlowiec oddzwania, ustala wymiary i przygotowuje ofertę. W takim projekcie zespół może w WordPressie sam dodawać realizacje, podmieniać zdjęcia i aktualizować opisy.
                </p>
                <p className="text-muted-foreground mb-6">
                  Przed odbiorem poproś osobę z działu sprzedaży o dodanie modelu i wysłanie testowego zapytania. Sprawdźcie, czy w wiadomości widać wybrany model i skąd przyszedł klient. Ustalcie też, kto będzie aktualizować wtyczki oraz sprawdzać działanie formularza.
                </p>
                <h2 className="text-2xl md:text-3xl font-heading font-bold mt-12 mb-6">
                  Kiedy przydaje się dedykowany kod?
                </h2>
                <p className="text-muted-foreground mb-6">
                  Ten sam producent chce teraz pokazać cenę od razu. Napęd zależy od ciężaru bramy, część kolorów wydłuża termin, a rabat zależy od umowy z dealerem. Najpierw rozpisz reguły i wyjątki na kilku prawdziwych zamówieniach. Sprawdź, które z nich obsłuży gotowy moduł.
                </p>
                <p className="text-muted-foreground mb-6">
                  Jeśli potrzebujesz własnego konfiguratora, możesz zostawić katalog w WordPressie. Porównaj koszt takiego połączenia z budową osobnej aplikacji. W obu ofertach uwzględnij testy po zmianie cennika oraz sposób obsługi zapytań podczas przerwy w działaniu systemu sprzedaży.
                </p>
                <h2 className="text-2xl md:text-3xl font-heading font-bold mt-12 mb-6">
                  Co porównać w ofertach wykonawców?
                </h2>
                <div className="overflow-x-auto mb-8">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-4 px-4 font-semibold">Aspekt</th>
                        <th className="text-left py-4 px-4 font-semibold">WordPress</th>
                        <th className="text-left py-4 px-4 font-semibold">Dedykowana aplikacja</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-border/50">
                        <th scope="row" className="py-4 px-4 text-left font-semibold">Edycja</th>
                        <td className="py-4 px-4 text-muted-foreground">Utworzenie i edycja modelu w panelu</td>
                        <td className="py-4 px-4 text-muted-foreground">Panel dla wybranych ról lub integracja z CMS</td>
                      </tr>
                      <tr className="border-b border-border/50">
                        <th scope="row" className="py-4 px-4 text-left font-semibold">Wycena produktu</th>
                        <td className="py-4 px-4 text-muted-foreground">Formularz i kontakt z handlowcem</td>
                        <td className="py-4 px-4 text-muted-foreground">Reguły cenowe, rabaty i testy wyjątków</td>
                      </tr>
                      <tr className="border-b border-border/50">
                        <th scope="row" className="py-4 px-4 text-left font-semibold">Termin</th>
                        <td className="py-4 px-4 text-muted-foreground">Projekt, treść, konfiguracja i odbiór</td>
                        <td className="py-4 px-4 text-muted-foreground">Dodatkowo prototyp oraz testy wymiany danych</td>
                      </tr>
                      <tr className="border-b border-border/50">
                        <th scope="row" className="py-4 px-4 text-left font-semibold">Utrzymanie</th>
                        <td className="py-4 px-4 text-muted-foreground">Hosting, licencje, kopie i aktualizacje</td>
                        <td className="py-4 px-4 text-muted-foreground">Infrastruktura, monitoring, aktualizacje i serwis</td>
                      </tr>
                      <tr className="border-b border-border/50">
                        <th scope="row" className="py-4 px-4 text-left font-semibold">Zmiana wykonawcy</th>
                        <td className="py-4 px-4 text-muted-foreground">Dostęp do panelu, plików i licencji</td>
                        <td className="py-4 px-4 text-muted-foreground">Repozytorium, dokumentacja i instrukcja wdrożenia</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <h2 className="text-2xl md:text-3xl font-heading font-bold mt-12 mb-6">
                  Ile kosztuje strona przez trzy lata?
                </h2>
                <p className="text-muted-foreground mb-6">
                  Załóżmy, że obie oferty obejmują ten sam zakres. W pierwszej płacisz 4 000 zł za uruchomienie strony na WordPressie i 400 zł miesięcznie za utrzymanie. W drugiej dedykowane wdrożenie kosztuje 12 000 zł, a obsługa 300 zł miesięcznie. To przykładowe kwoty do obliczeń.
                </p>
                <p className="text-muted-foreground mb-6">
                  Po 36 miesiącach wydasz odpowiednio <strong>18 400 zł</strong> i <strong>22 800 zł</strong>. Przy stałych kosztach różnica 8 000 zł na starcie wyrówna się po 80 miesiącach. Jeśli konfigurator oszczędza czas handlowca, sprawdź na kilku zamówieniach, ile minut zajmowała wycena przed zmianą i po niej.
                </p>
                <p className="text-muted-foreground mb-6">
                  Zobacz, <a href="https://fotz.pl/strony-internetowe/ile-kosztuje-strona-internetowa/" className="text-primary hover:underline">ile kosztuje strona internetowa</a>. W zapytaniu poproś o osobne kwoty za wdrożenie, opiekę i zmianę reguł wyceny po roku.
                </p>

                {/* FAQ Section */}
                <h2 className="text-2xl md:text-3xl font-heading font-bold mt-12 mb-6">
                  Najczęściej zadawane pytania
                </h2>

                <div className="space-y-6 mb-12">
                  {faqItems.map(({ question, answer }) => (
                    <div className="p-6 bg-card rounded-xl border border-border/50" key={question}>
                      <h3 className="text-lg font-semibold mb-2">{question}</h3>
                      <p className="text-muted-foreground">{answer}</p>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Cities Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-16 p-8 bg-card rounded-2xl border border-border/50"
              >
                <div className="flex items-center gap-3 mb-6">
                  <MapPin className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-heading font-bold">
                    Tworzenie stron internetowych w całej Polsce
                  </h2>
                </div>
                <p className="text-muted-foreground mb-6">
                  Zobacz ofertę <Link to="/uslugi/strony-internetowe" className="text-primary hover:underline">tworzenia stron internetowych</Link> w Twoim mieście.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {cities.map((city) => (
                    city.active ? (
                      <Link
                        key={city.name}
                        to={city.path}
                        className="block p-3 bg-background border border-border/50 rounded-lg text-center hover:border-primary/50 hover:bg-primary/5 transition-all"
                      >
                        <span className="font-medium text-sm">{city.name}</span>
                      </Link>
                    ) : (
                      <div
                        key={city.name}
                        className="block p-3 bg-background/50 border border-border/30 rounded-lg text-center opacity-50"
                      >
                        <span className="font-medium text-sm text-muted-foreground">{city.name}</span>
                      </div>
                    )
                  ))}
                </div>
              </motion.div>

              {/* Related Services */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-8 p-8 bg-muted/30 rounded-2xl"
              >
                <h3 className="text-xl font-heading font-bold mb-4">Powiązane usługi</h3>
                <div className="grid sm:grid-cols-3 gap-4">
                  <Link to="/uslugi/strony-internetowe" className="p-4 bg-card rounded-xl border border-border/50 hover:border-primary/50 transition-all">
                    <h4 className="font-semibold mb-2">Strony internetowe</h4>
                    <p className="text-sm text-muted-foreground">Profesjonalne strony www dla firm</p>
                  </Link>
                  <Link to="/cennik" className="p-4 bg-card rounded-xl border border-border/50 hover:border-primary/50 transition-all">
                    <h4 className="font-semibold mb-2">Cennik</h4>
                    <p className="text-sm text-muted-foreground">Przejrzyste ceny tworzenia stron</p>
                  </Link>
                  <Link to="/seo/pozycjonowanie" className="p-4 bg-card rounded-xl border border-border/50 hover:border-primary/50 transition-all">
                    <h4 className="font-semibold mb-2">Pozycjonowanie SEO</h4>
                    <p className="text-sm text-muted-foreground">Zwiększ widoczność w Google</p>
                  </Link>
                </div>
              </motion.div>

              {/* CTA */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-12 p-8 md:p-12 rounded-2xl bg-gradient-to-r from-[#75143F]/20 to-[#0F3053]/20 border border-primary/20 text-center"
              >
                <h2 className="text-2xl md:text-3xl font-heading font-bold mb-4">
                  Potrzebujesz bezpłatnej konsultacji?
                </h2>
                <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                  Skontaktuj się z Fotz Studio. Doradzimy Ci, czy WordPress czy strona na zamówienie będzie lepszym rozwiązaniem dla Twojej firmy.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button asChild size="lg" className="bg-gradient-to-r from-[#75143F] to-[#0F3053] hover:opacity-90">
                    <Link to="/kontakt">
                      Bezpłatna konsultacja
                      <ChevronRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link to="/realizacje">
                      Zobacz realizacje
                    </Link>
                  </Button>
                </div>
              </motion.div>
            </div>
          </div>
        </article>

        {/* Related Services */}
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <RelatedServices services={servicesByCategory.websites} />
          </div>
        </div>

        {/* Related Articles */}
        <RelatedArticles currentArticleId="wordpress-vs-strona-na-zamowienie" />
      </Layout>
    </>
  );
};

export default BlogWordPressVsCustom;
