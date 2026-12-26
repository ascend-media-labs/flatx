export interface Testimonial {
  id: string;
  title: string;
  name: string;
  initials: string;
  avatar?: string;
  role: string;
  location: string;
  quote: string;
  outcome: string;
}

export const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Discover',
    headline: 'Browse homes & flatmates',
    description:
      'Browse verified flats and flatmates based on your vibe, budget, and location.',
    detail:
      "Tell us about yourself, your lifestyle, and what you're looking for in a flatmate.",
  },
  {
    number: '02',
    title: 'Match',
    headline: 'Smart lifestyle matching',
    description:
      'Our smart matching algorithm connects you with compatible flatmates.',
    detail:
      'Filter direct owner and tenant listings around food habits, work schedules, pets, and commute targets.',
  },
  {
    number: '03',
    title: 'Move',
    headline: 'Move in with zero brokerage',
    description:
      'Connect with your perfect match and start your flatmate journey together.',
    detail:
      'Reach phone-verified hosts directly, schedule a visit on your terms, and skip broker commissions completely.',
  },
];

export const PLATFORM_FEATURES = [
  {
    index: '01',
    title: 'Direct Owner & Tenant Listings',
    description:
      'Listings are posted directly by property owners and outgoing tenants looking for replacements—not agencies or middlemen.',
  },
  {
    index: '02',
    title: 'Lifestyle-First Flatmate Matching',
    description:
      'Filter potential flatmates by food habits (vegetarian / non-vegetarian), smoking preferences, pet friendliness, cleanliness, and work schedules.',
  },
  {
    index: '03',
    title: 'Identity & Phone Verification',
    description:
      'Users verify their phone numbers before contacting hosts so both landlords and seekers know who they are speaking with.',
  },
  {
    index: '04',
    title: 'Commute Distance & Map Search',
    description:
      'Search around your office address or neighbourhood hub to compare real commute distances before shortlisting a home.',
  },
  {
    index: '05',
    title: 'AI-Powered Listing Summaries',
    description:
      'Quickly scan rent, deposit, furnishing, flatmate preferences, and key amenities without wading through walls of chat messages.',
  },
  {
    index: '06',
    title: '24-Hour Broker Report Moderation',
    description:
      'Spot a broker disguised as an owner? Flag the listing with the Report button—confirmed broker entries are reviewed and removed within 24 hours.',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'sagar',
    title: 'Broker-free flatmate finding',
    name: 'Sagar',
    initials: 'SG',
    avatar:
      'https://flatmatcher-v1-local.s3.ap-south-1.amazonaws.com/profile-pictures/74ba2a57-c2f9-4f30-b6b3-d0e03bcad3de-1756136600160-w5wbtu.jpeg',
    role: 'Product Manager',
    location: 'Whitefield',
    quote:
      "I was looking for a place near my office in Whitefield and didn't want to go through brokers. A friend recommended FlatX, so I gave it a try. I found a flat with one vacant room and a flatmate already living there. It was within my budget, and we had similar work hours, which really helped. The whole process saved me a lot of time and I didn't have to worry about scams or brokerage.",
    outcome: 'Broker-free setup in Whitefield',
  },
  {
    id: 'niranjan',
    title: 'Easy relocation experience',
    name: 'Niranjan',
    initials: 'NR',
    avatar:
      'https://flatmatcher-v1-local.s3.ap-south-1.amazonaws.com/profile-pictures/c56e9c88-6515-496e-9540-c15a860a0d2f-1756195901918-3g8bup.jpeg',
    role: 'Product Designer',
    location: 'HSR Layout',
    quote:
      "I recently moved to Bengaluru to set up my business and wasn't sure where to stay. I came across FlatX on Instagram and decided to sign up. After filling a few details, I got matched with someone who had a spare room in a 2BHK in HSR. We had a quick call, he shared photos, and I moved in within a week. It was way easier than I expected.",
    outcome: 'Moved into HSR 2BHK within a week',
  },
  {
    id: 'sejal',
    title: 'Quick and convenient matching',
    name: 'Sejal',
    initials: 'SJ',
    avatar:
      'https://flatmatcher-v1-local.s3.ap-south-1.amazonaws.com/profile-pictures/118bb9ee-4659-44fe-8c7c-0acbe0f97cba-1756056262454-clrcf.jpeg',
    role: 'Product Designer',
    location: 'Koramangala',
    quote:
      "I was already living in Bengaluru but wanted to shift closer to work in Koramangala. I didn't want the hassle of setting up a new flat or messaging random people in groups. On FlatX, I found a flat with a vacant room and a flatmate already staying there. We connected easily and I moved in that same weekend. The process was super smooth.",
    outcome: 'Moved over one weekend',
  },
  {
    id: 'aman',
    title: 'Perfect for remote workers',
    name: 'Aman',
    initials: 'AM',
    avatar:
      'https://flatmatcher-v1-local.s3.ap-south-1.amazonaws.com/profile-pictures/fca5d75e-41ed-420a-959d-ec85043594f9-1756195872091-6znlfe.jpeg',
    role: 'Software Dev (Remote)',
    location: 'Bengaluru',
    quote:
      "I've been working remotely for the last two years and needed a flat where I could work peacefully. I used FlatX to find places where people were already staying and had an extra room. I spoke to two flatmates—one of them was also remote, which made things easier. We've been sharing the flat for a month now and it's been great. No brokers, no unnecessary flat visits.",
    outcome: 'Peaceful remote-friendly flatshare',
  },
  {
    id: 'meghana-shruti',
    title: 'Fast flatmate replacement',
    name: 'Meghana & Shruti',
    initials: 'MS',
    avatar: 'https://public-flatx-assets.s3.ap-south-1.amazonaws.com/Meghana.jpg',
    role: 'Flatmates',
    location: 'Indiranagar',
    quote:
      "Our third flatmate had just moved out, and we had an empty room in our Indiranagar flat. We tried WhatsApp and Facebook groups but didn't get any serious responses. Someone told us about FlatX, so we listed our flat there. Within 2 days, we got a message from someone looking nearby. She visited the same week and moved in after 4 days. It was way faster than last time.",
    outcome: 'Found replacement in 2 days',
  },
];

