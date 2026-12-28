// Six sample salon services for the public frontend preview.
// In later phases, these will be loaded directly from the Express + MongoDB API.
// Every service uses a fixed 30-minute appointment slot as defined in CLAUDE.md.

export const SAMPLE_SERVICES = [
  {
    id: 'classic-haircut-styling',
    name: 'Classic Haircut & Styling',
    category: 'Hair',
    description:
      'Precision haircut tailored to your face shape and hair texture, finished with a smooth salon blowout and gentle styling.',
    price: 600,
    durationMinutes: 30,
    image: '/images/service-haircut.jpg',
    imageAlt: 'Stylist finishing soft wavy hair with a round brush in a sunlit salon',
    popular: true,
  },
  {
    id: 'nourishing-hair-spa',
    name: 'Nourishing Hair Spa',
    category: 'Hair',
    description:
      'Focused scalp massage with warm botanical oils and a deep-conditioning hair mask to restore softness and natural shine.',
    price: 900,
    durationMinutes: 30,
    image: null, // Fallback placeholder shown cleanly until photo is added
    imageAlt: 'Warm rolled towels, botanical hair oil bottle, and wooden comb on a spa tray',
    popular: false,
  },
  {
    id: 'hydrating-glow-facial',
    name: 'Hydrating Glow Facial',
    category: 'Skin',
    description:
      'Gentle express facial combining mild cleansing, soothing hydration, and a relaxing massage for refreshed, balanced skin.',
    price: 1200,
    durationMinutes: 30,
    image: '/images/service-glow-facial.jpg',
    imageAlt: 'Minimalist facial spa table with ivory linens, jade roller, and cream cleanser',
    popular: true,
  },
  {
    id: 'classic-manicure',
    name: 'Classic Manicure',
    category: 'Nails',
    description:
      'Nail shaping, gentle cuticle care, light hand moisturizing massage, and your choice of clean neutral or glossy polish.',
    price: 500,
    durationMinutes: 30,
    image: null, // Fallback placeholder shown cleanly until photo is added
    imageAlt: 'Hands with neat nude-pink manicured nails beside a glass polish bottle',
    popular: false,
  },
  {
    id: 'relaxing-spa-pedicure',
    name: 'Relaxing Spa Pedicure',
    category: 'Nails',
    description:
      'Soothing warm water foot soak, gentle exfoliation, nail grooming, and hydrating cream finish for tired feet.',
    price: 750,
    durationMinutes: 30,
    image: '/images/service-pedicure.jpg',
    imageAlt: 'Warm ceramic foot-soak basin with rose petals and rolled ivory towels',
    popular: true,
  },
  {
    id: 'express-makeup-brow-styling',
    name: 'Express Makeup & Brow Styling',
    category: 'Makeup',
    description:
      'Clean brow shaping paired with a fresh, natural-finish makeup touch-up suited for daytime outings or evening events.',
    price: 1500,
    durationMinutes: 30,
    image: '/images/service-makeup.jpg',
    imageAlt: 'Clean marble vanity with soft makeup brushes, neutral blush palette, and brow brush',
    popular: false,
  },
]

export const SERVICE_CATEGORIES = ['All', 'Hair', 'Skin', 'Nails', 'Makeup']

// Clearly labeled salon contact & schedule placeholders (replace with real studio details)
export const SALON_INFO = {
  brandName: 'Touch Care',
  tagline: 'Modern Salon & Wellness',
  address: 'Studio details coming soon — update with your salon street address, India',
  phone: '+91 00000 00000 (placeholder)',
  email: 'hello@touchcare.example',
  timezoneLabel: 'Asia/Kolkata (IST)',
  hours: [
    { days: 'Monday – Friday', time: '10:00 AM – 7:00 PM IST' },
    { days: 'Saturday', time: '10:00 AM – 7:00 PM IST' },
    { days: 'Sunday', time: 'Closed (configurable by admin)' },
  ],
}
