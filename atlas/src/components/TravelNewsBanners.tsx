import React, { useState, useEffect } from 'react';
import { Newspaper, ChevronLeft, ChevronRight, ExternalLink, Sparkles, Clock, Globe, Award, ArrowUpRight, X, TrendingUp, Bookmark, Share2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface NewsBannerItem {
  id: string;
  title: string;
  subtitle: string;
  content: string;
  category: 'Breaking' | 'Guide' | 'Awards' | 'Conservation' | 'Aviation';
  badgeText: string;
  image: string;
  source: string;
  author: string;
  date: string;
  readTime: string;
  featuredLocation: string;
  relatedCategory?: string;
}

export const TRIPADVISOR_NEWS_BANNERS: NewsBannerItem[] = [
  {
    id: 'news-1',
    title: "2026 Travelers' Choice Awards: Victoria Falls Named Top Water Experience in Africa",
    subtitle: 'Over 45,000 verified TripAdvisor reviews ranked the Flight of Angels helicopter tour as the #1 bucket-list activity across Southern Africa.',
    content: "Victoria Falls has officially clinched the top award in TripAdvisor's 2026 Travelers' Choice Best of the Best Awards. Travelers praised the unmatched aerial views of 'The Smoke That Thunders', the professional safety records of local heli-operators, and seamless lodge transfer services. The Ministry of Tourism reported a 28% surge in international bookings following the announcement, with sustainable flight paths preserving the surrounding national park fauna.",
    category: 'Awards',
    badgeText: "Travelers' Choice #1 🏆",
    image: 'https://images.unsplash.com/photo-1481487196290-c152efe083f5?auto=format&fit=crop&q=80&w=1200',
    source: 'TripAdvisor Global Newsroom',
    author: 'Elena Rostova, Senior Travel Editor',
    date: 'July 22, 2026',
    readTime: '3 min read',
    featuredLocation: 'Victoria Falls',
    relatedCategory: 'Adventure'
  },
  {
    id: 'news-2',
    title: 'New Direct Air Shuttles Open Seamless Access to Hwange & Kariba Airfields',
    subtitle: 'Fastjet and regional bush air fleets introduce daily 45-minute transfers connecting Victoria Falls, Hwange National Park, and Lake Kariba.',
    content: "Travelers heading to Zimbabwe's premier wildlife and water destinations can now bypass long 5-hour overland road transfers. Regional airline operators have deployed brand new 12-seater Cessna Caravans with pressurized cabins and panoramic viewing windows. The daily air-shuttle service connects Victoria Falls International Airport directly to Manga, Libangwe, and Kariba airstrips in under 45 minutes, with eco-friendly biofuel trials launching next quarter.",
    category: 'Aviation',
    badgeText: 'Flight Network Update ✈️',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=1200',
    source: 'Africa Aviation & Tourism Log',
    author: 'Marcus Vance, Aviation Analyst',
    date: 'July 20, 2026',
    readTime: '4 min read',
    featuredLocation: 'Hwange & Kariba',
    relatedCategory: 'Safari'
  },
  {
    id: 'news-3',
    title: 'Mana Pools & Zambezi Valley Designated Zero-Emissions Conservation Zone',
    subtitle: 'Electric safari 4x4s, solar-powered luxury lodges, and silent electric river launches set a new global benchmark for eco-tourism.',
    content: "In a groundbreaking sustainability victory, the Zambezi Conservation Trust and UNESCO have officially certified Mana Pools National Park as Africa's first Zero-Emissions Safari Wilderness. Over 85% of safari vehicles now run on silent electric powertrains, allowing travelers to approach elephant herds and lion pride sightings without engine noise or exhaust fumes.",
    category: 'Conservation',
    badgeText: 'Eco-Tourism Vanguard 🌿',
    image: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=1200',
    source: 'UNESCO & Wilderness Digest',
    author: 'Dr. Tariro Chidembo, Wildlife Biologist',
    date: 'July 18, 2026',
    readTime: '5 min read',
    featuredLocation: 'Mana Pools',
    relatedCategory: 'Safari'
  },
  {
    id: 'news-4',
    title: 'Great Zimbabwe Ancient City Launches Nighttime Star & Guided Moonlight Tours',
    subtitle: 'Step back into the 11th-century Shona Kingdom under pristine dark skies with acoustic Mbira music and expert archaeology guides.',
    content: "The National Monuments of Zimbabwe has launched an exclusive after-dark cultural tour at Great Zimbabwe. Utilizing low-lux solar path lights that protect ancient dry-stone masonry, visitors are guided through the Great Enclosure while traditional Mbira master musicians perform ancient acoustic melodies under the Milky Way.",
    category: 'Guide',
    badgeText: 'Cultural Heritage Highlight 🏺',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=1200',
    source: 'Heritage & Travel Insider',
    author: 'Tendai Moyo, Cultural Historian',
    date: 'July 15, 2026',
    readTime: '3 min read',
    featuredLocation: 'Great Zimbabwe',
    relatedCategory: 'Culture'
  },
  {
    id: 'news-5',
    title: 'Top Culinary Destinations in Harare & Bulawayo for Gourmet African Dining',
    subtitle: 'Discover how Michelin-trained Zimbabwean chefs are elevating indigenous flavors, sadza varieties, and wild botanical cocktails.',
    content: "Zimbabwe's urban culinary scene is undergoing a vibrant renaissance. From high-end dining rooms in Avondale to open-air braai gardens in Bulawayo, travelers are flocking to experience modern interpretations of road-runner chicken, baobab-infused sorbets, and wild mushroom risotto paired with South African fine wines.",
    category: 'Guide',
    badgeText: 'Foodie Destination 🍽️',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=1200',
    source: 'TripAdvisor Eats & Travel',
    author: 'Chef Sibusiso Ndlovu',
    date: 'July 12, 2026',
    readTime: '4 min read',
    featuredLocation: 'Harare & Bulawayo',
    relatedCategory: 'Culture'
  }
];

export default function TravelNewsBanners({ onSelectCategory }: { onSelectCategory?: (category: string) => void }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<NewsBannerItem | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Auto-slide every 7 seconds if not paused and no modal open
  useEffect(() => {
    if (isPaused || selectedArticle) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % TRIPADVISOR_NEWS_BANNERS.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [isPaused, selectedArticle]);

  const activeBanner = TRIPADVISOR_NEWS_BANNERS[currentIndex];

  const toggleBookmark = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleShare = (id: string, title: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${title} - Read on TripAdvisor Atlas: https://ais-dev-3if2xvxalj2ojxag4k6age-552510930241.europe-west1.run.app`);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  return (
    <div className="space-y-3 font-sans text-left">
      
      {/* Banner Section Header */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Newspaper className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs md:text-sm font-extrabold text-slate-100 flex items-center gap-2">
              TripAdvisor Trending Travel News & Insights
              <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold">
                LIVE UPDATES
              </span>
            </h3>
          </div>
        </div>

        {/* Slide Counter & Pause Control */}
        <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
          <span>{currentIndex + 1} / {TRIPADVISOR_NEWS_BANNERS.length}</span>
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            {isPaused ? 'Resume' : 'Pause'}
          </button>
        </div>
      </div>

      {/* Main Feature Banner Card */}
      <div 
        className="relative bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl group cursor-pointer"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onClick={() => setSelectedArticle(activeBanner)}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeBanner.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 lg:grid-cols-12 min-h-[220px] md:min-h-[260px]"
          >
            {/* Banner Cover Image Column */}
            <div className="lg:col-span-5 relative overflow-hidden min-h-[180px] lg:min-h-full">
              <img
                src={activeBanner.image}
                alt={activeBanner.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-slate-900" />
              
              {/* Floating Badge */}
              <div className="absolute top-3 left-3 flex items-center gap-1.5">
                <span className="text-[10px] font-mono font-bold bg-amber-500 text-slate-950 px-2.5 py-1 rounded-full shadow-lg">
                  {activeBanner.badgeText}
                </span>
              </div>

              {/* Location Tag */}
              <div className="absolute bottom-3 left-3 text-[10px] font-mono bg-slate-950/80 border border-white/10 text-slate-300 px-2 py-0.5 rounded backdrop-blur">
                📍 {activeBanner.featuredLocation}
              </div>
            </div>

            {/* Banner Story Content Column */}
            <div className="lg:col-span-7 p-5 md:p-6 flex flex-col justify-between space-y-3 bg-gradient-to-b from-slate-900 to-slate-950">
              
              <div className="space-y-2">
                {/* Meta row */}
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400 font-bold">{activeBanner.source}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-slate-400">
                      <Clock className="w-3 h-3 text-slate-500" />
                      {activeBanner.readTime}
                    </span>
                  </div>
                  <span>{activeBanner.date}</span>
                </div>

                {/* Headline */}
                <h2 className="text-base md:text-lg font-sans font-extrabold text-slate-100 group-hover:text-amber-400 transition leading-snug">
                  {activeBanner.title}
                </h2>

                {/* Subtitle / Teaser */}
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {activeBanner.subtitle}
                </p>
              </div>

              {/* Bottom Actions Row */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => toggleBookmark(activeBanner.id, e)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
                    title={bookmarkedIds.includes(activeBanner.id) ? "Bookmarked" : "Bookmark article"}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${bookmarkedIds.includes(activeBanner.id) ? 'fill-amber-400 text-amber-400' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleShare(activeBanner.id, activeBanner.title, e)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer text-xs flex items-center gap-1"
                    title="Share story"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    {copiedId === activeBanner.id && <span className="text-[10px] text-emerald-400 font-mono">Copied!</span>}
                  </button>
                </div>

                <div className="flex items-center gap-1 text-xs font-bold text-amber-400 group-hover:translate-x-1 transition">
                  <span>Read Full Article</span>
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>

            </div>
          </motion.div>
        </AnimatePresence>

        {/* Carousel Prev/Next Overlay Controls */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setCurrentIndex((prev) => (prev - 1 + TRIPADVISOR_NEWS_BANNERS.length) % TRIPADVISOR_NEWS_BANNERS.length);
          }}
          className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-950/70 border border-white/10 text-white hover:bg-slate-900 transition backdrop-blur cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setCurrentIndex((prev) => (prev + 1) % TRIPADVISOR_NEWS_BANNERS.length);
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-950/70 border border-white/10 text-white hover:bg-slate-900 transition backdrop-blur cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Slide Navigation Dots / Quick Selectors */}
      <div className="flex items-center justify-center gap-1.5 pt-1">
        {TRIPADVISOR_NEWS_BANNERS.map((banner, index) => (
          <button
            key={banner.id}
            type="button"
            onClick={() => setCurrentIndex(index)}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              index === currentIndex ? 'w-6 bg-amber-500' : 'w-2 bg-slate-800 hover:bg-slate-700'
            }`}
            title={banner.title}
          />
        ))}
      </div>

      {/* FULL ARTICLE MODAL */}
      <AnimatePresence>
        {selectedArticle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl text-left relative"
            >
              {/* Close Modal Button */}
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Cover Header */}
              <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-slate-800">
                <img src={selectedArticle.image} alt={selectedArticle.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold bg-amber-500 text-slate-950 px-2.5 py-1 rounded-full">
                    {selectedArticle.badgeText}
                  </span>
                  <span className="text-[10px] font-mono bg-slate-950/80 text-slate-300 px-2.5 py-1 rounded-full border border-slate-800">
                    📍 {selectedArticle.featuredLocation}
                  </span>
                </div>
              </div>

              {/* Article Content */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400 font-bold">{selectedArticle.source}</span>
                    <span>•</span>
                    <span>By {selectedArticle.author}</span>
                  </div>
                  <span>{selectedArticle.date} ({selectedArticle.readTime})</span>
                </div>

                <h2 className="text-xl font-sans font-extrabold text-slate-100 leading-snug">
                  {selectedArticle.title}
                </h2>

                <p className="text-xs md:text-sm text-slate-300 font-sans italic border-l-2 border-amber-500 pl-3 py-1">
                  "{selectedArticle.subtitle}"
                </p>

                <p className="text-xs md:text-sm text-slate-300 font-sans leading-relaxed pt-2">
                  {selectedArticle.content}
                </p>
              </div>

              {/* Action Buttons inside modal */}
              <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleBookmark(selectedArticle.id)}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 hover:text-white transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${bookmarkedIds.includes(selectedArticle.id) ? 'fill-amber-400 text-amber-400' : ''}`} />
                    <span>{bookmarkedIds.includes(selectedArticle.id) ? 'Saved' : 'Save Story'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleShare(selectedArticle.id, selectedArticle.title)}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 hover:text-white transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                </div>

                {selectedArticle.relatedCategory && onSelectCategory && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory(selectedArticle.relatedCategory!);
                      setSelectedArticle(null);
                    }}
                    className="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-700/20"
                  >
                    <span>Browse {selectedArticle.relatedCategory} Experiences</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                )}
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