export const PRICING_PLANS = [
  {
    id: 'owner',
    name: 'Property Owners & Listers',
    subtitle: 'For landlords and current tenants looking for replacements',
    priceLabel: '₹0',
    periodLabel: 'Always free to post',
    highlight: false,
    ctaLabel: 'Explore Listing Preview',
    ctaTarget: '/listings',
    features: [
      'Post unlimited flats, rooms, and replacement slots for free',
      'Reach serious, phone-verified tenants and flatmate seekers',
      'Specify lifestyle preferences, rent, deposit, and move-in details',
      'Manage direct tenant inquiries with zero brokerage commission',
    ],
  },
  {
    id: 'free-trial',
    name: 'Free Browsing & Trial',
    subtitle: 'For renters starting their home search',
    priceLabel: '₹0',
    periodLabel: 'Free to browse',
    highlight: false,
    ctaLabel: 'Browse Demo Listings',
    ctaTarget: '/listings',
    features: [
      'Browse all listed flats, rooms, and pre-occupied homes',
      'View full photo galleries and locality filters',
      'Includes limited trial contacts upon signup (backend feature)',
      'Zero brokerage—pay nothing per listing you explore',
    ],
  },
  {
    id: 'pro',
    name: 'FlatX Full Access (Pro)',
    subtitle: 'Complete 30-day access for active home seekers',
    priceLabel: '₹1,499',
    periodLabel: 'for 30 days',
    highlight: true,
    note: 'Frequently eligible for promotional coupon discounts (e.g., 20% off). Payments processed via Razorpay on the live platform.',
    ctaLabel: 'Preview Platform Experience',
    ctaTarget: '/listings',
    features: [
      'Unlimited direct contacts to owners and existing flatmates',
      'Commute distance check from your workplace address',
      'AI-powered listing summaries for faster shortlisting',
      'Early access to newly posted listings and map-based search',
      'Zero brokerage model—no percentage fee on monthly rent',
    ],
  },
];

