import React, { useState } from 'react';
import { Calendar, Users, FileText, CheckCircle2, Ticket, QrCode, Trash2, ArrowUpRight, DollarSign, Star } from 'lucide-react';
import { Booking, TravelListing } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface MyBookingsProps {
  bookings: Booking[];
  onCancelBooking: (id: string) => void;
  listings: TravelListing[];
}

export default function MyBookings({ bookings, onCancelBooking, listings }: MyBookingsProps) {
  const [selectedTicket, setSelectedTicket] = useState<Booking | null>(null);
  const [reviewModalBooking, setReviewModalBooking] = useState<Booking | null>(null);
  const [givenRating, setGivenRating] = useState<number>(5);
  const [reviewerComment, setReviewerComment] = useState<string>('');
  
  // Custom reviews list to mock storage feedback
  const [reviewedBookings, setReviewedBookings] = useState<Record<string, { rating: number; comment: string }>>({});

  const handlePublishReview = (bookingId: string) => {
    if (!reviewModalBooking) return;
    setReviewedBookings({
      ...reviewedBookings,
      [bookingId]: { rating: givenRating, comment: reviewerComment }
    });
    setReviewModalBooking(null);
    setReviewerComment('');
    alert('Siyabonga/Tatenda! Your certified operator review has been published.');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-2 text-left animate-fade-in">
      
      {/* Title block */}
      <div className="space-y-1">
        <h2 className="text-xl md:text-2xl font-sans font-extrabold text-slate-100 flex items-center gap-2">
          <Ticket className="w-6 h-6 text-amber-500" />
          My Scheduled Sights
        </h2>
        <p className="text-xs text-slate-400">
          Manage your registered local tours, download printable boarding certificates, and leave operator trust ratings.
        </p>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-slate-900/35 border border-slate-800 rounded-3xl p-12 text-center space-y-3">
          <Ticket className="w-12 h-12 text-slate-700 mx-auto" />
          <p className="text-sm font-sans text-slate-400 italic">Mauya! You have no active tour bookings yet.</p>
          <p className="text-xs text-slate-500 font-sans max-w-sm mx-auto">Discover beautiful wildlife tours in the Marketplace or tap visual Stories to explore local operators.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Bookings Tracker Column */}
          <div className="lg:col-span-2 space-y-4">
            
            <div className="flex justify-between items-center text-xs font-mono text-slate-500 pb-1.5 border-b border-slate-800/40">
              <span>ACTIVE DEPARTURES</span>
              <span>{bookings.length} BOOKING(S) TOTAL</span>
            </div>

            <div className="space-y-4">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className={`bg-slate-900 rounded-3xl p-5 border transition duration-300 relative overflow-hidden flex flex-col md:flex-row gap-4 items-start ${b.status === 'cancelled' ? 'border-red-950/40 opacity-70' : 'border-slate-850 hover:border-slate-700'}`}
                >
                  
                  {/* Tour picture */}
                  <img
                    src={b.listingImage}
                    alt={b.listingTitle}
                    className="w-20 h-20 rounded-2xl object-cover border border-slate-800/80 mt-1 shrink-0"
                  />

                  {/* Booking details info */}
                  <div className="flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-950 px-2.5 py-1 rounded border border-slate-800">
                        BOOKING ID: {b.id.toUpperCase()}
                      </span>
                      {b.status === 'confirmed' && (
                        <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/15 uppercase">
                          ✓ Confirmed Spot
                        </span>
                      )}
                      {b.status === 'cancelled' && (
                        <span className="text-[9px] font-mono font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded-full border border-red-500/15 uppercase">
                          ✕ Cancelled
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-sans font-bold text-slate-100">
                      {b.listingTitle}
                    </h3>

                    <p className="text-xs text-slate-400 font-sans">
                      Provided by: <span className="text-slate-200 font-semibold">{b.operatorName}</span>
                    </p>

                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-2 text-[11px] font-sans text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-amber-500" />
                        Date: {new Date(b.travelDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-slate-500" />
                        {b.ticketsCount} Passenger(s)
                      </span>
                      <span className="flex items-center gap-1 font-mono text-amber-500 uppercase">
                        💳 Pay method: {b.paymentMethod}
                      </span>
                    </div>

                    {/* Bottom control links */}
                    {b.status === 'confirmed' && (
                      <div className="flex flex-wrap gap-2 pt-3">
                        <button
                          onClick={() => setSelectedTicket(b)}
                          className="px-3.5 py-1.5 bg-slate-950 hover:bg-slate-800 text-[11px] font-medium text-slate-200 border border-slate-800 rounded-xl transition"
                        >
                          Show Boarding Pass 🎫
                        </button>
                        
                        {reviewedBookings[b.id] ? (
                          <div className="flex items-center gap-1 text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-1 rounded">
                            Our review: {reviewedBookings[b.id].rating}★
                          </div>
                        ) : (
                          <button
                            onClick={() => setReviewModalBooking(b)}
                            className="px-3.5 py-1.5 bg-slate-950 hover:bg-slate-800 text-[11px] font-medium text-amber-400 border border-amber-950/20 rounded-xl transition"
                          >
                            Add Operator Review ★
                          </button>
                        )}

                        <button
                          onClick={() => onCancelBooking(b.id)}
                          className="px-3 py-1.5 bg-red-950/25 hover:bg-red-950/50 border border-red-900/40 text-red-400 text-[11px] rounded-xl transition flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          Cancel trip
                        </button>
                      </div>
                    )}

                  </div>

                </div>
              ))}
            </div>

          </div>

          {/* Right Digital Ticket Overlay */}
          <div className="space-y-4">
            
            <AnimatePresence mode="wait">
              {selectedTicket ? (
                <motion.div
                  key={selectedTicket.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl relative text-left"
                >
                  {/* Decorative circle clips to simulate analog punch pass ticket */}
                  <div className="absolute -left-3 top-1/2 w-6 h-6 bg-slate-950 rounded-full border border-slate-800" />
                  <div className="absolute -right-3 top-1/2 w-6 h-6 bg-slate-950 rounded-full border border-slate-800" />

                  <div className="text-center border-b border-dashed border-slate-800 pb-5">
                    <span className="text-[10px] bg-amber-500/20 text-amber-500 px-3 py-1 rounded font-mono uppercase tracking-widest font-bold">
                      Boarding Ticket Entry
                    </span>
                    <h3 className="font-sans font-bold text-slate-100 text-base mt-3 leading-tight">
                      {selectedTicket.listingTitle}
                    </h3>
                    <p className="text-xs text-slate-400 font-mono mt-1">OPERATOR: {selectedTicket.operatorName.toUpperCase()}</p>
                  </div>

                  <div className="space-y-4 pt-5 text-xs text-slate-300">
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">Passenger Name</p>
                        <p className="font-sans font-semibold text-slate-200">{selectedTicket.touristName}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">Booking Code</p>
                        <p className="font-mono font-bold text-amber-400">{selectedTicket.id.toUpperCase()}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">Departure Date</p>
                        <p className="font-sans font-semibold text-slate-200">
                          {new Date(selectedTicket.travelDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">Traveler Total</p>
                        <p className="font-mono font-bold text-slate-200">{selectedTicket.ticketsCount} passenger(s)</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t border-slate-850 pt-4">
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">Paid Amount</p>
                        <p className="font-mono font-bold text-emerald-400">${selectedTicket.priceUSD} USD</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">Mobile Merchant Reference</p>
                        <p className="font-mono text-slate-400">TXN-ZTA-{selectedTicket.id.substring(4)}</p>
                      </div>
                    </div>

                    {/* Analog-like simulated Boardy QR Code */}
                    <div className="flex flex-col items-center justify-center pt-4 border-t border-dashed border-slate-800 space-y-2">
                      <div className="p-3 bg-white rounded-2xl shadow border border-slate-200">
                        <QrCode className="w-24 h-24 text-slate-950" />
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 uppercase">Present QR Code to Zimbabwe Guide on boarding</span>
                    </div>

                    <div className="flex justify-between gap-2 pt-2">
                      <button
                        onClick={() => window.print()}
                        className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 font-sans font-bold text-[10px] text-center text-slate-300 rounded-lg transition"
                      >
                        Print Ticket 📥
                      </button>
                      <button
                        onClick={() => setSelectedTicket(null)}
                        className="py-2 px-3 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-xs font-sans text-slate-400 rounded-lg"
                      >
                        Close
                      </button>
                    </div>

                  </div>

                </motion.div>
              ) : (
                <motion.div
                  key="empty-ticket"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-slate-900/35 border border-slate-800 rounded-3xl p-6 text-center space-y-2 text-slate-500 text-xs italic"
                >
                  <Ticket className="w-10 h-10 text-slate-700 mx-auto" />
                  <p>Click "Show Boarding Pass" on any tour to generate your printable digital entry ticket with boarding QR codes.</p>
                </motion.div>
              )}
            </AnimatePresence>

          </div>

        </div>
      )}

      {/* Review Modal Backdrop Dialog */}
      {reviewModalBooking && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-900 border border-slate-800 p-6 rounded-3xl max-w-md w-full text-left space-y-4 shadow-2xl"
          >
            <h3 className="font-sans font-bold text-slate-100 text-base border-b border-slate-850 pb-2.5">
              Review Tour Operator
            </h3>
            
            <p className="text-xs text-slate-300 font-sans">
              Share your feedback regarding your trip "{reviewModalBooking.listingTitle}" provided by {reviewModalBooking.operatorName}.
            </p>

            <div className="space-y-4">
              
              {/* Rating Star list selector */}
              <div className="space-y-1">
                <label className="text-[11px] text-slate-400 font-sans font-semibold">GIVE TRUST RATING</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((stars) => (
                    <button
                      key={stars}
                      onClick={() => setGivenRating(stars)}
                      className="p-1 text-amber-500 hover:scale-110 active:scale-95 transition"
                    >
                      <Star className={`w-6 h-6 ${givenRating >= stars ? 'fill-amber-500 text-amber-500' : 'text-slate-600'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] text-slate-400 font-sans font-semibold text-slate-400">YOUR REVIEW COMMENTS</label>
                <textarea
                  placeholder="Tell other travelers about your guide, the scenery, and safety measures..."
                  value={reviewerComment}
                  onChange={(e) => setReviewerComment(e.target.value)}
                  rows={3}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 focus:outline-none focus:border-amber-500 font-sans resize-none"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => setReviewModalBooking(null)}
                  className="px-4 py-2 bg-slate-950 text-slate-400 hover:text-slate-200 hover:bg-slate-900 rounded-xl border border-slate-850 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handlePublishReview(reviewModalBooking.id)}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-505 text-slate-950 font-bold rounded-xl transition shadow-lg"
                >
                  Publish Review ★
                </button>
              </div>

            </div>

          </motion.div>
        </div>
      )}

    </div>
  );
}
