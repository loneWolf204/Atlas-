import React, { useState } from 'react';
import { User, TourOperator, TravelListing, Booking } from '../types';
import { Landmark, ShieldCheck, Briefcase, PlusCircle, CheckCircle, Users, Activity, BarChart3, HelpCircle, PhoneCall, Mail, DollarSign, List, Sparkles, Upload, X, Edit, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';

interface OperatorStudioProps {
  currentUser: User;
  onRegisterOperator: (profile: TourOperator) => void;
  listings: TravelListing[];
  bookings: Booking[];
  onAddListing: (listing: Omit<TravelListing, 'id' | 'operatorId' | 'operatorName' | 'operatorLogo'>) => void;
  onEditListing: (listing: TravelListing) => void;
  onDeleteListing: (listingId: string) => void;
}

export default function OperatorStudio({
  currentUser,
  onRegisterOperator,
  listings,
  bookings,
  onAddListing,
  onEditListing,
  onDeleteListing
}: OperatorStudioProps) {
  // Registration state
  const [compName, setCompName] = useState('');
  const [compLicense, setCompLicense] = useState('');
  const [compDesc, setCompDesc] = useState('');
  const [compLoc, setCompLoc] = useState('Victoria Falls, Zimbabwe');
  const [compPhone, setCompPhone] = useState('+263 ');
  const [compMail, setCompMail] = useState(currentUser.email);
  const [compLogo, setCompLogo] = useState('https://images.unsplash.com/photo-1557053910-d9eebed17765?auto=format&fit=crop&q=80&w=100');

  // Editing Listing state tracking
  const [editingListing, setEditingListing] = useState<TravelListing | null>(null);

  // New Listing state
  const [isListingDrawerOpen, setIsListingDrawerOpen] = useState(false);
  const [listTitle, setListTitle] = useState('');
  const [listDesc, setListDesc] = useState('');
  const [listRegion, setListRegion] = useState<'Victoria Falls' | 'Hwange' | 'Kariba' | 'Eastern Highlands' | 'Great Zimbabwe' | 'Harare' | 'Bulawayo' | 'Other'>('Victoria Falls');
  const [listPrice, setListPrice] = useState(120);
  const [listImg, setListImg] = useState('');
  const [listCat, setListCat] = useState<'Adventure' | 'Safari' | 'Culture' | 'Relaxation' | 'Water'>('Adventure');
  const [listCapacity, setListCapacity] = useState(10);
  const [listHighlights, setListHighlights] = useState<string>('');

  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setListImg(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setListImg(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Local operator analytical metrics
  const myListings = listings.filter((l) => l.operatorId === currentUser.id);
  const myBookings = bookings.filter((b) => b.operatorId === currentUser.id);
  
  const hostedPassengersCount = myBookings
    .filter(b => b.status === 'confirmed')
    .reduce((curr, b) => curr + b.ticketsCount, 0);

  const cumulativeRevenue = myBookings
    .filter(b => b.status === 'confirmed')
    .reduce((curr, b) => curr + b.pricePaidUSD, 0);

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compName || !compLicense) return;

    onRegisterOperator({
      id: currentUser.id,
      companyName: compName,
      registeredNumber: compLicense,
      description: compDesc,
      location: compLoc,
      contactPhone: compPhone,
      contactEmail: compMail,
      logo: compLogo,
      revenue: 0
    });
  };

  const handleEditClick = (listing: TravelListing) => {
    setEditingListing(listing);
    setListTitle(listing.title);
    setListDesc(listing.description);
    setListRegion(listing.region);
    setListPrice(listing.priceUSD);
    setListImg(listing.images[0] || '');
    setListCat(listing.category);
    setListCapacity(listing.maxCapacity);
    setListHighlights(listing.highlights.join('\n'));
    setIsListingDrawerOpen(true);
  };

  const handleCreateClick = () => {
    setEditingListing(null);
    setListTitle('');
    setListDesc('');
    setListRegion('Victoria Falls');
    setListPrice(120);
    setListImg('');
    setListCat('Adventure');
    setListCapacity(10);
    setListHighlights('');
    setIsListingDrawerOpen(true);
  };

  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!listTitle || !listDesc) return;

    // Split highlights by newline or comma to formulate array
    const hltList = listHighlights
      ? listHighlights.split('\n').filter(h => h.trim() !== '')
      : ['Interactive guided walk included', 'Complimentary safety gear and briefing', 'Local history storytelling sessions'];

    const imageSource = listImg || 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?q=80&w=800';

    if (editingListing) {
      // Edit / Update mode
      onEditListing({
        ...editingListing,
        title: listTitle,
        description: listDesc,
        region: listRegion,
        location: `${listRegion}, Zimbabwe`,
        coordinates: listRegion === 'Victoria Falls' ? { lat: -17.9244, lng: 25.8572 }
                    : listRegion === 'Hwange' ? { lat: -18.7300, lng: 26.9600 }
                    : listRegion === 'Eastern Highlands' ? { lat: -18.9669, lng: 32.6667 }
                    : listRegion === 'Kariba' ? { lat: -16.5167, lng: 28.8000 }
                    : listRegion === 'Great Zimbabwe' ? { lat: -20.2667, lng: 30.9333 }
                    : { lat: -17.8252, lng: 31.0335 }, // Harare fallback
        priceUSD: listPrice,
        images: [imageSource],
        category: listCat,
        highlights: hltList,
        maxCapacity: listCapacity
      });
      alert('Venture details updated successfully!');
    } else {
      // Create mode
      onAddListing({
        title: listTitle,
        description: listDesc,
        region: listRegion,
        location: `${listRegion}, Zimbabwe`,
        coordinates: listRegion === 'Victoria Falls' ? { lat: -17.9244, lng: 25.8572 }
                    : listRegion === 'Hwange' ? { lat: -18.7300, lng: 26.9600 }
                    : listRegion === 'Eastern Highlands' ? { lat: -18.9669, lng: 32.6667 }
                    : listRegion === 'Kariba' ? { lat: -16.5167, lng: 28.8000 }
                    : listRegion === 'Great Zimbabwe' ? { lat: -20.2667, lng: 30.9333 }
                    : { lat: -17.8252, lng: 31.0335 }, // Harare fallback
        durationDays: 1,
        priceUSD: listPrice,
        images: [imageSource],
        category: listCat,
        highlights: hltList,
        maxCapacity: listCapacity,
        availableDates: ['2026-06-25', '2026-06-28', '2026-07-01', '2026-07-05']
      });
      alert('Makorokoto (Congratulations)! Your tour has been published to the Atlas Zimbabwean Travel Marketplace.');
    }

    // Reset listing states
    setIsListingDrawerOpen(false);
    setEditingListing(null);
    setListTitle('');
    setListDesc('');
    setListPrice(120);
    setListImg('');
    setListCapacity(10);
    setListHighlights('');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-2 text-left">
      
      {/* 2 DISTINCT MODES: NOT REGISTERED VS REGISTERED OPERATOR BOARD */}
      {!currentUser.isOperator ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 max-w-2xl mx-auto space-y-6 shadow-2xl">
          
          <div className="text-center space-y-2 border-b border-slate-800 pb-5">
            <Landmark className="w-12 h-12 text-amber-500 mx-auto" />
            <span className="text-[10px] bg-amber-500/15 text-amber-500 px-3 py-1 rounded font-mono uppercase tracking-widest font-bold">
              Local Partnerships System
            </span>
            <h2 className="text-xl md:text-2xl font-sans font-bold text-slate-100">
              Register as Zimbabwe Tour Operator
            </h2>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Unlock the core merchant dashboard: publish short advertising reels, add luxury safaris or canopy climbing listings, and manage payments directly in USD.
            </p>
          </div>

          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-300 font-sans">1. Tour Agency / Company Name</label>
                <input
                  type="text"
                  placeholder="e.g., Zambezi River Kayak Co"
                  value={compName}
                  onChange={(e) => setCompName(e.target.value)}
                  required
                  className="w-full text-xs font-sans bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-300 font-sans">2. ZTA License Registered Number</label>
                <input
                  type="text"
                  placeholder="e.g., ZTA-REG-2026-95"
                  value={compLicense}
                  onChange={(e) => setCompLicense(e.target.value)}
                  required
                  className="w-full text-xs font-sans bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-300 font-sans">3. Company Bio & Guiding Expertise</label>
              <textarea
                placeholder="Briefly define your expertise, safaris hosted, standard safety gear provided, or region specialized in."
                value={compDesc}
                onChange={(e) => setCompDesc(e.target.value)}
                rows={3}
                className="w-full text-xs font-sans bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-slate-100 focus:outline-none focus:border-amber-500 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-300 font-sans">4. Physical Operations Office</label>
                <input
                  type="text"
                  placeholder="e.g., Stand 40, National Parks Road, Victoria Falls"
                  value={compLoc}
                  onChange={(e) => setCompLoc(e.target.value)}
                  className="w-full text-xs font-sans bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-300 font-sans">5. Contact Support Phone</label>
                <input
                  type="text"
                  placeholder="e.g., +263 77 123 4567"
                  value={compPhone}
                  onChange={(e) => setCompPhone(e.target.value)}
                  className="w-full text-xs font-sans bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100"
                />
              </div>
            </div>

            <div className="border-t border-slate-800 pt-4 flex items-center justify-between text-[11px] text-slate-400">
              <div className="flex items-center gap-1.5 ">
                <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Zimbabwe Tourism Association (ZTA) audited workspace</span>
              </div>
              <button
                type="submit"
                className="py-2.5 px-5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold font-sans text-xs uppercase tracking-wider rounded-xl transition shadow-lg shadow-amber-700/15"
              >
                Onboard Operator Profile
              </button>
            </div>

          </form>

        </div>
      ) : (
        /* REGISTERED OPERATOR CONTROL BOARD */
        <div className="space-y-6">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-500/20 text-text text-amber-500 flex items-center justify-center font-bold font-sans text-lg">
                {currentUser.operatorProfile?.companyName[0]}
              </div>
              <div>
                <h2 className="text-lg md:text-xl font-sans font-extrabold text-slate-100 uppercase tracking-tight">
                  {currentUser.operatorProfile?.companyName}
                </h2>
                <div className="flex gap-2 items-center text-[11px] text-slate-400 font-mono">
                  <span>LICENSE: {currentUser.operatorProfile?.registeredNumber}</span>
                  <span>•</span>
                  <span className="text-emerald-400">STATUS: ZTA CERTIFIED</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleCreateClick}
              className="flex items-center gap-1 text-xs py-2 px-4 bg-amber-600 hover:bg-amber-700 transition text-white font-sans font-medium rounded-xl shadow-lg shadow-amber-700/15"
            >
              <PlusCircle className="w-4 h-4" />
              Design Marketplace Listing
            </button>
          </div>

          {/* Core Analytics Blocks */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl space-y-1.5 flex flex-col justify-between">
              <div className="flex justify-between items-center text-slate-400">
                <span className="text-[10px] uppercase font-mono tracking-wider font-semibold">Active Bookings</span>
                <Users className="w-4 h-4 text-emerald-500" />
              </div>
              <div>
                <p className="text-xl font-mono font-bold text-slate-100">{myBookings.length} bookings</p>
                <p className="text-[10px] text-emerald-400 font-mono">Hosted travelers: {hostedPassengersCount}</p>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl space-y-1.5 flex flex-col justify-between">
              <div className="flex justify-between items-center text-slate-400">
                <span className="text-[10px] uppercase font-mono tracking-wider font-semibold">Live Listings</span>
                <List className="w-4 h-4 text-amber-500" />
              </div>
              <div>
                <p className="text-xl font-mono font-bold text-slate-100">{myListings.length} published</p>
                <p className="text-[10px] text-slate-400 font-sans">Active in Zimbabwe grid</p>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl space-y-1.5 flex flex-col justify-between md:col-span-2">
              <div className="flex justify-between items-center text-slate-400">
                <span className="text-[10px] uppercase font-mono tracking-wider font-semibold">Agency Revenue Ledger</span>
                <BarChart3 className="w-4 h-4 text-amber-500" />
              </div>
              <div>
                <p className="text-xl font-mono font-bold text-amber-400">${cumulativeRevenue} USD</p>
                <div className="flex gap-1.5 text-[9px] font-mono text-slate-500 tracking-wider">
                  <span>VAT COMPLIANT: YES</span>
                  <span>|</span>
                  <span>MERCHANT PAYMENTS INTEGRATED</span>
                </div>
              </div>
            </div>

          </div>

          {/* Published Excursions CRUD Section */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-sans font-bold text-sm text-slate-200 uppercase tracking-widest flex items-center gap-2">
                Your Published Excursions 🗺️
              </h3>
              <span className="text-xs font-mono text-slate-400">
                {myListings.length} Active Ventures
              </span>
            </div>

            {myListings.length === 0 ? (
              <div className="text-center py-8 bg-slate-950/40 rounded-2xl border border-slate-800/50 space-y-3">
                <p className="text-xs text-slate-400 italic">No published tours found. Click "Design Marketplace Listing" above to get started!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {myListings.map((listing) => (
                  <div key={listing.id} className="bg-slate-950 rounded-2xl border border-slate-800/60 overflow-hidden flex flex-col justify-between hover:border-slate-700/80 transition-all duration-200 group">
                    <div className="relative h-32 w-full bg-slate-900">
                      <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" referrerPolicy="no-referrer" />
                      <div className="absolute top-2.5 right-2.5 bg-slate-950/85 px-2.5 py-1 rounded-full border border-white/10 text-[10px] font-mono text-amber-400 font-bold">
                        ${listing.priceUSD} USD
                      </div>
                      <div className="absolute bottom-2 left-2 bg-slate-950/80 backdrop-blur-sm px-2 py-0.5 rounded text-[9px] font-mono font-semibold text-slate-300 uppercase tracking-wider">
                        {listing.category}
                      </div>
                    </div>
                    
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <h4 className="font-bold text-xs text-slate-200 line-clamp-1 group-hover:text-amber-400 transition-colors">
                          {listing.title}
                        </h4>
                        <p className="text-[10px] text-slate-400 line-clamp-2 mt-1 font-sans leading-relaxed">
                          {listing.description}
                        </p>
                      </div>

                      <div className="flex gap-2 border-t border-slate-900/60 pt-3">
                        <button
                          onClick={() => handleEditClick(listing)}
                          className="flex-1 flex items-center justify-center gap-1.5 text-[10px] font-semibold py-2 px-3 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 rounded-xl transition cursor-pointer"
                        >
                          <Edit className="w-3.5 h-3.5 text-amber-500" />
                          <span>Edit Details</span>
                        </button>
                        <button
                          onClick={() => onDeleteListing(listing.id)}
                          className="flex items-center justify-center p-2 bg-slate-900 hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 border border-slate-800 hover:border-rose-900/50 rounded-xl transition cursor-pointer"
                          title="Delete Listing"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Passenger Manifest and bookings checklists */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-5 rounded-3xl space-y-4">
              <h3 className="font-sans font-bold text-sm text-slate-200 uppercase tracking-widest border-b border-slate-800 pb-2">
                Tourist Check-In manifests 🎒
              </h3>

              <div className="space-y-3 max-h-96 overflow-y-auto pr-1.5 scrollbar-thin">
                {myBookings.length === 0 ? (
                  <p className="text-sm font-sans text-slate-400 italic py-6 text-center">No customers have reserved spots on your listings yet. Launch customized stories or lower prices to boost interest!</p>
                ) : (
                  myBookings.map((b) => (
                    <div
                      key={b.id}
                      className="bg-slate-950 p-4 rounded-2xl border border-slate-800/60 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs font-sans text-left"
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-amber-500">CODE: {b.id.toUpperCase()}</span>
                          <span className="text-[10px] font-mono text-slate-400">Date: {b.travelDate}</span>
                        </div>
                        <h4 className="font-bold text-slate-200">{b.listingTitle}</h4>
                        <p className="text-[11px] text-slate-400">Tourists: <strong className="text-slate-300 font-semibold">{b.touristName}</strong> ({b.ticketsCount} heads)</p>
                      </div>

                      <div className="flex flex-col md:items-end justify-between gap-1">
                        <span className="text-xs font-mono font-bold text-emerald-400">${b.pricePaidUSD} USD paid</span>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono bg-slate-900 px-2 py-1 rounded">
                          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                          <span>PASS RESERVED: OK</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Operator Quick contact card */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl space-y-4">
              <h3 className="font-sans font-bold text-sm text-slate-200 uppercase tracking-widest border-b border-slate-800 pb-2">
                Merchant Info Outlets
              </h3>

              <div className="space-y-4 text-xs font-sans text-slate-300">
                <div className="bg-slate-950 p-4 rounded-xl space-y-3 border border-slate-800/40">
                  <div className="flex items-center gap-2">
                    <PhoneCall className="w-4 h-4 text-amber-500" />
                    <span>Contact Line: {currentUser.operatorProfile?.contactPhone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <span>License Mail: {currentUser.operatorProfile?.contactEmail}</span>
                  </div>
                </div>

                <div className="bg-amber-500/5 p-4 rounded-2xl border border-amber-500/10 space-y-1 text-[11px] text-slate-400">
                  <p className="font-sans font-bold text-slate-200">🔍 Verified Operator Rules</p>
                  <p>In accordance with the Zimbabwe Tourism Authority (ZTA) policy, always ensure life-saving equipment (harness checks, rapid safety lines, life rings) is inspected 24 hours prior to launching excursions.</p>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* NEW LISTING DRAWER / DIALOG MODAL */}
      {isListingDrawerOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-900 border border-slate-800 p-6 rounded-3xl max-w-2xl w-full text-left space-y-4 shadow-2xl h-[90vh] overflow-y-auto scrollbar-thin"
          >
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-sans font-bold text-slate-100 text-base flex items-center gap-1.5">
                <Sparkles className="w-5 h-5 text-amber-500" />
                {editingListing ? 'Update Zimbabwe Wilderness Tour' : 'Build Zimbabwe Wilderness Tour'}
              </h3>
              <button
                onClick={() => setIsListingDrawerOpen(false)}
                className="text-xs text-slate-400 hover:text-slate-200"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleCreateListing} className="space-y-4 text-xs font-sans">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-300">Tour Venture Title</label>
                  <input
                    type="text"
                    placeholder="e.g., Zambezi White River rapid Kayak Expedition"
                    value={listTitle}
                    onChange={(e) => setListTitle(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-300">Select Region</label>
                  <select
                    value={listRegion}
                    onChange={(e: any) => setListRegion(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-300 focus:outline-none focus:border-amber-500"
                  >
                    <option value="Victoria Falls">Mosi-oa-Tunya (Victoria Falls)</option>
                    <option value="Hwange">Hwange Wildlife Reservation</option>
                    <option value="Kariba">Lake Kariba & Binga</option>
                    <option value="Eastern Highlands">Eastern Highlands (Nyanga/Vumba)</option>
                    <option value="Great Zimbabwe">House of Stone (Great Zimbabwe)</option>
                    <option value="Harare">Harare Capital Hub</option>
                    <option value="Bulawayo">Bulawayo City Limits</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-300">Intinerary Description Overview</label>
                <textarea
                  placeholder="Outline beautiful day-by-day guides, water rapids, safety checks, and visual highlights included."
                  value={listDesc}
                  onChange={(e) => setListDesc(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-slate-100 focus:outline-none focus:border-amber-500 resize-none font-sans"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-300">Market Price ($USD per traveler)</label>
                  <input
                    type="number"
                    value={listPrice}
                    onChange={(e) => setListPrice(parseInt(e.target.value) || 0)}
                    min="1"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-300">Total Slot Capacity</label>
                  <input
                    type="number"
                    value={listCapacity}
                    onChange={(e) => setListCapacity(parseInt(e.target.value) || 1)}
                    min="1"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-300">Category Tag</label>
                  <select
                    value={listCat}
                    onChange={(e: any) => setListCat(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-300 focus:outline-none focus:border-amber-500"
                  >
                    <option value="Adventure">Adventure Adrenaline</option>
                    <option value="Safari">Savannah Wildlife Safari</option>
                    <option value="Culture">Traditional Culture & Mbira</option>
                    <option value="Relaxation">Restful Nature Retreat</option>
                    <option value="Water">Houseboating & Yachting</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 block mb-1">Promo Cover Image</label>
                
                {listImg ? (
                  <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 h-44 group">
                    <img src={listImg} alt="Cover preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setListImg('')}
                        className="p-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-semibold font-sans flex items-center gap-1.5 transition"
                      >
                        <X className="w-4 h-4" />
                        Remove Image
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
                      isDragging
                        ? 'border-amber-500 bg-amber-500/5'
                        : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                    }`}
                  >
                    <input
                      type="file"
                      id="file-upload"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <label
                      htmlFor="file-upload"
                      className="cursor-pointer flex flex-col items-center justify-center space-y-2"
                    >
                      <Upload className="w-8 h-8 text-amber-500/80" />
                      <div className="space-y-1">
                        <p className="text-slate-200 font-medium">
                          Drag & drop your cover image here, or <span className="text-amber-500 underline">browse device</span>
                        </p>
                        <p className="text-[10px] text-slate-500">Supports PNG, JPG, WEBP formats</p>
                      </div>
                    </label>
                    
                    <div className="relative flex py-2 items-center">
                      <div className="flex-grow border-t border-slate-800/60"></div>
                      <span className="flex-shrink mx-3 text-[9px] text-slate-500 uppercase font-mono tracking-wider">or</span>
                      <div className="flex-grow border-t border-slate-800/60"></div>
                    </div>

                    <input
                      type="url"
                      placeholder="Or paste an image URL directly..."
                      value={listImg}
                      onChange={(e) => setListImg(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-amber-500"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-slate-300">Tour Highlights (One highlight per line)</label>
                <textarea
                  placeholder="e.g. Safety vest and training included.&#10;Champagne lunch at base campsite.&#10;Complimentary binocular lens use."
                  value={listHighlights}
                  onChange={(e) => setListHighlights(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-805 rounded-xl px-4 py-2 text-slate-100 focus:outline-none focus:border-amber-500 font-sans"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 font-sans font-bold text-xs text-white uppercase tracking-widest rounded-xl transition shadow-lg text-center"
              >
                {editingListing ? 'Save Venture Updates ✈️' : 'Publish New Zimbabwe Tour Venture Transact ✈️'}
              </button>

            </form>

          </motion.div>
        </div>
      )}

    </div>
  );
}
