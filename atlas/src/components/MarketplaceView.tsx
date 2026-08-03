import React, { useState, useEffect } from 'react';
import { Compass, DollarSign, Calendar, Users, MapPin, SlidersHorizontal, Filter, ShieldCheck, Navigation, Award, ArrowUpRight, ArrowLeft, Search, X, Heart, CheckCircle2, MessageSquare, Star, Sparkles, ThumbsUp, Shield } from 'lucide-react';
import { TravelListing, GPSLocation } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import TravelNewsBanners from './TravelNewsBanners';

interface MarketplaceViewProps {
  listings: TravelListing[];
  onBookListing: (listingId: string, travelDate: string, ticketsCount: number) => void;
  selectedListing: TravelListing | null;
  setSelectedListing: (listing: TravelListing | null) => void;
  userCoords: GPSLocation;
  onRequestLocation: () => void;
} 

// Major cities coordinates inside Zimbabwe to calculate custom distance vectors if GPS not available or for demo
const LOCAL_HUBS = [
  { name: 'Harare (Capital)', lat: -17.8252, lng: 31.0335 },
  { name: 'Bulawayo', lat: -20.1500, lng: 28.5833 },
  { name: 'Mutare (Vumba/Nyanga basis)', lat: -18.9669, lng: 32.6667 },
  { name: 'Victoria Falls Airport', lat: -17.9244, lng: 25.8572 }
];

// TripAdvisor 5-Circle Rating Component
function TripAdvisorRatingCircles({ rating = 4.9, reviewCount = 120, size = 'sm' }: { rating?: number; reviewCount?: number; size?: 'sm' | 'md' | 'lg' }) {
  const fullCircles = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.4;
  
  const circleSizeClass = size === 'lg' ? 'w-3.5 h-3.5' : size === 'md' ? 'w-3 h-3' : 'w-2.5 h-2.5';
  const textSizeClass = size === 'lg' ? 'text-sm' : size === 'md' ? 'text-xs' : 'text-[11px]';

  return (
    <div className="flex items-center gap-1.5 font-sans">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((idx) => {
          const isFilled = idx <= fullCircles;
          const isHalf = idx === fullCircles + 1 && hasHalf;
          return (
            <div
              key={idx}
              className={`${circleSizeClass} rounded-full border border-emerald-500 transition-all ${
                isFilled ? 'bg-emerald-500' : isHalf ? 'bg-gradient-to-r from-emerald-500 to-slate-800' : 'bg-slate-800/80 border-slate-700'
              }`}
            />
          );
        })}
      </div>
      <span className={`font-bold font-mono text-emerald-400 ${textSizeClass}`}>{rating.toFixed(1)}</span>
      <span className={`text-slate-400 ${textSizeClass}`}>({reviewCount})</span>
    </div>
  );
}

