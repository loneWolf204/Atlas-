import { TravelListing, Reel, TravelNews, Booking } from './types';

// Coordinates of major Zimbabwean tourist nodes for distance tracking:
// Harare (Capital): -17.8252, 31.0335
// Bulawayo: -20.1500, 28.5833
// Mutare (Eastern Highlands): -18.9669, 32.6667
// Victoria Falls: -17.9244, 25.8572
// Hwange Safari: -18.7300, 26.9600
// Great Zimbabwe (Masvingo): -20.2667, 30.9333
// Lake Kariba: -16.5167, 28.8000

export const INITIAL_LISTINGS: TravelListing[] = [
  {
    id: 'listing-1',
    operatorId: 'op-1',
    operatorName: 'Zambezi Heli-Adventures',
    operatorLogo: 'https://images.unsplash.com/photo-1557053910-d9eebed17765?auto=format&fit=crop&q=80&w=100',
    title: 'The Flight of Angels: Victoria Falls Helicopter Glide',
    description: 'Experience the spectacular birds-eye view of the world’s largest sheet of falling water, coined by David Livingstone as a sight "so lovely it must have been gazed upon by angels in their flight." This curated flight includes a 15-minute aerial sweep over the main falls, the boiling pot, and the surrounding Zambezi National Park, followed by a champagne celebration.',
    location: 'Victoria Falls, Zimbabwe',
    region: 'Victoria Falls',
    coordinates: { lat: -17.9244, lng: 25.8572 },
    durationDays: 1,
    priceUSD: 165,
    images: [
      'https://images.unsplash.com/photo-1481487196290-c152efe083f5?auto=format&fit=crop&q=80&w=1000', // Aerial view helicoptor falls vibe
      'https://images.unsplash.com/photo-1549180030-48bf079fb38a?auto=format&fit=crop&q=80&w=1000'
    ],
    category: 'Adventure',
    highlights: [
      'Specially designed helicopters with bubble windows for perfect panoramic shots.',
      'Experienced Zimbabwean pilot narrating the geological history.',
      'Champagne launch at the private Zambezi heli-pad.',
      'Included luxury return transfer from your lodge in Vic Falls.'
    ],
    maxCapacity: 6,
    availableDates: ['2026-06-20', '2026-06-21', '2026-06-22', '2026-06-25', '2026-06-28'],
    rating: 4.95,
    reviewCount: 312,
    isTravelersChoice: true,
    freeCancellation: true,
    badgeText: "Travelers' Choice Best of the Best 2026",
    reviews: [
      {
        id: 'rev-1',
        author: 'Sarah M. (UK)',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150',
        rating: 5,
        date: 'June 2026',
        comment: 'Unbelievable flight! Flying right over the spray of Victoria Falls was a bucket-list moment. The pilot was super knowledgeable and smooth.'
      },
      {
        id: 'rev-2',
        author: 'David & Helen K.',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150',
        rating: 5,
        date: 'May 2026',
        comment: 'Worth every cent! The champagne toast afterwards made it feel like a royal VIP tour.'
      }
    ]
  },
  {
    id: 'listing-2',
    operatorId: 'op-2',
    operatorName: 'Hwange Wilderness Safaris',
    operatorLogo: 'https://images.unsplash.com/photo-1614027164847-1b2809eb7b9b?auto=format&fit=crop&q=80&w=100',
    title: 'Rhino Tracking & Walking Safari in Hwange Wilds',
    description: 'Dive deep into Hwange National Park, home to over 40,000 elephants and one of Zimbabwe’s last remaining thriving black rhino sanctuaries. Under the strict eye and protection of our certified senior ranger, track the majestic white and black rhinos on foot. Experience the exhilarating feeling of hearing the savannah rustle and getting within close visual encounters of African wildlife.',
    location: 'Hwange National Park, Zimbabwe',
    region: 'Hwange',
    coordinates: { lat: -18.7300, lng: 26.9600 },
    durationDays: 3,
    priceUSD: 450,
    images: [
      'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&q=80&w=1000', // Beautiful elephant sunset
      'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=1000'
    ],
    category: 'Safari',
    highlights: [
      'Track rhinos on-foot with professional, gun-carrying National Park Rangers.',
      'Spend 2 nights under the stars in a luxury canvas eco-camp.',
      'Observe big predator actions at the famous Nyamandlovu Pan.',
      'Gourmet open-braai bush dinners cooked on acacia embers.'
    ],
    maxCapacity: 8,
    availableDates: ['2026-06-22', '2026-06-26', '2026-07-02', '2026-07-05'],
    rating: 4.9,
    reviewCount: 184,
    isTravelersChoice: true,
    freeCancellation: true,
    badgeText: "Travelers' Choice 2026",
    reviews: [
      {
        id: 'rev-3',
        author: 'Patrick O.',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150',
        rating: 5,
        date: 'May 2026',
        comment: 'Tracking rhinos on foot with Guide Blessing was the highlight of my life. Unrivalled safari experience.'
      }
    ]
  },
  {
    id: 'listing-3',
    operatorId: 'op-3',
    operatorName: 'Vumba Canopy & Sky Climbers',
    operatorLogo: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=100',
    title: 'Vumba Cloud Forest Canopy Zipline & Botanical Trail',
    description: 'Fly through the misty canopy of the Eastern Highlands! Vumba (Shona for "Mist") offers a cool, lush, evergreen microclimate filled with ancient tree ferns, wild orchids, and rare Samango monkeys. This high-wire canopy zipline trail includes 6 high-speed cables suspended over visual pristine forest gorges, finished with a traditional high tea with local Vumba-grown coffee and mountain scones.',
    location: 'Bunga Forest, Vumba Mountains, Zimbabwe',
    region: 'Eastern Highlands',
    coordinates: { lat: -18.9669, lng: 32.6667 },
    durationDays: 1,
    priceUSD: 85,
    images: [
      'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&q=80&w=1000', // Misty emerald forest
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=1000'
    ],
    category: 'Adventure',
    highlights: [
      '6 zipline lines hanging at up to 70 meters high above the cloud forest ceiling.',
      'Sightings of the vibrant Knysna Turaco (Vumba Bird) and Samango Monkeys.',
      'Award-winning Zimbabwean high tea at the Tony’s Coffee House outpost.',
      'Safety briefing and advanced German-engineered tandem harness checks.'
    ],
    maxCapacity: 12,
    availableDates: ['2026-06-18', '2026-06-20', '2026-06-24', '2026-07-01'],
    rating: 4.8,
    reviewCount: 96,
    isTravelersChoice: false,
    freeCancellation: true,
    badgeText: 'Top Rated Adventure',
    reviews: [
      {
        id: 'rev-4',
        author: 'Tarisai N.',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150',
        rating: 5,
        date: 'April 2026',
        comment: 'The mist rolling over the mountains while ziplining was pure magic. High tea afterwards was world class!'
      }
    ]
  },
  {
    id: 'listing-4',
    operatorId: 'op-4',
    operatorName: 'Lake Kariba Houseboats & Anglers',
    operatorLogo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100',
    title: 'Sovereign Sunset Lake Houseboat & Tigerfishing Expedition',
    description: 'Immerse Yourself on Lake Kariba, the world’s largest artificial water reserve. Watch the haunting silhouette of half-drowned leadwood trees frame the golden sun sink into the cobalt water. By day, track wild hippos and elephants feeding on water grass and try your hand at landing the fierce Tigerfish — famous for its terrifying razor dentition and epic fight-on-line.',
    location: 'Lake Kariba Marina, Zimbabwe',
    region: 'Kariba',
    coordinates: { lat: -16.5167, lng: 28.8000 },
    durationDays: 4,
    priceUSD: 520,
    images: [
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=1000', // Beautiful sunset cruise water
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=1000'
    ],
    category: 'Water',
    highlights: [
      '3 full nights on a luxury 4-cabin private houseboat with splash pool and deck.',
      'Specialized speedboats for secluded bay exploring and premium tigerfishing rods.',
      'Onboard local private Zimbabwean chef serving freshly caught tilapia and bream.',
      'Intimate sunset star-gazing sessions free of visual light pollution.'
    ],
    maxCapacity: 10,
    availableDates: ['2026-06-25', '2026-07-01', '2026-07-10'],
    rating: 4.9,
    reviewCount: 142,
    isTravelersChoice: true,
    freeCancellation: true,
    badgeText: "Travelers' Choice 2026",
    reviews: [
      {
        id: 'rev-5',
        author: 'Mark & Chloe B.',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150',
        rating: 5,
        date: 'March 2026',
        comment: 'Kariba sunsets are unmatched on the planet. Floating with hippos grunting in the distance is pure tranquility.'
      }
    ]
  },
  {
    id: 'listing-5',
    operatorId: 'op-5',
    operatorName: 'Shona Heritage Guides',
    operatorLogo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=100',
    title: 'Great Zimbabwe Stone Enclosure Private Historical Walk',
    description: 'Unearth the mystery of the Great Enclosure. Walk the massive, dry-stone mortarless granite walls built in the 11th century which housed royalty and gave birth to the nation’s title "Dzimba-dza-mabwe" (House of Stone). Tour the Hill Complex and Shona village outposts, and meet spiritual historians preserving stories of the legendary Zimbabwe Soapstone birds.',
    location: 'Masvingo (Great Zimbabwe Ruins), Zimbabwe',
    region: 'Great Zimbabwe',
    coordinates: { lat: -20.2667, lng: 30.9333 },
    durationDays: 1,
    priceUSD: 60,
    images: [
      'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&q=80&w=1000', // Historic stone walls
      'https://images.unsplash.com/photo-1599946347371-68eb71b16afc?auto=format&fit=crop&q=80&w=1000'
    ],
    category: 'Culture',
    highlights: [
      '3-hour expert-led tour parsing the Hill Complex, Valley Enclosure, and Great Wall.',
      'Live traditional acoustic Mbira (thumb piano) recital in the King’s valley enclave.',
      'See actual replicas of the 8 Zimbabwe soapstone birds and understand their symbolism.',
      'Included traditional Shona buffet lunch with sadza and road runner chicken.'
    ],
    maxCapacity: 20,
    availableDates: ['2026-06-19', '2026-06-22', '2026-06-26', '2026-06-30'],
    rating: 4.85,
    reviewCount: 210,
    isTravelersChoice: true,
    freeCancellation: true,
    badgeText: 'Historical Heritage Choice',
    reviews: [
      {
        id: 'rev-6',
        author: 'Dr. Joseph R.',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150',
        rating: 5,
        date: 'May 2026',
        comment: 'Fascinating cultural heritage! Our guide explained the masonry engineering of the dry granite walls in captivating detail.'
      }
    ]
  },
  {
    id: 'listing-6',
    operatorId: 'op-6',
    operatorName: 'Matobo Walks & Rock Art Safaris',
    operatorLogo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100',
    title: 'Matobo Sacred Hills & Rhino Walk',
    description: 'Explore the balancing granite rocks of Matobo (Matopos) hills which represent centuries of spiritual Ndebele mythology and hold rock art paint dated older than 2,000 years. Visit the "World’s View" summit where Cecil John Rhodes is buried in a controversial rock tomb, and finish the afternoon tracking local White rhinos with an armed national parks tracker.',
    location: 'Matopos, near Bulawayo, Zimbabwe',
    region: 'Great Zimbabwe', // Closer to Bulawayo
    coordinates: { lat: -20.5000, lng: 28.5000 },
    durationDays: 1,
    priceUSD: 110,
    images: [
      'https://images.unsplash.com/photo-1575550959106-5a7defe28b56?auto=format&fit=crop&q=80&w=1000', // Savannah rocks leopards
      'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&q=80&w=1000'
    ],
    category: 'Culture',
    highlights: [
      'View well-preserved San rock art galleries tucked in deep caves.',
      'Climb Malindidzimu hill ("World’s View") for a breathtaking 360-degree vista of balancing rocks.',
      'High-probability Rhino sightings tracked on foot near Whawha pan.',
      'Return transfers from city-center Bulawayo hotel hubs.'
    ],
    maxCapacity: 10,
    availableDates: ['2026-06-21', '2026-06-25', '2026-06-29', '2026-07-03'],
    rating: 4.8,
    reviewCount: 128,
    isTravelersChoice: false,
    freeCancellation: true,
    badgeText: 'Top Rated Cultural Safari',
    reviews: [
      {
        id: 'rev-7',
        author: 'Sipho & Family',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150',
        rating: 5,
        date: 'June 2026',
        comment: 'Standing among the ancient rock formations was spiritual and breathtaking. Highly recommend!'
      }
    ]
  }
];

