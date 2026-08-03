import { pgTable, text, integer, boolean, real, timestamp, jsonb } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  avatar: text('avatar').notNull(),
  isOperator: boolean('is_operator').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const tourOperators = pgTable('tour_operators', {
  id: text('id').primaryKey(),
  companyName: text('company_name').notNull(),
  description: text('description').notNull(),
  logo: text('logo').notNull(),
  registeredNumber: text('registered_number').notNull(),
  location: text('location').notNull(),
  contactEmail: text('contact_email').notNull(),
  contactPhone: text('contact_phone').notNull(),
  revenue: integer('revenue').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const travelListings = pgTable('travel_listings', {
  id: text('id').primaryKey(),
  operatorId: text('operator_id').notNull(),
  operatorName: text('operator_name').notNull(),
  operatorLogo: text('operator_logo').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  location: text('location').notNull(),
  region: text('region').notNull(),
  lat: real('lat').notNull(),
  lng: real('lng').notNull(),
  durationDays: integer('duration_days').notNull(),
  priceUSD: integer('price_usd').notNull(),
  images: jsonb('images').$type<string[]>().notNull(),
  category: text('category').notNull(),
  highlights: jsonb('highlights').$type<string[]>().notNull(),
  maxCapacity: integer('max_capacity').notNull(),
  availableDates: jsonb('available_dates').$type<string[]>().notNull(),
  rating: real('rating').default(5.0),
  reviewCount: integer('review_count').default(0),
  isTravelersChoice: boolean('is_travelers_choice').default(false),
  freeCancellation: boolean('free_cancellation').default(true),
  badgeText: text('badge_text'),
  reviews: jsonb('reviews').$type<Array<{
    id: string;
    author: string;
    avatar: string;
    rating: number;
    date: string;
    comment: string;
  }>>(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const reels = pgTable('reels', {
  id: text('id').primaryKey(),
  operatorId: text('operator_id').notNull(),
  operatorName: text('operator_name').notNull(),
  operatorLogo: text('operator_logo').notNull(),
  videoUrl: text('video_url'),
  coverImage: text('cover_image').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  likesCount: integer('likes_count').default(0).notNull(),
  listingId: text('listing_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const bookings = pgTable('bookings', {
  id: text('id').primaryKey(),
  listingId: text('listing_id').notNull(),
  listingTitle: text('listing_title').notNull(),
  listingImage: text('listing_image').notNull(),
  pricePaidUSD: integer('price_paid_usd').notNull(),
  travelDate: text('travel_date').notNull(),
  touristId: text('tourist_id'),
  touristName: text('tourist_name').notNull(),
  touristEmail: text('tourist_email'),
  operatorId: text('operator_id').notNull(),
  operatorName: text('operator_name').notNull(),
  status: text('status').notNull(),
  ticketsCount: integer('tickets_count').default(1).notNull(),
  paymentMethod: text('payment_method').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
