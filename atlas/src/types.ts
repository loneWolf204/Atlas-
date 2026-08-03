export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  isOperator: boolean;
  operatorProfile?: TourOperator;
}

export interface TourOperator {
  id: string; // matches User.id if self-owned
  companyName: string;
  description: string;
  logo: string;
  registeredNumber: string;
  location: string;
  contactEmail: string;
  contactPhone: string;
  revenue?: number;
}

export interface TravelListing {
  id: string;
  operatorId: string;
  operatorName: string;
  operatorLogo: string;
  title: string;
  description: string;
  location: string;
  region: 'Victoria Falls' | 'Hwange' | 'Kariba' | 'Eastern Highlands' | 'Great Zimbabwe' | 'Harare' | 'Bulawayo' | 'Other';
  coordinates: {
    lat: number;
    lng: number;
  };
  durationDays: number;
  priceUSD: number;
  images: string[];
  category: 'Adventure' | 'Safari' | 'Culture' | 'Relaxation' | 'Water';
  highlights: string[];
  maxCapacity: number;
  availableDates: string[];
  rating?: number; // e.g., 4.9
  reviewCount?: number; // e.g., 184
  isTravelersChoice?: boolean;
  freeCancellation?: boolean;
  badgeText?: string;
  reviews?: {
    id: string;
    author: string;
    avatar: string;
    rating: number;
    date: string;
    comment: string;
  }[];
}

export interface Reel {
  id: string;
  operatorId: string;
  operatorName: string;
  operatorLogo: string;
  videoUrl?: string; // Optional if we use static image slides as cinematic reels
  coverImage: string;
  title: string;
  description: string;
  likesCount: number;
  hasLiked?: boolean;
  listingId?: string; // Links to a marketplace booking
}

export interface Booking {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  pricePaidUSD: number;
  travelDate: string;
  touristId?: string;
  touristName: string;
  touristEmail?: string;
  operatorId: string;
  operatorName: string;
  status: 'confirmed' | 'pending' | 'cancelled';
  ticketsCount: number;
  paymentMethod: string;
  createdAt?: string;
}

export interface TravelNews {
  title: string;
  summary: string;
  source: string;
  date: string;
  category: 'Aviation' | 'Wildlife' | 'Festival' | 'Business' | 'Advisory' | 'Nature';
}

export interface GPSLocation {
  lat: number;
  lng: number;
  granted: boolean;
  accuracy?: number;
}