export const INITIAL_REELS: Reel[] = [
  {
    id: 'reel-1',
    operatorId: 'op-1',
    operatorName: 'Zambezi Heli-Adventures',
    operatorLogo: 'https://images.unsplash.com/photo-1557053910-d9eebed17765?auto=format&fit=crop&q=80&w=100',
    coverImage: 'https://images.unsplash.com/photo-1481487196290-c152efe083f5?auto=format&fit=crop&q=80&w=800',
    title: 'The Mist of Mosi-oa-Tunya!',
    description: 'Have you ever heard the ground shake? Mosi-oa-Tunya translates to "The Smoke that Thunders". Fly high with Zambezi Heli-Adventures. Book your angels flight now! 🚁🇿🇼 #VictoriaFalls #BeautifulZimbabwe #AngelsFlight',
    likesCount: 1420,
    listingId: 'listing-1'
  },
  {
    id: 'reel-2',
    operatorId: 'op-2',
    operatorName: 'Hwange Wilderness Safaris',
    operatorLogo: 'https://images.unsplash.com/photo-1614027164847-1b2809eb7b9b?auto=format&fit=crop&q=80&w=100',
    coverImage: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=800',
    title: 'Up close with gentle giants',
    description: 'Waking up to a family of 40 elephants visiting holding pans directly in front of the camp. True Africa, untouched. Join us! 🐘🐾 #HwangeSafari #WildZimbabwe #Elephants',
    likesCount: 2894,
    listingId: 'listing-2'
  },
  {
    id: 'reel-3',
    operatorId: 'op-3',
    operatorName: 'Vumba Canopy & Sky Climbers',
    operatorLogo: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=100',
    coverImage: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&q=80&w=800',
    title: 'Flying above the clouds in Vumba!',
    description: 'Mist, forest, speed, and adrenaline. Conquering Vumba’s highest zipline hanging over evergreen tree canopies. Book our half-day Skyway adventure! 🧗‍♀️🌲 #VumbaMountains #Zipline #EasternHighlands',
    likesCount: 954,
    listingId: 'listing-3'
  },
  {
    id: 'reel-4',
    operatorId: 'op-4',
    operatorName: 'Lake Kariba Houseboats & Anglers',
    operatorLogo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100',
    coverImage: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=800',
    title: 'Lake Sunset Sovereignty',
    description: 'Gold hours onboard the houseboat. No pings, no emails. Just the call of the Fish Eagle and tigerfishing battles. Ultimate recharge has arrived. 🌅🎣 #KaribaHouseboat #Tigerfishing #ZimbabweanSunset',
    likesCount: 1682,
    listingId: 'listing-4'
  },
  {
    id: 'reel-5',
    operatorId: 'op-5',
    operatorName: 'Shona Heritage Guides',
    operatorLogo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=100',
    coverImage: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&q=80&w=800',
    title: 'The Great Enclosure of Stone',
    description: 'Walking through the massive 11th-century dry granite stone walls of Great Zimbabwe National Monument in Masvingo! Dzimba-dza-mabwe — House of Stone! 🏰🇿🇼 #GreatZimbabwe #UNESCO #Heritage #Masvingo',
    likesCount: 3105,
    listingId: 'listing-5'
  }
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'book-hwn-03',
    listingId: 'listing-2',
    listingTitle: '3-Day Elephants Vantage Walking Retreat',
    listingImage: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?q=80&w=800',
    pricePaidUSD: 380,
    travelDate: '2026-08-15',
    touristId: 'user-zimbabwe-1',
    touristName: 'Tinashe Paradza',
    touristEmail: 'tparadza@travel.co.zw',
    operatorId: 'op-2',
    operatorName: 'Hwange Frontiers Safaris',
    status: 'confirmed',
    ticketsCount: 2,
    paymentMethod: 'Visa Card'
  }
];

