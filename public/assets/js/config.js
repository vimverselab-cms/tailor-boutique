/* ============================================================
   SUI & SUTO ATELIER — owner configuration (EDIT HERE ONLY)
   Brand, WhatsApp number, charges, delivery, timelines, payment
   numbers and storage keys. Every page reads window.CONFIG.
   ============================================================ */
window.CONFIG = {
  brandName: 'Sui & Suto Atelier',
  brandNameBn: 'সুই ও সুতো',
  tagline: 'Measured once. Remembered forever.',
  since: 2014,
  refPrefix: 'TB',

  /* WhatsApp: international format, digits only (no +, spaces or dashes) */
  whatsappNumber: '8801712000001',
  whatsappHello: 'Assalamu alaikum, I would like to ask about a made-to-measure order.',
  whatsappFabricHelp: 'Assalamu alaikum, I am not sure which fabric to choose. I will send a photo of the occasion.',

  currency: '৳',
  numberLocale: 'en-IN',

  studio: {
    address: 'House 27, Road 8, Dhanmondi, Dhaka 1205',
    area: 'Dhanmondi, Dhaka',
    hours: 'Sat–Thu 10:00–20:00',
    friday: 'Friday closed · WhatsApp replies after 15:00',
    phone: '01712-000001',
    phoneHref: '+8801712000001',
    email: 'hello@suisuto-atelier.example',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Road+8+Dhanmondi+Dhaka'
  },

  social: { facebook: '#', instagram: '#', youtube: '#', tiktok: '#' },

  /* Announcement strip: shown while today is inside a window, otherwise the fallback note */
  announcements: [
    { from: '2027-02-01', to: '2027-03-08', text: 'Eid stitching slots are open — order 10 days ahead' },
    { from: '2026-12-01', to: '2027-01-15', text: 'Wedding season: bridal blouses and panjabis need 3 weeks — book your fitting now' }
  ],
  announcementFallback: 'Standard orders are ready in about 7 days · delivery nationwide',

  charges: {
    deliveryInsideDhaka: 80,
    deliveryOutside: 160,
    rushPercent: 30,           /* added to stitching + options when a rush order is chosen */
    alterationFree: true       /* first alteration within 14 days is free */
  },

  /* Days from confirmed measurements + advance to ready */
  timelines: { standardDays: 7, rushDays: 3, bridalDays: 21 },

  fabric: {
    bringYourOwn: true,
    /* metres of fabric needed per style category (44" wide fabric) */
    metresByStyle: { panjabi: 2.5, kurti: 2.25, blouse: 1, threepiece: 7.5, shirt: 2.25, trousers: 1.75, saree: 0, bridal: 6 }
  },

  payments: { advancePercent: 50, bkash: '01712-000002', nagad: '01712-000003' },

  storageKeys: {
    draft: 'tb.draft.v1',
    profile: 'tb.profile.v1',
    orders: 'tb.orders.v1',
    theme: 'tb.theme.v1',
    seen: 'tb.seen.v1'
  }
};
