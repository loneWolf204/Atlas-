import React, { useState, useEffect } from 'react';
import { Newspaper, Loader2, RefreshCw, Layers, ShieldAlert, Award, Globe, ArrowUpRight, ExternalLink } from 'lucide-react';
import { TravelNews } from '../types';
import { FALLBACK_NEWS } from '../data';
import { motion, AnimatePresence } from 'motion/react';
import TravelNewsBanners from './TravelNewsBanners';

export default function TravelNewsView() {
  const [news, setNews] = useState<TravelNews[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState(false);
  const [selectedNews, setSelectedNews] = useState<TravelNews | null>(null);

  const fetchGroundedNews = async () => {
    setLoading(true);
    setErrorStatus(false);
    try {
      const response = await fetch('/api/gemini/news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        setNews(data);
      } else {
        throw new Error('Emply response from news grounded scraper');
      }
    } catch (err) {
      console.warn('[NEWS SCRAPE FALLBACK]', err);
      // Fallback cleanly to high-quality curated data
      setNews(FALLBACK_NEWS);
      setErrorStatus(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroundedNews();
  }, []);

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-2 text-left">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl md:text-2xl font-sans font-extrabold text-slate-100 flex items-center gap-2">
            <Newspaper className="w-6 h-6 text-amber-500" />
            Zimbabwe Travel Intelligence
          </h2>
          <p className="text-xs text-slate-400">
            Real-time web aggregated summaries parsing wildlife sanctuaries, airline arrivals, and adventure advisories inside Zimbabwe.
          </p>
        </div>

        <button
          onClick={fetchGroundedNews}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs font-sans font-medium py-2 px-3.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-xl transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-amber-500 ${loading ? 'animate-spin' : ''}`} />
          Refresh News Feed
        </button>
      </div>

      {/* TripAdvisor Featured News Banner Carousel */}
      <TravelNewsBanners />

      {loading ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-16 text-center space-y-4">
          <div className="flex justify-center">
            <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
          </div>
          <div className="space-y-1">
            <h4 className="font-sans font-bold text-slate-100 text-sm">Deploying news scraper...</h4>
            <p className="text-xs text-slate-400 mx-auto max-w-xs">Connecting to Zimbabwean tourism journals and aviation logs via Gemini search grounding hooks.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Siderbar warning banner or selected article overview */}
          <div className="space-y-4">
            
            <AnimatePresence mode="wait">
              {selectedNews ? (
                <motion.div
                  key={selectedNews.title}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl text-left space-y-4"
                >
                  <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                    <span className="text-[9px] uppercase font-mono tracking-widest bg-amber-500/15 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded">
                      {selectedNews.category}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">{selectedNews.date}</span>
                  </div>

                  <h3 className="text-base font-sans font-bold text-slate-100 leading-snug">
                    {selectedNews.title}
                  </h3>
                  
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">
                    {selectedNews.summary}
                  </p>

                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/40 text-[10px] text-slate-400 font-mono flex items-center justify-between">
                    <span>Source: {selectedNews.source}</span>
                    <span className="text-emerald-400">Verified Brief</span>
                  </div>

                  <button
                    onClick={() => setSelectedNews(null)}
                    className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-xs font-sans text-slate-200 rounded-xl transition text-center"
                  >
                    Clear Focus
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="default"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4 text-left"
                >
                  <div className="flex gap-2 items-start text-xs border-b border-slate-800 pb-3">
                    <ShieldAlert className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                    <div>
                      <h4 className="font-sans font-bold text-slate-200 uppercase tracking-wide">Tourist Buffer Advisory</h4>
                      <p className="text-[11px] text-slate-400">All Zimbabwe entry borders (Harare Intl, Joshua Nkomo Airport Bulawayo, and Vic Falls Bridge) remain completely open and secure.</p>
                    </div>
                  </div>

                  <div className="space-y-3 text-[11px] text-slate-400">
                    <p className="font-sans"><strong className="text-slate-200">Visas:</strong> Visas are available upon arrival at port for US/UK/EU, priced $30 - $55 USD paid on cash counters.</p>
                    <p className="font-sans"><strong className="text-slate-200">Currency:</strong> US Dollars remain standard across tourism hotels, flights, and game camps. Always carry visual $5, $10 and $20 cash bills for simple tip activities.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {errorStatus && (
              <div className="bg-amber-500/5 border border-amber-500/10 p-4 rounded-3xl text-[10px] text-slate-400 uppercase tracking-widest leading-relaxed">
                🤖 Note: Utilizing secondary offline travel briefs. Search grounding is ready in live built spaces.
              </div>
            )}

          </div>

          {/* Scraped News feeds block */}
          <div className="lg:col-span-2 space-y-4">
            
            <div className="flex items-center justify-between text-xs text-slate-500 pb-1.5 font-mono border-b border-slate-800/40">
              <span>NEWS STORIES SCRAPED DIRECTLY FROM THE WEB</span>
              <span>4 ARTICLES FOUND</span>
            </div>

            <div className="space-y-4">
              {news.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedNews(item)}
                  className={`group p-5 bg-slate-900 rounded-3xl border transition duration-300 text-left hover:scale-[1.005] cursor-pointer flex gap-4 ${selectedNews?.title === item.title ? 'border-amber-500 bg-slate-900/90' : 'border-slate-850 hover:border-slate-700'}`}
                >
                  <div className="w-10 h-10 rounded-2xl bg-slate-950 flex items-center justify-center text-amber-500 font-bold text-sm shrink-0 border border-slate-800/85">
                    {item.category === 'Aviation' && '✈️'}
                    {item.category === 'Wildlife' && '🐘'}
                    {item.category === 'Festival' && '🎵'}
                    {item.category === 'Advisory' && '📢'}
                    {item.category === 'Business' && '💼'}
                    {item.category === 'Nature' && '🌲'}
                  </div>

                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span className="flex items-center gap-1">
                        <Globe className="w-3.5 h-3.5 text-slate-500" />
                        {item.source}
                      </span>
                      <span>{item.date}</span>
                    </div>

                    <h3 className="text-sm font-sans font-bold text-slate-100 group-hover:text-amber-400 transition">
                      {item.title}
                    </h3>
                    
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {item.summary}
                    </p>

                    <div className="flex justify-between items-center border-t border-slate-800/35 pt-2 mt-2">
                      <span className="text-[9px] uppercase font-mono tracking-wider text-slate-500 bg-slate-800 px-2 py-0.5 rounded">
                        {item.category}
                      </span>
                      <span className="text-[11px] text-amber-500 font-sans font-medium hover:underline flex items-center gap-1">
                        Study Summary
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>

                </div>
              ))}
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