export const FALLBACK_NEWS: TravelNews[] = [
  {
    title: 'Zimbabwe Tourism Launches New Green-Eco Premium Initiative',
    summary: 'The Ministry of Tourism and Hospitality of Zimbabwe announced a landmark grant of $15 million in partnership with global green funds to solarize safari camps in Hwange and Mana Pools, encouraging carbon-neutral operators and preserving vulnerable black-rhino buffer zones.',
    source: 'The Herald - Tourism',
    date: '2026-06-12',
    category: 'Wildlife'
  },
  {
    title: 'Aviation Boom: New Flights Connecting Cape Town and Nyanga Highland Outposts',
    summary: 'Fastjet Zimbabwe announced new direct triangular weekly air connections flying Cape Town – Harare – Mutare (Eastern Highlands airstrip), drastically reducing travel time for international hikers wanting to summit Mount Nyangani.',
    source: 'African Blue Skies, Air Industry',
    date: '2026-06-14',
    category: 'Aviation'
  },
  {
    title: 'Victoria Falls Cultural Carnival Announces Indigenous Shona Rhythms Lineup',
    summary: 'An outstanding selection of local Mbira ensembles, contemporary afro-jazz players, and historical storytellers have been booked for the annual Falls Harmony Carnival. Expected to boost visitor arrivals by up to 25% across certified travel operators.',
    source: 'Zimbabwe Tourism Authority (ZTA)',
    date: '2026-06-15',
    category: 'Festival'
  },
  {
    title: 'Travel Advisory: Lake Kariba Water levels steady for scenic boating and Tigerfishing seasons',
    summary: 'Zambezi River Authority reports stable, peak storage heights allowing houseboat voyages and professional fishing operators to safely proceed. All routes between Kariba, Mlibizi, and Binga are fully cleared for tourist launch vessels.',
    source: 'River Authority Bulletin',
    date: '2026-06-11',
    category: 'Advisory'
  }
];