export default function MarketplaceView({
  listings,
  onBookListing,
  selectedListing,
  setSelectedListing,
  userCoords,
  onRequestLocation
}: MarketplaceViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState<number>(600);
  const [sortBy, setSortBy] = useState<'rating' | 'priceAsc' | 'priceDesc' | 'distance' | 'duration'>('rating');
  const [selectedCityHub, setSelectedCityHub] = useState<typeof LOCAL_HUBS[0]>(LOCAL_HUBS[0]);
  const [customBookingDate, setCustomBookingDate] = useState<string>('');
  const [customTicketsCount, setCustomTicketsCount] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // TripAdvisor Wishlist / Saved listings state
  const [savedListingIds, setSavedListingIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('atlas_saved_listings') || '[]');
    } catch {
      return [];
    }
  });
  const [showSavedOnly, setShowSavedOnly] = useState<boolean>(false);

  // New review submission state
  const [newReviewComment, setNewReviewComment] = useState<string>('');
  const [newReviewRating, setNewReviewRating] = useState<number>(5);
  const [hasSubmittedReview, setHasSubmittedReview] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem('atlas_saved_listings', JSON.stringify(savedListingIds));
  }, [savedListingIds]);

  const toggleSaveListing = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedListingIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Haversine formula to compute exact geodetic distance in Kilometers
  const calculateDistanceKM = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth's radius in KM
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return parseFloat((R * c).toFixed(1));
  };

  // Get effective coordinates to measure proximity against
  const activeLat = userCoords.granted && userCoords.lat !== 0 ? userCoords.lat : selectedCityHub.lat;
  const activeLng = userCoords.granted && userCoords.lng !== 0 ? userCoords.lng : selectedCityHub.lng;

  // Filter & Sort
  const filteredListings = listings.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesRegion = selectedRegion === 'All' || item.region === selectedRegion;
    const matchesPrice = item.priceUSD <= maxPrice;
    const matchesSaved = !showSavedOnly || savedListingIds.includes(item.id);
    
    const searchLow = searchQuery.toLowerCase().trim();
    const matchesSearch = !searchLow || (
      item.title.toLowerCase().includes(searchLow) ||
      item.description.toLowerCase().includes(searchLow) ||
      item.region.toLowerCase().includes(searchLow) ||
      item.category.toLowerCase().includes(searchLow) ||
      item.operatorName.toLowerCase().includes(searchLow) ||
      (item.highlights && item.highlights.some(hl => hl.toLowerCase().includes(searchLow)))
    );

    return matchesCategory && matchesRegion && matchesPrice && matchesSaved && matchesSearch;
  }).map((item) => {
    const distance = calculateDistanceKM(activeLat, activeLng, item.coordinates.lat, item.coordinates.lng);
    return { ...item, calculatedDistance: distance };
  });

  const sortedListings = [...filteredListings].sort((a, b) => {
    if (sortBy === 'rating') return (b.rating || 4.8) - (a.rating || 4.8);
    if (sortBy === 'priceAsc') return a.priceUSD - b.priceUSD;
    if (sortBy === 'priceDesc') return b.priceUSD - a.priceUSD;
    if (sortBy === 'duration') return b.durationDays - a.durationDays;
    if (sortBy === 'distance') return a.calculatedDistance - b.calculatedDistance;
    return 0;
  });

  const categories = ['All', 'Adventure', 'Safari', 'Culture', 'Relaxation', 'Water'];
  const regions = ['All', 'Victoria Falls', 'Hwange', 'Kariba', 'Eastern Highlands', 'Great Zimbabwe', 'Harare', 'Bulawayo'];

  useEffect(() => {
    if (selectedListing && selectedListing.availableDates.length > 0) {
      setCustomBookingDate(selectedListing.availableDates[0]);
    }
    setHasSubmittedReview(false);
    setNewReviewComment('');
  }, [selectedListing]);

  return (
    <div className="space-y-6 h-full max-w-6xl mx-auto py-2">
      
      <AnimatePresence>
        {!selectedListing ? (
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6 text-left"
          >
            {/* TripAdvisor Inspired Trust Guarantees Banner */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 md:p-5 shadow-xl grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-200 font-sans">Free Cancellation</h4>
                  <p className="text-[11px] text-slate-400">Cancel up to 24 hours before for a full refund</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-200 font-sans">Travelers' Choice 2026</h4>
                  <p className="text-[11px] text-slate-400">Top 1% of Zimbabwean experiences based on reviews</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-teal-500/10 border border-teal-500/20 text-teal-400 shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-200 font-sans">Reserve Now, Pay Later</h4>
                  <p className="text-[11px] text-slate-400">Book your spot today and keep your plans flexible</p>
                </div>
              </div>
            </div>

            {/* TripAdvisor Inspired Random News & Travel Insights Banners Carousel */}
            <TravelNewsBanners onSelectCategory={(cat) => setSelectedCategory(cat)} />

            {/* Streamlined Premium Horizontal Filters Bar */}
            <div className="space-y-5">
              
              <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-4 md:p-5 shadow-xl space-y-4">
                {/* Row 1: Categories selector, Wishlist tab, and Search bar */}
                <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
                  
                  {/* Category Filter Chips & Saves toggle */}
                  <div className="flex gap-1.5 items-center overflow-x-auto scrollbar-none py-1">
                    <button
                      type="button"
                      onClick={() => setShowSavedOnly((prev) => !prev)}
                      className={`px-3.5 py-1.5 text-xs font-sans font-bold rounded-xl border transition-all flex items-center gap-1.5 flex-shrink-0 cursor-pointer ${
                        showSavedOnly
                          ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-rose-400'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${showSavedOnly ? 'fill-white' : ''}`} />
                      <span>Saves ({savedListingIds.length})</span>
                    </button>

                    <div className="h-4 w-px bg-slate-800 mx-1 shrink-0" />

                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3.5 py-1.5 text-xs font-sans font-medium rounded-xl border transition-all flex-shrink-0 cursor-pointer ${selectedCategory === cat ? 'bg-amber-500 text-slate-950 font-bold border-amber-500 shadow-sm' : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Search Bar Input */}
                  <div className="relative w-full md:max-w-xs">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Search sights, safaris, operators..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-8 py-1.5 text-xs font-sans bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-500 cursor-pointer p-0.5"
                        title="Clear search"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                </div>

                {/* Row 2: Dropdowns for Region, Price, and Sorting */}
                <div className="pt-4 border-t border-slate-800/60 grid grid-cols-1 sm:grid-cols-3 gap-4 xl:gap-6 items-end">
                  
                  {/* Dropdown: Region */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider">Tourism Region</label>
                    <select
                      value={selectedRegion}
                      onChange={(e) => setSelectedRegion(e.target.value)}
                      className="w-full text-xs font-sans bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-300 focus:outline-none focus:border-amber-500 cursor-pointer h-[36px]"
                    >
                      {regions.map((region) => (
                        <option key={region} value={region}>
                          {region === 'All' ? 'All Regions' : region}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Price budget selector in a clean row format */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[10px] font-mono font-bold uppercase tracking-wider">
                      <span className="text-slate-500">Max Budget</span>
                      <span className="text-amber-500 font-bold">${maxPrice} USD</span>
                    </div>
                    <div className="flex items-center px-3 bg-slate-950 border border-slate-800 rounded-xl h-[36px]">
                      <input
                        type="range"
                        min="50"
                        max="600"
                        step="10"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                        className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                      />
                    </div>
                  </div>

                  {/* Dropdown: Sort Listings */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider">Sort Listings By</label>
                    <select
                      value={sortBy}
                      onChange={(e: any) => setSortBy(e.target.value)}
                      className="w-full text-xs font-sans bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-300 focus:outline-none focus:border-amber-500 cursor-pointer h-[36px]"
                    >
                      <option value="rating">Traveler Rating (Top Rated)</option>
                      <option value="priceAsc">Price: Low to High</option>
                      <option value="priceDesc">Price: High to Low</option>
                      <option value="distance">Nearest to me (GPS coords)</option>
                      <option value="duration">Duration (longest days)</option>
                    </select>
                  </div>

                </div>

              </div>

              {/* Listings Presentation Area */}
              {sortedListings.length === 0 ? (
                <div className="bg-slate-900/35 border border-slate-800/60 rounded-3xl p-10 text-center space-y-3">
                  <p className="text-slate-400 text-sm font-sans italic">
                    {showSavedOnly ? "You haven't saved any travel experiences yet! Click the heart icon on any tour card to add it to your Saves." : "Oops! No tours match your active filters or budget conditions."}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All');
                      setSelectedRegion('All');
                      setMaxPrice(600);
                      setSearchQuery('');
                      setShowSavedOnly(false);
                    }}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-sans text-slate-200 rounded-xl transition cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {sortedListings.map((item) => {
                    const isSaved = savedListingIds.includes(item.id);
                    return (
                      <motion.div
                        key={item.id}
                        layoutId={`listing-card-${item.id}`}
                        onClick={() => setSelectedListing(item)}
                        className="group flex flex-col bg-slate-900 hover:bg-slate-900/95 border border-slate-800 rounded-3xl overflow-hidden cursor-pointer transition duration-300 hover:scale-[1.01] hover:border-slate-700 text-left relative"
                      >
                        {/* Listing cover */}
                        <div className="relative aspect-video w-full overflow-hidden">
                          <img
                            src={item.images[0]}
                            alt={item.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                          
                          {/* Top floating chips (Category & Duration) */}
                          <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
                            <span className="text-[10px] font-mono bg-black/50 border border-white/10 text-white font-semibold px-2.5 py-1 rounded-full backdrop-blur-md">
                              {item.category}
                            </span>
                            <span className="text-[10px] font-mono bg-amber-500 text-slate-950 font-bold px-2.5 py-1 rounded-full shadow">
                              {item.durationDays === 1 ? '1 Day' : `${item.durationDays} Days`}
                            </span>
                          </div>

                          {/* Heart Wishlist / Save button */}
                          <button
                            type="button"
                            onClick={(e) => toggleSaveListing(item.id, e)}
                            className="absolute top-3 right-3 p-2 rounded-full bg-slate-950/70 border border-white/10 hover:bg-slate-950 transition-all cursor-pointer backdrop-blur"
                            title={isSaved ? "Remove from Saves" : "Save to My Trips"}
                          >
                            <Heart className={`w-4 h-4 transition ${isSaved ? 'fill-rose-500 text-rose-500' : 'text-white/80 hover:text-white'}`} />
                          </button>

                          {/* Travelers Choice Badge Overlay if applicable */}
                          {item.isTravelersChoice && (
                            <div className="absolute bottom-3 right-3 flex items-center gap-1 text-[9px] font-mono font-bold bg-amber-500 text-slate-950 px-2 py-0.5 rounded-full shadow-lg">
                              <Award className="w-3 h-3" />
                              <span>Travelers' Choice</span>
                            </div>
                          )}

                          {/* Distance Vector Indicator */}
                          <div className="absolute bottom-3 left-3 flex items-center gap-1 text-[10px] bg-black/60 text-amber-400 border border-amber-500/20 font-mono px-2 py-0.5 rounded backdrop-blur">
                            <Navigation className="w-2.5 h-2.5" />
                            <span>{item.calculatedDistance} km away</span>
                          </div>
                        </div>

                        {/* Card metadata elements */}
                        <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                          <div className="space-y-2">
                            <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                              <span className="flex items-center gap-1">
                                <Award className="w-3 h-3 text-amber-500" />
                                {item.operatorName}
                              </span>
                              <span>{item.region}</span>
                            </div>

                            <h3 className="text-base font-sans font-bold text-slate-100 group-hover:text-amber-400 transition leading-snug">
                              {item.title}
                            </h3>

                            {/* TripAdvisor Rating Circles Row */}
                            <div className="flex items-center justify-between pt-0.5">
                              <TripAdvisorRatingCircles rating={item.rating || 4.9} reviewCount={item.reviewCount || 120} size="sm" />
                              <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-0.5">
                                <CheckCircle2 className="w-3 h-3" /> Free Cancel
                              </span>
                            </div>

                            <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed pt-1">
                              {item.description}
                            </p>
                          </div>

                          <div className="flex justify-between items-center border-t border-slate-800/80 pt-3">
                            <div className="flex flex-col">
                              <span className="text-[9px] text-slate-400 tracking-wider">FROM / PER HEAD</span>
                              <span className="text-lg font-mono font-bold text-amber-400">
                                ${item.priceUSD} <span className="text-[10px] text-slate-400 font-sans">USD</span>
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-slate-300 font-sans font-medium text-xs bg-slate-800/80 px-3 py-1.5 rounded-xl group-hover:bg-slate-700 transition">
                              Details
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </div>
                          </div>
                        </div>

                      </motion.div>
                    );
                  })}
                </div>
              )}

            </div>

          </motion.div>
        ) : (
          /* SINGLE DETAILED VIEW FOR BOOKINGS, REVIEWS, AND TRIPADVISOR INFO */
          <motion.div
            key="details"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-8 space-y-6 text-left"
          >
            {/* Back command & Save button */}
            <div className="flex justify-between items-center">
              <button
                onClick={() => setSelectedListing(null)}
                className="flex items-center gap-1.5 text-xs font-sans text-slate-400 hover:text-slate-200 transition cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Marketplace Sights
              </button>

              <button
                type="button"
                onClick={(e) => toggleSaveListing(selectedListing.id, e)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                  savedListingIds.includes(selectedListing.id)
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${savedListingIds.includes(selectedListing.id) ? 'fill-rose-400' : ''}`} />
                <span>{savedListingIds.includes(selectedListing.id) ? 'Saved to Trips' : 'Save Experience'}</span>
              </button>
            </div>

            {/* Split Header info columns */}
            <div className="flex flex-col md:flex-row gap-6 border-b border-slate-800 pb-5">
              
              <div className="w-full md:w-1/2 rounded-2xl overflow-hidden aspect-video relative border border-slate-800">
                <img
                  src={selectedListing.images[0]}
                  alt={selectedListing.title}
                  className="w-full h-full object-cover"
                />
                
                {/* Distance vector */}
                <div className="absolute bottom-3 left-3 flex items-center gap-1 text-[11px] bg-black/60 text-amber-400 border border-amber-500/20 font-mono px-2.5 py-1 rounded backdrop-blur">
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{calculateDistanceKM(activeLat, activeLng, selectedListing.coordinates.lat, selectedListing.coordinates.lng)} km from your perspective</span>
                </div>
              </div>

              <div className="w-full md:w-1/2 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex gap-2 items-center flex-wrap text-xs font-mono text-slate-400">
                    <span className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700 text-slate-300">{selectedListing.category}</span>
                    <span className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700 text-slate-300">{selectedListing.durationDays === 1 ? '1 Day Tour' : `${selectedListing.durationDays} Days`}</span>
                    <span>• {selectedListing.region}</span>
                  </div>
                  
                  <h1 className="text-xl md:text-2xl font-sans font-bold text-slate-100 underline decoration-amber-500 decoration-2 underline-offset-4">
                    {selectedListing.title}
                  </h1>

                  {/* TripAdvisor Rating Summary Header */}
                  <div className="flex items-center gap-3 pt-1">
                    <TripAdvisorRatingCircles rating={selectedListing.rating || 4.9} reviewCount={selectedListing.reviewCount || 120} size="md" />
                    <span className="text-xs text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                      98% Recommendation Score
                    </span>
                  </div>

                  <div className="flex gap-2 items-center text-xs pt-1">
                    <img
                      src={selectedListing.operatorLogo}
                      alt={selectedListing.operatorName}
                      className="w-5 h-5 rounded-full object-cover"
                    />
                    <span className="text-slate-300 font-sans font-medium">Provided by: {selectedListing.operatorName}</span>
                    <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 text-[9px] px-1.5 py-0.5 rounded-full">✓ Certified local operator</span>
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 flex justify-between items-center">
                  <div className="flex flex-col text-left">
                    <span className="text-[10px] text-slate-400 tracking-wider">PRICE PER ADULT</span>
                    <span className="text-2xl font-mono font-bold text-amber-400">${selectedListing.priceUSD} USD</span>
                  </div>
                  <div className="text-right text-xs text-slate-400 space-y-0.5">
                    <p className="flex items-center gap-1 justify-end">
                      <Users className="w-3.5 h-3.5 text-slate-500" />
                      Capacity limit: {selectedListing.maxCapacity} passengers
                    </p>
                    <p className="font-mono text-[10px] text-emerald-400">Includes park conservation fees</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Description Highlights & TripAdvisor Booking Box splits */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="md:col-span-2 space-y-6 text-slate-300 text-sm leading-relaxed font-sans">
                {/* Journey Description */}
                <div className="space-y-3">
                  <h3 className="font-sans font-bold text-sm text-slate-200 uppercase tracking-widest border-b border-slate-800 pb-1.5">
                    About the Experience
                  </h3>
                  <p className="text-xs md:text-sm text-slate-300 leading-relaxed">{selectedListing.description}</p>
                </div>

                {/* Highlights Checklist */}
                <div className="space-y-3">
                  <h3 className="font-sans font-bold text-sm text-slate-200 uppercase tracking-widest border-b border-slate-800 pb-1.5">
                    Why Travelers Love This Tour
                  </h3>
                  <ul className="space-y-2 text-xs">
                    {selectedListing.highlights.map((hlt, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-slate-300 bg-slate-800/20 p-2.5 rounded-xl border border-slate-800">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                        <span>{hlt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* TRIPADVISOR STYLE REVIEWS & RATINGS SECTION */}
                <div className="space-y-4 pt-4 border-t border-slate-800">
                  <div className="flex items-center justify-between">
                    <h3 className="font-sans font-bold text-sm text-slate-200 uppercase tracking-widest flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-emerald-400" />
                      Traveler Reviews & Feedback
                    </h3>
                    <TripAdvisorRatingCircles rating={selectedListing.rating || 4.9} reviewCount={selectedListing.reviewCount || 120} size="sm" />
                  </div>

                  {/* Ratings Distribution Bars */}
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="w-16 text-slate-400 text-[11px]">Excellent</span>
                      <div className="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full w-[92%]" />
                      </div>
                      <span className="w-8 text-right text-slate-400 font-mono text-[10px]">92%</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="w-16 text-slate-400 text-[11px]">Very Good</span>
                      <div className="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500/70 rounded-full w-[6%]" />
                      </div>
                      <span className="w-8 text-right text-slate-400 font-mono text-[10px]">6%</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="w-16 text-slate-400 text-[11px]">Average</span>
                      <div className="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500/60 rounded-full w-[2%]" />
                      </div>
                      <span className="w-8 text-right text-slate-400 font-mono text-[10px]">2%</span>
                    </div>
                  </div>

                  {/* List of Verified Reviews */}
                  <div className="space-y-3">
                    {selectedListing.reviews && selectedListing.reviews.map((rev) => (
                      <div key={rev.id} className="p-3.5 bg-slate-950/60 rounded-2xl border border-slate-800/80 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <img src={rev.avatar} alt={rev.author} className="w-6 h-6 rounded-full object-cover" />
                            <span className="font-bold text-slate-200">{rev.author}</span>
                            <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.2 rounded font-mono">Verified Traveler</span>
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono">{rev.date}</span>
                        </div>
                        <div className="flex items-center gap-1 text-emerald-400">
                          {[...Array(rev.rating)].map((_, i) => (
                            <div key={i} className="w-2 h-2 rounded-full bg-emerald-500" />
                          ))}
                        </div>
                        <p className="text-slate-300 italic">"{rev.comment}"</p>
                      </div>
                    ))}

                    {/* Write a review interactive input */}
                    <div className="p-4 bg-slate-950/90 rounded-2xl border border-slate-800 space-y-3">
                      <h4 className="text-xs font-bold text-slate-200 font-sans">Have you taken this excursion? Leave a Review</h4>
                      {hasSubmittedReview ? (
                        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Thank you! Your verified review has been submitted to TripAdvisor Atlas.</span>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-400">Rating:</span>
                            <div className="flex gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() => setNewReviewRating(star)}
                                  className="cursor-pointer"
                                >
                                  <div className={`w-3.5 h-3.5 rounded-full border border-emerald-500 ${star <= newReviewRating ? 'bg-emerald-500' : 'bg-slate-800'}`} />
                                </button>
                              ))}
                            </div>
                          </div>
                          <textarea
                            rows={2}
                            placeholder="Share details of your experience..."
                            value={newReviewComment}
                            onChange={(e) => setNewReviewComment(e.target.value)}
                            className="w-full p-2.5 text-xs bg-slate-900 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!newReviewComment.trim()) return;
                              setHasSubmittedReview(true);
                            }}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                          >
                            Submit Review
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

              </div>

              {/* Instant Book Drawer Panel (TripAdvisor Style Box) */}
              <div className="bg-slate-950 p-5 rounded-3xl border border-slate-800 space-y-4 h-fit sticky top-4">
                <div className="border-b border-slate-800 pb-3">
                  <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">SELECT PARTICIPANTS & DATE</span>
                  <div className="text-xl font-mono font-bold text-amber-400 mt-1">
                    ${selectedListing.priceUSD} <span className="text-xs text-slate-400 font-sans font-normal">/ adult</span>
                  </div>
                </div>

                <div className="space-y-4 text-xs">
                  
                  {/* Date Reservation list picker */}
                  <div className="space-y-1">
                    <label className="text-slate-400 tracking-wider font-semibold">1. SELECT TRAVEL DATE</label>
                    <div className="flex flex-col gap-1.5">
                      {selectedListing.availableDates.map((dStr) => (
                        <button
                          key={dStr}
                          onClick={() => setCustomBookingDate(dStr)}
                          className={`w-full p-2.5 rounded-xl border text-left transition cursor-pointer ${customBookingDate === dStr ? 'bg-amber-500 border-amber-500 text-slate-950 font-bold' : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-300'}`}
                        >
                          {new Date(dStr).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tickets volume control */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="text-slate-400 tracking-wider font-semibold">2. PASSENGER COUNT</label>
                      <span className="font-mono text-[10px] text-amber-500">Max limit: {selectedListing.maxCapacity}</span>
                    </div>
                    <div className="flex gap-2 items-center">
                      <button
                        onClick={() => customTicketsCount > 1 && setCustomTicketsCount(customTicketsCount - 1)}
                        className="py-1.5 px-3 bg-slate-900 hover:bg-slate-800 rounded-lg text-sm font-sans font-bold border border-slate-800 text-slate-300 cursor-pointer"
                      >
                        -
                      </button>
                      <span className="flex-1 text-center font-mono font-bold text-md text-slate-100 bg-slate-900 py-1.5 border border-slate-800 rounded-lg">
                        {customTicketsCount}
                      </span>
                      <button
                        onClick={() => customTicketsCount < selectedListing.maxCapacity && setCustomTicketsCount(customTicketsCount + 1)}
                        className="py-1.5 px-3 bg-slate-900 hover:bg-slate-800 rounded-lg text-sm font-sans font-bold border border-slate-800 text-slate-300 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Visual totals recap */}
                  <div className="border-t border-slate-800 pt-3 space-y-1.5">
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>Subtotal ({customTicketsCount} travelers)</span>
                      <span>${selectedListing.priceUSD * customTicketsCount} USD</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>Booking Service Tax (VAT)</span>
                      <span className="text-emerald-400">FREE / $0</span>
                    </div>
                    <div className="flex justify-between font-mono font-bold text-slate-200 text-xs border-t border-slate-800/45 pt-1.5">
                      <span>Total Due</span>
                      <span className="text-amber-400">${selectedListing.priceUSD * customTicketsCount} USD</span>
                    </div>
                  </div>

                  {/* Purchase trigger */}
                  <button
                    onClick={() => {
                      onBookListing(selectedListing.id, customBookingDate, customTicketsCount);
                    }}
                    className="w-full py-3 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 font-sans font-bold text-xs text-white uppercase tracking-widest rounded-xl transition shadow-lg shadow-emerald-700/20 text-center cursor-pointer"
                  >
                    Reserve Now & Pay Online 💳
                  </button>

                  <div className="space-y-1 pt-1 text-[10px] text-slate-400">
                    <div className="flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Free cancellation up to 24 hours in advance</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Instant confirmation & Mobile Pass generation</span>
                    </div>
                  </div>

                </div>
              </div>

            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
