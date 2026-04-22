import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { useEffect, useState } from 'react';
import { getNodes } from '../services/api/drupalAPI';
import { DRUPAL_BASE_URL } from '../services/api/axios.config';
import { Headphones } from 'lucide-react';
import { getIcon } from '../utils/lucideIcon';

// ─── Field configs ────────────────────────────────────────────────────────────

const ABOUT_IMAGE_FIELDS = [
  { fieldName: 'field_media_image', mode: 'media', mediaSourceField: 'field_media_image' },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const resolveImageUrl = (resolved) => {
  const uri = Array.isArray(resolved)
    ? resolved[0]?.file?.attributes?.uri?.url ?? null
    : resolved?.file?.attributes?.uri?.url ?? null;
  // In dev use proxy (/sites/...), in prod use full Drupal URL
  if (!uri) return null;
  return import.meta.env.DEV
    ? uri  // uri is already /sites/default/files/... → goes through Vite proxy
    : `${DRUPAL_BASE_URL}${uri}`;
};

const transformAboutNode = (node) => ({
  id:       node.id,
  title:    node.attributes?.title ?? '',
  body:     node.attributes?.body?.processed ?? node.attributes?.body?.value ?? '',
  icon:     node.attributes?.field_lucide_icon ?? null,
  section:  node.attributes?.field_section ?? '',
  image:    resolveImageUrl(node.field_media_image_resolved),
});

const transformFact = (node) => ({
  id:     node.id,
  title:  node.attributes?.title ?? '',
  value1: node.attributes?.field_text_1 ?? '',
  value2: node.attributes?.field_text_2 ?? '',
  icon:   node.attributes?.field_lucide_icon ?? null,
});

// ─── Component ────────────────────────────────────────────────────────────────

function AboutUs(section) {
  const [facts,        setFacts]        = useState([]);
  const [hero,         setHero]         = useState(null);
  const [visionItems,  setVisionItems]  = useState([]);
  const [whyItems,     setWhyItems]     = useState([]);
  const [hearBetter,   setHearBetter]   = useState(null);
  const [loading,      setLoading]      = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const [factsRaw, heroRaw, visionRaw, whyRaw, hearRaw] = await Promise.all([
          getNodes('facts', []),
          getNodes('about_us', ABOUT_IMAGE_FIELDS, { field_section: 'inner_page' }),
          getNodes('about_us', [],                 { field_section: 'vision_and_mission' }),
          getNodes('about_us', [],                 { field_section: 'cores_value_description' }),
          getNodes('about_us', [],                 { field_section: 'hear_better' }),
        ]);

        if (cancelled) return;

        setFacts(factsRaw.map(transformFact));
        setHero(heroRaw.length ? transformAboutNode(heroRaw[0]) : null);
        setVisionItems(visionRaw.map(transformAboutNode));
        setWhyItems(whyRaw.map(transformAboutNode));
        setHearBetter(hearRaw.length ? transformAboutNode(hearRaw[0]) : null);
      } catch (err) {
        console.error('AboutUs: failed to load', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, [section]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-pulse text-gray-400 text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">

      {/* Hero Section */}
      <section className="relative py-8 lg:py-8 bg-gradient-to-br from-[#f8f9fa] to-[#e8f5d8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="bg-[#8ac642] text-white mb-6 text-sm px-4 py-2">
                Established 2011
              </Badge>
              <h1 className="text-4xl lg:text-5xl font-bold text-[#383838] mb-6">
                {hero?.title || 'About HEAREX'}
              </h1>
              <div className="text-xl text-gray-600 leading-relaxed mb-8">
                {hero?.body
                  ? <div dangerouslySetInnerHTML={{ __html: hero.body }} />
                  : 'Your trusted partner in hearing healthcare.'}
              </div>
            </div>
            <div className="relative">
              <div className="rounded-2xl overflow-hidden shadow-2xl">
                {hero?.image && (
                  <img
                    src={hero.image}
                    alt={hero.title}
                    onError={(e) => { e.target.style.display = 'none'; }}
                    className="w-full h-96 object-cover"
                  />
                )}
              </div>
              <div className="absolute -bottom-6 -left-6 bg-[#8ac642] rounded-2xl p-6 shadow-lg">
                <div className="text-white text-center">
                  <div className="text-3xl font-bold">50,000+</div>
                  <div className="text-sm">Lives Improved</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {facts.length > 0 ? facts.map((fact) => (
              <Card key={fact.id} className="text-center p-8 border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardContent className="space-y-4">
                  <div className="w-16 h-16 bg-[#8ac642] rounded-full flex items-center justify-center mx-auto">
                    {getIcon(fact.icon, { className: 'w-8 h-8 text-white' })}
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-[#383838]">{fact.value1}{fact.value2}</div>
                    <div className="text-gray-600">{fact.title}</div>
                  </div>
                </CardContent>
              </Card>
            )) : (
              <div className="col-span-full text-center text-gray-500 py-12">
                No statistics available yet.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-16 bg-[#f8f9fa]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-[#383838] mb-4">Our Vision & Mission</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Guided by our commitment to excellence and innovation in hearing healthcare
            </p>
          </div>
          <div className="grid lg:grid-cols-2 gap-12">
            {visionItems.length > 0 ? visionItems.map((item) => (
              <Card key={item.id} className="p-8 lg:p-12 border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardContent className="space-y-6">
                  <div className="w-16 h-16 bg-[#8ac642] rounded-full flex items-center justify-center">
                    {getIcon(item.icon, { className: 'w-8 h-8 text-white' })}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-[#383838] mb-4">{item.title}</h3>
                    <div className="text-lg text-gray-600 leading-relaxed">
                      {item.body
                        ? <div dangerouslySetInnerHTML={{ __html: item.body }} />
                        : 'Our commitment to excellence in hearing healthcare.'}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )) : (
              <div className="col-span-full p-8 text-center text-gray-500">
                Vision and mission content is coming soon.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Why Choose HEAREX */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-[#383838] mb-4">Why Choose HEAREX?</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Experience the difference that expert care and advanced technology can make.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {whyItems.length > 0 ? whyItems.map((reason) => (
              <Card key={reason.id} className="p-8 border-0 shadow-lg hover:shadow-xl transition-all duration-300 group">
                <CardContent className="flex items-start space-x-6">
                  <div className="w-16 h-16 bg-[#8ac642] rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-[#7ab536] transition-colors duration-300">
                    {getIcon(reason.icon, { className: 'w-8 h-8 text-white' })}
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-xl font-semibold text-[#383838] group-hover:text-[#8ac642] transition-colors duration-300">
                      {reason.title}
                    </h3>
                    <div className="text-gray-600 leading-relaxed">
                      {reason.body
                        ? <div dangerouslySetInnerHTML={{ __html: reason.body }} />
                        : 'Expert care and advanced technology for your hearing health.'}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )) : (
              <div className="col-span-full p-8 text-center text-gray-500">
                Why choose HEAREX content is coming soon.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Hear Better, Live Better */}
      <section className="py-16 lg:py-24 bg-gradient-to-br from-[#8ac642] to-[#7ab536] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-8">
              <Headphones className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-8">
              {hearBetter?.title || 'Hear Better, Live Better'}
            </h2>
            <div className="max-w-4xl mx-auto mb-12 text-xl lg:text-2xl text-white/90 leading-relaxed">
              {hearBetter?.body
                ? <div dangerouslySetInnerHTML={{ __html: hearBetter.body }} />
                : 'Discover how improved hearing can enhance your quality of life.'}
            </div>
            <Button
              onClick={() => window.location.href = '/contact'}
              size="lg"
              className="bg-white text-[#8ac642] hover:bg-gray-50 px-8 py-6 text-lg font-medium shadow-lg hover:shadow-xl transition-all duration-300"
            >
              Start Your Journey Today
            </Button>
          </div>
        </div>
        <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full animate-pulse" />
        <div className="absolute bottom-10 right-10 w-16 h-16 bg-white/10 rounded-full animate-pulse delay-300" />
        <div className="absolute top-1/2 left-1/4 w-12 h-12 bg-white/5 rounded-full animate-pulse delay-700" />
      </section>

    </div>
  );
}

export { AboutUs };