import React, { useState } from 'react';
import { Heart, MessageCircle, Share2, Compass, Volume2, VolumeX, Play, Pause, Plus, Image as ImageIcon, Send, ArrowRight, Upload, X } from 'lucide-react';
import { Reel, TravelListing, User } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface ReelsViewProps {
  reels: Reel[];
  listings: TravelListing[];
  currentUser: User;
  onLikeReel: (id: string) => void;
  onBookListing: (listingId: string, travelDate?: string, ticketsCount?: number) => void;
  onAddReel: (reel: Omit<Reel, 'id' | 'likesCount'>) => void;
  onSelectListing: (listing: TravelListing) => void;
}

export default function ReelsView({
  reels,
  listings,
  currentUser,
  onLikeReel,
  onBookListing,
  onAddReel,
  onSelectListing
}: ReelsViewProps) {
  const [activeReelIndex, setActiveReelIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showComments, setShowComments] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const [showShareModal, setShowShareModal] = useState<string | null>(null);
  
  // Custom comments store per reel
  const [reelComments, setReelComments] = useState<Record<string, Array<{ id: string; user: string; text: string; time: string }>>>({
    'reel-1': [
      { id: '1', user: 'Farai Moyo', text: 'This was literally the best flight ever! The pilot went so close into the gorge.', time: '2h ago' },
      { id: '2', user: 'Sarah J.', text: 'Is it safe during high water season? Pls say yes cause I just booked!', time: '1h ago' }
    ],
    'reel-2': [
      { id: '1', user: 'Chipo T.', text: 'Absolutely spectacular. Walked standard distance of 15m from a white rhino!', time: '1d ago' }
    ]
  });

  // Reels creation state
  const [isCreatingReel, setIsCreatingReel] = useState(false);
  const [newReelTitle, setNewReelTitle] = useState('');
  const [newReelDesc, setNewReelDesc] = useState('');
  const [newReelCover, setNewReelCover] = useState('');
  const [newReelListingId, setNewReelListingId] = useState('');

  const [isReelDragging, setIsReelDragging] = useState(false);

  const handleReelDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsReelDragging(true);
  };

  const handleReelDragLeave = () => {
    setIsReelDragging(false);
  };

  const handleReelDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsReelDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setNewReelCover(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReelFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setNewReelCover(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const currentReel = reels[activeReelIndex];
  const linkedListing = listings.find((l) => l.id === currentReel?.listingId);

  const handleNextReel = () => {
    if (activeReelIndex < reels.length - 1) {
      setActiveReelIndex(activeReelIndex + 1);
    } else {
      setActiveReelIndex(0); // loop
    }
  };

  const handlePrevReel = () => {
    if (activeReelIndex > 0) {
      setActiveReelIndex(activeReelIndex - 1);
    } else {
      setActiveReelIndex(reels.length - 1);
    }
  };

  const handleAddComment = (reelId: string) => {
    if (!newComment.trim()) return;
    const commentItem = {
      id: Date.now().toString(),
      user: currentUser.name,
      text: newComment,
      time: 'Just now'
    };
    setReelComments({
      ...reelComments,
      [reelId]: [...(reelComments[reelId] || []), commentItem]
    });
    setNewComment('');
  };

  const handlePublishReel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReelTitle || !newReelCover) return;

    onAddReel({
      operatorId: currentUser.id,
      operatorName: currentUser.operatorProfile?.companyName || currentUser.name,
      operatorLogo: currentUser.avatar,
      coverImage: newReelCover || 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?q=80&w=800',
      title: newReelTitle,
      description: newReelDesc,
      listingId: newReelListingId || undefined
    });

    // Reset states
    setIsCreatingReel(false);
    setNewReelTitle('');
    setNewReelDesc('');
    setNewReelCover('');
    setNewReelListingId('');
  };

  // Preset stock cover images for operators to choose easily
  const presetCovers = [
    { url: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?q=80&w=400', label: 'Sunset Savannah' },
    { url: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?q=80&w=400', label: 'Elephants Wilds' },
    { url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?q=80&w=400', label: 'Misty Canopy Tree Forest' },
    { url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=400', label: 'Lake Wave' },
    { url: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?q=80&w=400', label: 'Great Ruins granite walls' }
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start h-full max-w-6xl mx-auto py-4">
      
      {/* Visual mobile simulated phone viewport container representing the active reel */}
      <div className="w-full lg:w-2/5 flex flex-col items-center">
        
        <div className="flex justify-between items-center w-full max-w-sm mb-3">
          <h2 className="text-lg font-sans font-medium text-slate-100 flex items-center gap-2">
            <Compass className="w-5 h-5 text-amber-500 animate-spin" style={{ animationDuration: '6s' }} />
            Showcase Reels
          </h2>
          {currentUser.isOperator && (
            <button
              onClick={() => setIsCreatingReel(true)}
              className="flex items-center gap-1 text-xs py-1.5 px-3 bg-amber-600 hover:bg-amber-700 transition font-sans font-medium text-white rounded-full shadow-md"
            >
              <Plus className="w-3.5 h-3.5" />
              Publish Reel
            </button>
          )}
        </div>

        {/* The Instagram Live Emulator Frame */}
        <div className="relative w-full max-w-sm aspect-[9/16] bg-slate-900 rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)] border border-slate-800">
          
          <AnimatePresence mode="wait">
            {currentReel && (
              <motion.div
                key={currentReel.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.3 }}
                className="w-full h-full relative"
              >
                {/* Simulated ambient zooming visual image backdrop */}
                <img
                  src={currentReel.coverImage}
                  alt={currentReel.title}
                  className={`w-full h-full object-cover transition-all duration-1000 ${isPlaying ? 'scale-105' : 'scale-100'}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/40 pointer-events-none" />

                {/* Simulated playback visual overlay */}
                <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
                  <div className="flex items-center gap-2">
                    <img
                      src={currentReel.operatorLogo}
                      alt={currentReel.operatorName}
                      className="w-8 h-8 rounded-full border border-amber-500 object-cover"
                    />
                    <div className="text-left">
                      <p className="text-xs font-sans font-semibold text-white truncate max-w-[150px]">{currentReel.operatorName}</p>
                      <p className="text-[10px] text-slate-300 font-mono">Zimbabwe Local Partner</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsMuted(!isMuted)}
                      className="p-1.5 rounded-full bg-black/40 text-white backdrop-blur-md border border-white/10 hover:bg-black/60 transition"
                    >
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
                    </button>
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="p-1.5 rounded-full bg-black/40 text-white backdrop-blur-md border border-white/10 hover:bg-black/60 transition"
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-amber-400 fill-amber-400" />}
                    </button>
                  </div>
                </div>

                {/* Right quick reaction buttons column (Liking, Comments, Shares, Tours Link) */}
                <div className="absolute right-3 bottom-24 flex flex-col gap-5 items-center z-10">
                  <button
                    onClick={() => onLikeReel(currentReel.id)}
                    className="group flex flex-col items-center gap-1 text-white hover:text-rose-500 transition"
                  >
                    <div className={`p-3 rounded-full backdrop-blur-md border hover:scale-110 active:scale-90 transition ${currentReel.hasLiked ? 'bg-rose-500/20 border-rose-500 text-rose-500' : 'bg-black/40 border-white/10'}`}>
                      <Heart className={`w-5 h-5 ${currentReel.hasLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                    </div>
                    <span className="text-[11px] font-mono">{currentReel.likesCount}</span>
                  </button>

                  <button
                    onClick={() => setShowComments(showComments === currentReel.id ? null : currentReel.id)}
                    className="flex flex-col items-center gap-1 text-white hover:text-sky-400 transition"
                  >
                    <div className={`p-3 rounded-full backdrop-blur-md border transition ${showComments === currentReel.id ? 'bg-sky-500/20 border-sky-500 text-sky-400' : 'bg-black/40 border-white/10'}`}>
                      <MessageCircle className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-mono">{(reelComments[currentReel.id] || []).length}</span>
                  </button>

                  <button
                    onClick={() => setShowShareModal(showShareModal === currentReel.id ? null : currentReel.id)}
                    className="flex flex-col items-center gap-1 text-white hover:text-amber-400 transition"
                  >
                    <div className={`p-3 rounded-full backdrop-blur-md border bg-black/40 border-white/10 transition`}>
                      <Share2 className="w-5 h-5" />
                    </div>
                    <span className="text-[11px]">Share</span>
                  </button>
                </div>

                {/* Bottom caption description area */}
                <div className="absolute left-4 right-16 bottom-4 flex flex-col items-start z-10 text-left bg-gradient-to-t from-slate-900/90 to-transparent p-3 rounded-xl">
                  <h3 className="text-sm font-sans font-bold text-amber-400 truncate w-full">{currentReel.title}</h3>
                  <p className="text-xs text-slate-100 line-clamp-3 mt-1 leading-relaxed font-sans">{currentReel.description}</p>
                  
                  {linkedListing && (
                    <button
                      onClick={() => onSelectListing(linkedListing)}
                      className="mt-3 flex items-center justify-between w-full bg-emerald-600 text-white rounded-lg p-2 hover:bg-emerald-500 transition shadow-lg text-xs font-sans font-medium"
                    >
                      <div className="flex flex-col text-left">
                        <span className="text-[10px] text-emerald-100 uppercase tracking-widest">Featured Tour</span>
                        <span className="font-semibold truncate max-w-[140px]">{linkedListing.title}</span>
                      </div>
                      <div className="flex items-center gap-1 font-mono font-bold bg-black/20 px-2 py-1 rounded">
                        <span>${linkedListing.priceUSD}</span>
                        <ArrowRight className="w-3 h-3 text-emerald-200" />
                      </div>
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Swipe helper buttons inside emulator */}
          <div className="absolute bottom-20 left-4 flex gap-2">
            <button
              onClick={handlePrevReel}
              className="text-[11px] px-2.5 py-1 bg-black/60 rounded border border-white/10 text-slate-300 hover:text-white transition font-mono"
            >
              ▲ Prev
            </button>
            <button
              onClick={handleNextReel}
              className="text-[11px] px-2.5 py-1 bg-black/60 rounded border border-white/10 text-slate-300 hover:text-white transition font-mono"
            >
              ▼ Next
            </button>
          </div>
        </div>

      </div>

      {/* Right expanded panel for details, comments, and creation forms */}
      <div className="w-full lg:w-3/5 space-y-4">
        
        {/* Comments Overlay Drawer */}
        {showComments && currentReel && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl space-y-4 text-left"
          >
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-sans font-semibold text-slate-100 flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-sky-400" />
                Comments regarding "{currentReel.title}"
              </h3>
              <span className="text-xs font-mono text-slate-400">{(reelComments[currentReel.id] || []).length} comment(s)</span>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
              {(reelComments[currentReel.id] || []).length === 0 ? (
                <p className="text-sm text-slate-400 italic">No comments yet. Start the conversation!</p>
              ) : (
                (reelComments[currentReel.id] || []).map((cmt) => (
                  <div key={cmt.id} className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/40 space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-sans font-bold text-amber-500">{cmt.user}</span>
                      <span className="text-[10px] font-mono text-slate-500">{cmt.time}</span>
                    </div>
                    <p className="text-sm text-slate-200 font-sans">{cmt.text}</p>
                  </div>
                ))
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Share your Zimbabwean experience..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddComment(currentReel.id)}
                className="flex-1 text-sm bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 focus:outline-none focus:border-sky-500 font-sans"
              />
              <button
                onClick={() => handleAddComment(currentReel.id)}
                className="p-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl transition flex items-center justify-center shadow-lg"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* Share Modal Dialog */}
        {showShareModal && currentReel && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl text-left"
          >
            <h3 className="font-sans font-semibold text-slate-100 mb-3 flex items-center gap-2">
              <Share2 className="w-4 h-4 text-amber-500" />
              Share Operator Advertisement
            </h3>
            <p className="text-xs text-slate-400 mb-3">Share this breathtaking tour operator reel across media channels:</p>
            <div className="grid grid-cols-2 gap-2 mb-4">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`Check out ${currentReel.operatorName}'s tour: "${currentReel.title}" of Zimbabwe!`);
                  alert('Share link copied to clipboard!');
                  setShowShareModal(null);
                }}
                className="p-2.5 bg-slate-950 hover:bg-slate-800 rounded-xl text-xs font-sans text-slate-200 border border-slate-800 text-center transition"
              >
                Copy Link 🔗
              </button>
              <button
                onClick={() => {
                  alert(`Successfully simulated messaging payload inside iFrame mock!`);
                  setShowShareModal(null);
                }}
                className="p-2.5 bg-green-700/20 text-green-400 hover:bg-green-700/30 rounded-xl text-xs font-sans border border-green-800/40 text-center transition"
              >
                Share via WhatsApp
              </button>
            </div>
          </motion.div>
        )}

        {/* Linked Listing Quick View */}
        {linkedListing && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 text-left space-y-3 backdrop-blur-sm">
            <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-500 bg-emerald-500/15 px-2 py-1 rounded">Included Booking Integration</span>
            <div className="flex gap-4 items-center">
              <img
                src={linkedListing.images[0]}
                alt={linkedListing.title}
                className="w-16 h-16 rounded-xl object-cover border border-slate-800"
              />
              <div className="flex-1">
                <h4 className="text-base font-sans font-bold text-slate-100">{linkedListing.title}</h4>
                <p className="text-xs text-slate-400">{linkedListing.location}</p>
                <div className="flex gap-2 mt-1">
                  <span className="text-[10px] font-mono text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">{linkedListing.category}</span>
                  <span className="text-[10px] font-mono text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">{linkedListing.durationDays} day(s)</span>
                </div>
              </div>
            </div>
            
            <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{linkedListing.description}</p>

            <div className="flex justify-between items-center border-t border-slate-800pt3 pt-3">
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400">Total Price</span>
                <span className="text-lg font-mono font-bold text-amber-400">${linkedListing.priceUSD} USD</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => onSelectListing(linkedListing)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 rounded-xl transition"
                >
                  Full Details
                </button>
                <button
                  onClick={() => onBookListing(linkedListing.id)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white rounded-xl transition shadow-lg shadow-emerald-700/20"
                >
                  Instant Book
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Reels creation form overlays */}
        {isCreatingReel && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl text-left space-y-4"
          >
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-sans font-bold text-lg text-slate-100 flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-amber-500" />
                Publish Custom Tour Reel
              </h3>
              <button onClick={() => setIsCreatingReel(false)} className="text-xs text-slate-400 hover:text-slate-200">
                Cancel
              </button>
            </div>

            <form onSubmit={handlePublishReel} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-sans text-slate-300">Reel Caption Header</label>
                <input
                  type="text"
                  placeholder="e.g., Flying high with wild eagles!"
                  value={newReelTitle}
                  onChange={(e) => setNewReelTitle(e.target.value)}
                  required
                  className="w-full text-sm bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 focus:outline-none focus:border-amber-500 font-sans"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-sans text-slate-300">Media Advertisement Caption (TikTok/Insta format)</label>
                <textarea
                  placeholder="Insert amazing details, what operators are like, and hashtags! e.g., #VictoriaFalls #BeautifulZimbabwe #Safari"
                  value={newReelDesc}
                  onChange={(e) => setNewReelDesc(e.target.value)}
                  rows={2}
                  className="w-full text-sm bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-slate-100 focus:outline-none focus:border-amber-500 font-sans resize-none"
                />
              </div>

              <div className="space-y-3">
                <label className="text-xs font-sans text-slate-300 block mb-1">Select or Upload a Cover Image</label>
                
                {/* Preset Stocks */}
                <div>
                  <p className="text-[10px] text-slate-400 mb-1.5 font-mono">Option A: Choose from our stock library</p>
                  <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-thin">
                    {presetCovers.map((cover, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setNewReelCover(cover.url)}
                        className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition ${newReelCover === cover.url ? 'border-amber-500 scale-95' : 'border-transparent opacity-85 hover:opacity-100'}`}
                      >
                        <img src={cover.url} alt={cover.label} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* File Upload / Input */}
                <div>
                  <p className="text-[10px] text-slate-400 mb-1.5 font-mono">Option B: Upload from device storage / paste URL</p>
                  
                  {newReelCover && !presetCovers.some(pc => pc.url === newReelCover) && (newReelCover.startsWith('data:') || newReelCover.startsWith('blob:')) ? (
                    <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 h-36 group">
                      <img src={newReelCover} alt="Reel cover preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => setNewReelCover('')}
                          className="p-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-semibold font-sans flex items-center gap-1.5 transition"
                        >
                          <X className="w-3.5 h-3.5" />
                          Clear Upload
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      onDragOver={handleReelDragOver}
                      onDragLeave={handleReelDragLeave}
                      onDrop={handleReelDrop}
                      className={`border-2 border-dashed rounded-xl p-4 text-center transition-all ${
                        isReelDragging
                          ? 'border-amber-500 bg-amber-500/5'
                          : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                      }`}
                    >
                      <input
                        type="file"
                        id="reel-file-upload"
                        accept="image/*"
                        onChange={handleReelFileChange}
                        className="hidden"
                      />
                      <label
                        htmlFor="reel-file-upload"
                        className="cursor-pointer flex flex-col items-center justify-center space-y-1.5"
                      >
                        <Upload className="w-6 h-6 text-amber-500/80" />
                        <div className="space-y-0.5">
                          <p className="text-slate-200 text-xs font-medium">
                            Drag & drop or <span className="text-amber-500 underline">browse device</span>
                          </p>
                        </div>
                      </label>
                      
                      <div className="relative flex py-1.5 items-center">
                        <div className="flex-grow border-t border-slate-800/60"></div>
                        <span className="flex-shrink mx-2 text-[8px] text-slate-500 uppercase font-mono tracking-wider">or</span>
                        <div className="flex-grow border-t border-slate-800/60"></div>
                      </div>

                      <input
                        type="url"
                        placeholder="Paste cover image URL..."
                        value={newReelCover}
                        onChange={(e) => setNewReelCover(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 text-xs focus:outline-none focus:border-amber-500 font-sans"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-sans text-slate-300">Link to Marketplace Listing (highly recommended)</label>
                <select
                  value={newReelListingId}
                  onChange={(e) => setNewReelListingId(e.target.value)}
                  className="w-full text-sm bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-300 focus:outline-none focus:border-amber-500"
                >
                  <option value="">-- No linked listing (pure ad) --</option>
                  {listings
                    .filter((l) => l.operatorId === currentUser.id)
                    .map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.title} (${l.priceUSD})
                      </option>
                    ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white text-sm font-semibold rounded-xl transition shadow-lg shadow-amber-700/20"
              >
                Publish Campaign Reel ✈️
              </button>
            </form>
          </motion.div>
        )}

        {/* Informative Marketplace Tips */}
        <div className="bg-slate-900/30 border border-slate-800/40 rounded-3xl p-5 text-left text-slate-400 space-y-2 text-xs">
          <p className="font-sans font-medium text-slate-300">💡 Guide for Discovering Zimbabwe</p>
          <p>This Instagram-inspired advertisement system allows certified local operators to upload short bite-sized tours representing actual scenery in Victoria Falls, Hwange, and Vumba. Toggle "Operator mode" to register your tour agency and start uploading custom campaign reels!</p>
        </div>

      </div>

    </div>
  );
}