export const FAQ_ITEMS = [
  {
    category: 'Getting Started',
    question: 'What is FlatX?',
    answer:
      'FlatX is a technology platform built specifically for shared living and rental properties in Bengaluru, expanding to Mumbai, Delhi, Pune, Gurugram, and Hyderabad. It connects renters directly with verified property owners and current tenants with zero brokerage, while offering lifestyle-based flatmate matching.',
  },
  {
    category: 'Getting Started',
    question: 'How does FlatX work for finding flatmates?',
    answer:
      'It bridges the gap for people who either have a spare room in an existing flat and need a replacement flatmate, or individuals looking for a furnished or semi-furnished room without dealing with traditional brokers or spammy social media groups. You set your lifestyle preferences, discover compatible homes, and reach hosts directly.',
  },
  {
    category: 'Pricing & Brokerage',
    question: 'Is browsing listings free on FlatX?',
    answer:
      'Yes. Browsing listings, viewing photos, and filtering by locality on FlatX is completely free. On the live platform, signing up also includes a limited number of free trial contacts before upgrading to FlatX Full Access (Pro) for unlimited direct contacts.',
  },
  {
    category: 'Pricing & Brokerage',
    question: 'How much does FlatX Full Access (Pro) cost?',
    answer:
      'FlatX Full Access (Pro) is ₹1,499 for 30 days of unrestricted access, which includes unlimited direct contacts, commute distance checks, AI-powered summaries, early access to listings, and map-based search. Posting a property or replacement room is always free for owners and current tenants.',
  },
  {
    category: 'Pricing & Brokerage',
    question: 'Are subscriptions refundable?',
    answer:
      'According to FlatX terms, platform fees and paid subscription tiers are generally non-refundable and non-transferable unless required by law.',
  },
  {
    category: 'Trust & Brokers',
    question: 'Are there broker listings on FlatX?',
    answer:
      'FlatX is built strictly around zero-brokerage, direct owner and tenant listings. If you ever encounter broker involvement, users can tap the Report button to flag the listing, and the team reviews and removes confirmed broker listings within 24 hours.',
  },
  {
    category: 'Trust & Brokers',
    question: 'How does FlatX handle user verification?',
    answer:
      'Every user—whether landlord, tenant, or flatmate seeker—goes through phone and OTP verification on the live platform before initiating contact, helping ensure real people and accountable conversations. Note: this frontend redesign preview uses static demo data and does not perform live OTP verification.',
  },
  {
    category: 'About the Platform',
    question: 'Which cities does FlatX cover?',
    answer:
      'Bengaluru is FlatX’s primary active market covering neighbourhoods like Indiranagar, Koramangala, HSR Layout, Whitefield, Bellandur, and Marathahalli. Expansion categories are also structured for Mumbai, Delhi, Pune, Gurugram, and Hyderabad.',
  },
  {
    category: 'About the Platform',
    question: 'Where is FlatX located?',
    answer:
      'FlatX’s registered office is at Saket Callipolis, Marathahalli - Sarjapur Road, Doddakannelli, Bengaluru, Karnataka.',
  },
];

export const ABOUT_CONTENT = {
  intro:
    'FlatX is built to make finding a home and someone great to share it with straightforward, transparent, and completely free of broker commissions.',
  whyWeBuiltThis: [
    'The Indian rental market suffers from a structural problem: brokers position themselves between landlords and tenants, charging both sides steep fees—often 1 to 2 months of rent—without adding real value.',
    'For example, a young professional moving to Bengaluru for a ₹25,000/month flat ends up paying an extra ₹25,000–₹50,000 in brokerage before they even unpack.',
    'FlatX was built to fix this by giving landlords a direct channel to serious tenants and providing tenants with verified, broker-free listings. Beyond just finding flats, we built a detailed flatmate matching system recognizing that finding the right person to live with is just as challenging as finding the right apartment.',
  ],
  pillars: [
    {
      index: '01',
      title: 'Direct Owner & Tenant Listings',
      body: 'Listings are posted directly by landlords and current tenants looking for replacements—not agencies or middlemen playing telephone.',
    },
    {
      index: '02',
      title: 'Identity-Verified Profiles',
      body: 'Every user—whether a landlord, tenant, or flatmate seeker—undergoes phone verification via OTP on the live platform so you know who you are dealing with before sharing personal contact details.',
    },
    {
      index: '03',
      title: 'Real Flatmate Matching',
      body: 'Filter potential flatmates based on specific lifestyle choices—including dietary habits (vegetarian / non-vegetarian), smoking, pets, work schedules, and budget—ensuring stronger day-to-day compatibility.',
    },
  ],
  mission:
    'Starting from Bengaluru’s core residential and tech hubs—Indiranagar, Koramangala, HSR Layout, Whitefield, and Bellandur—FlatX is expanding to help renters in Mumbai, Delhi, Pune, Gurugram, and Hyderabad find honest, direct homes.',
  officeAddress:
    'Saket Callipolis, Marathahalli - Sarjapur Road, Doddakannelli, Bengaluru, Karnataka',
};
