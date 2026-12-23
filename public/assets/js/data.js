/* ============================================================
   SUI & SUTO ATELIER — catalogue data
   Styles, fabrics, options, measurement fields, tailors, reviews,
   FAQs and the care guide. Images are Unsplash photo ids
   ("photo-…"); Store.photo(id, width) builds the sized CDN URL.
   Stitching prices are "from" prices; the studio confirms the
   final price on WhatsApp.
   ============================================================ */
window.DATA = {
  categories: [
    { id: 'panjabi', label: 'Panjabi', labelBn: 'পাঞ্জাবি', prefix: 'PNJ' },
    { id: 'kurti', label: 'Kurti', labelBn: 'কুর্তি', prefix: 'KRT' },
    { id: 'blouse', label: 'Blouse', labelBn: 'ব্লাউজ', prefix: 'BLS' },
    { id: 'threepiece', label: 'Three-piece', labelBn: 'থ্রি-পিস', prefix: 'TPC' },
    { id: 'shirt', label: 'Shirt', labelBn: 'শার্ট', prefix: 'SHT' },
    { id: 'trousers', label: 'Trousers', labelBn: 'প্যান্ট', prefix: 'TRS' },
    { id: 'saree', label: 'Saree fall/pico', labelBn: 'শাড়ির ফল/পিকো', prefix: 'SFP' },
    { id: 'bridal', label: 'Bridal', labelBn: 'ব্রাইডাল', prefix: 'BRD' }
  ],

  occasions: [
    { id: 'everyday', label: 'Everyday' },
    { id: 'office', label: 'Office' },
    { id: 'eid', label: 'Eid & festive' },
    { id: 'wedding', label: 'Wedding' },
    { id: 'party', label: 'Evening & party' }
  ],
  silhouettes: [
    { id: 'straight', label: 'Straight' },
    { id: 'fitted', label: 'Fitted' },
    { id: 'a-line', label: 'A-line' },
    { id: 'relaxed', label: 'Relaxed' }
  ],
  sleeves: [
    { id: 'full', label: 'Full sleeve' },
    { id: 'three-quarter', label: '¾ sleeve' },
    { id: 'short', label: 'Short / cap' },
    { id: 'none', label: 'No sleeve work' }
  ],
  priceBands: [
    { id: 'under-1000', label: 'Under ৳1,000', min: 0, max: 999 },
    { id: '1000-2000', label: '৳1,000–2,000', min: 1000, max: 2000 },
    { id: '2000-plus', label: 'Over ৳2,000', min: 2001, max: 1e9 }
  ],

  styles: [
    {
      id: 'classic-band-panjabi', code: 'PNJ-04', name: 'Classic Band Collar Panjabi', nameBn: 'ক্লাসিক বন্ধ গলা পাঞ্জাবি', category: 'panjabi',
      image: 'photo-1774527929750-f2f32fbb3b93', gallery: ['photo-1774527929750-f2f32fbb3b93', 'photo-1774527929685-0372244a6232', 'photo-1568288796918-03e7d93306bd'],
      stitchingFrom: 1200, stitchingTo: 1800, options: ['collar', 'cuff', 'lining', 'embroidery', 'extra'],
      recommendedFabrics: ['cotton', 'linen', 'katan', 'silk'], occasion: ['eid', 'everyday', 'wedding'], silhouette: 'straight', sleeve: 'full',
      summary: 'Knee-length, straight-cut panjabi with a 1.25" band collar, a hidden placket and side slits finished by hand. The shape we cut most before every Eid.',
      includes: ['Hand-finished collar and placket', 'Two side seam pockets', 'Covered buttons or studs of your choice', 'First alteration free within 14 days'],
      care: 'Cotton and linen: gentle machine wash inside out, dry in shade. Katan and silk: dry clean only.', featured: true
    },
    {
      id: 'kabli-panjabi', code: 'PNJ-09', name: 'Kabli Long Panjabi', nameBn: 'কাবলি লম্বা পাঞ্জাবি', category: 'panjabi',
      image: 'photo-1770359993283-a2c2f386584e', gallery: ['photo-1770359993283-a2c2f386584e', 'photo-1734418038940-2e5ee6a1b478'],
      stitchingFrom: 1450, stitchingTo: 2200, options: ['collar', 'cuff', 'lining', 'embroidery', 'extra'],
      recommendedFabrics: ['cotton', 'linen', 'silk'], occasion: ['eid', 'everyday'], silhouette: 'relaxed', sleeve: 'full',
      summary: 'A relaxed, longer kabli cut with a curved hem, front yoke and a matching straight pajama. Easy for long Eid days and Friday prayers.',
      includes: ['Matching straight pajama', 'Curved hem with side vents', 'Front yoke panel', 'First alteration free within 14 days'],
      care: 'Machine wash cold, iron on medium while slightly damp.', isNew: true
    },
    {
      id: 'everyday-kurti', code: 'KRT-02', name: 'Everyday A-line Kurti', nameBn: 'প্রতিদিনের এ-লাইন কুর্তি', category: 'kurti',
      image: 'photo-1745313452052-0e4e341f326c', gallery: ['photo-1745313452052-0e4e341f326c', 'photo-1741847639057-b51a25d42892'],
      stitchingFrom: 700, stitchingTo: 1100, options: ['collar', 'cuff', 'lining', 'embroidery', 'extra'],
      recommendedFabrics: ['cotton', 'linen', 'crepe'], occasion: ['everyday', 'office'], silhouette: 'a-line', sleeve: 'three-quarter',
      summary: 'Hip-length A-line kurti with a soft round or boat neck, ¾ sleeves and side pockets. Breathes well through Dhaka summers.',
      includes: ['Neck facing finished by hand', 'Side pockets', 'Choice of neckline', 'First alteration free within 14 days'],
      care: 'Machine wash cold with similar colours, dry in shade.', featured: true
    },
    {
      id: 'straight-placket-kurti', code: 'KRT-07', name: 'Straight Kurti with Placket', nameBn: 'প্লাকেট স্ট্রেইট কুর্তি', category: 'kurti',
      image: 'photo-1760287364219-160c234ded00', gallery: ['photo-1760287364219-160c234ded00', 'photo-1760287363878-1a09af715b80'],
      stitchingFrom: 850, stitchingTo: 1300, options: ['collar', 'cuff', 'lining', 'embroidery', 'extra'],
      recommendedFabrics: ['cotton', 'georgette', 'crepe', 'linen'], occasion: ['office', 'party'], silhouette: 'straight', sleeve: 'full',
      summary: 'A longer straight kurti with a button placket, mandarin or band neck and full sleeves. Smart enough for work, easy enough for errands.',
      includes: ['Half placket with buttons', 'Side slits with bar tacks', 'Optional lining', 'First alteration free within 14 days'],
      care: 'Cotton: machine wash. Georgette and crepe: hand wash cold, no wringing.'
    },
    {
      id: 'princess-cut-blouse', code: 'BLS-03', name: 'Princess-cut Saree Blouse', nameBn: 'প্রিন্সেস-কাট ব্লাউজ', category: 'blouse',
      image: 'photo-1787753650892-57cab14854f4', gallery: ['photo-1787753650892-57cab14854f4', 'photo-1787753650893-1324e0f6ac91'],
      stitchingFrom: 750, stitchingTo: 1500, options: ['collar', 'cuff', 'lining', 'embroidery', 'extra'],
      recommendedFabrics: ['silk', 'katan', 'cotton'], occasion: ['wedding', 'party', 'eid'], silhouette: 'fitted', sleeve: 'short',
      summary: 'Princess seams for a smooth fit with no darts at the bust, a lined body, hook front or back opening and your choice of neckline.',
      includes: ['Full lining included', 'Princess seams, extra seam allowance for later alteration', 'Hooks or zip', 'First alteration free within 14 days'],
      care: 'Dry clean when embroidered; plain cotton can be hand washed.', featured: true
    },
    {
      id: 'boat-neck-blouse', code: 'BLS-08', name: 'Boat Neck Elbow-sleeve Blouse', nameBn: 'বোট নেক ব্লাউজ', category: 'blouse',
      image: 'photo-1787753650893-1324e0f6ac91', gallery: ['photo-1787753650893-1324e0f6ac91', 'photo-1787753650999-be192162fd40'],
      stitchingFrom: 900, stitchingTo: 1600, options: ['collar', 'cuff', 'lining', 'embroidery', 'extra'],
      recommendedFabrics: ['silk', 'katan', 'jamdani', 'cotton'], occasion: ['wedding', 'eid', 'party'], silhouette: 'fitted', sleeve: 'three-quarter',
      summary: 'A wide boat neck, elbow sleeves and a back opening with a tie. Pairs with jamdani and katan sarees for daytime weddings.',
      includes: ['Full lining included', 'Back tie (dori) with tassels on request', 'Extra seam allowance', 'First alteration free within 14 days'],
      care: 'Dry clean recommended. Store folded in muslin, away from damp.'
    },
    {
      id: 'classic-three-piece', code: 'TPC-01', name: 'Classic Salwar Kameez Three-piece', nameBn: 'ক্লাসিক থ্রি-পিস', category: 'threepiece',
      image: 'photo-1759840278381-bf7d5e332050', gallery: ['photo-1759840278381-bf7d5e332050', 'photo-1759840278862-ef629e9b0f64'],
      stitchingFrom: 1250, stitchingTo: 2000, options: ['collar', 'cuff', 'lining', 'embroidery', 'extra'],
      recommendedFabrics: ['cotton', 'georgette', 'crepe', 'linen'], occasion: ['everyday', 'eid', 'office'], silhouette: 'straight', sleeve: 'three-quarter',
      summary: 'Straight kameez, salwar with a soft gather and an orna with hand-rolled edges. Stitched as one set from one fabric or three.',
      includes: ['Kameez, salwar and orna edge finishing', 'Elastic or drawstring waist', 'Side pockets in the kameez', 'First alteration free within 14 days'],
      care: 'Wash the orna separately the first time; cotton sets are machine washable.', featured: true
    },
    {
      id: 'anarkali-three-piece', code: 'TPC-05', name: 'Anarkali Three-piece', nameBn: 'আনারকলি থ্রি-পিস', category: 'threepiece',
      image: 'photo-1790499401365-24d8268efe7f', gallery: ['photo-1790499401365-24d8268efe7f', 'photo-1780504863283-3157e6d141e1'],
      stitchingFrom: 1900, stitchingTo: 3200, options: ['collar', 'cuff', 'lining', 'embroidery', 'extra'],
      recommendedFabrics: ['georgette', 'silk', 'muslin'], occasion: ['eid', 'party', 'wedding'], silhouette: 'a-line', sleeve: 'full',
      summary: 'A fitted bodice that flares into a full, panelled skirt, with churidar and a georgette orna. Cut with a lining so it falls evenly.',
      includes: ['Panelled flare with full lining', 'Churidar with ankle opening', 'Orna edge finishing', 'First alteration free within 14 days'],
      care: 'Dry clean. Hang on a padded hanger so the flare keeps its shape.', isNew: true
    },
    {
      id: 'tailored-cotton-shirt', code: 'SHT-01', name: 'Tailored Cotton Shirt', nameBn: 'টেইলার্ড কটন শার্ট', category: 'shirt',
      image: 'photo-1602810318383-e386cc2a3ccf', gallery: ['photo-1602810318383-e386cc2a3ccf', 'photo-1602810316693-3667c854239a'],
      stitchingFrom: 800, stitchingTo: 1200, options: ['collar', 'cuff', 'extra'],
      recommendedFabrics: ['cotton', 'linen'], occasion: ['office', 'everyday'], silhouette: 'fitted', sleeve: 'full',
      summary: 'A slim-regular office shirt with a fused collar, two-piece yoke and single-needle side seams. Your measurements, not a size chart.',
      includes: ['Fused collar and cuffs', 'Split yoke', 'Mother-of-pearl style buttons', 'First alteration free within 14 days'],
      care: 'Machine wash 30°C, iron while damp, hang to dry.', featured: true
    },
    {
      id: 'linen-camp-shirt', code: 'SHT-06', name: 'Linen Half-sleeve Camp Shirt', nameBn: 'লিনেন হাফ-হাতা শার্ট', category: 'shirt',
      image: 'photo-1740711152088-88a009e877bb', gallery: ['photo-1740711152088-88a009e877bb', 'photo-1602810316693-3667c854239a'],
      stitchingFrom: 750, stitchingTo: 1050, options: ['collar', 'extra'],
      recommendedFabrics: ['linen', 'cotton'], occasion: ['everyday', 'party'], silhouette: 'relaxed', sleeve: 'short',
      summary: 'A boxy, half-sleeve camp collar shirt with a straight hem to wear untucked. Cut a little roomier through the body.',
      includes: ['Open camp collar', 'Straight hem with side vents', 'Chest pocket', 'First alteration free within 14 days'],
      care: 'Linen softens with every wash; machine wash cold and line dry.'
    },
    {
      id: 'formal-trousers', code: 'TRS-02', name: 'Flat-front Formal Trousers', nameBn: 'ফরমাল প্যান্ট', category: 'trousers',
      image: 'photo-1624835567150-0c530a20d8cc', gallery: ['photo-1624835567150-0c530a20d8cc', 'photo-1766143641984-7050e7f7badb'],
      stitchingFrom: 700, stitchingTo: 950, options: ['lining', 'extra'],
      recommendedFabrics: ['cotton', 'linen', 'crepe'], occasion: ['office'], silhouette: 'straight', sleeve: 'none',
      summary: 'Flat-front trousers with a curtain waistband, slant pockets, two back welt pockets and a plain hem with room to let down.',
      includes: ['Curtain waistband', 'Slant and welt pockets', '1.5" let-out allowance at the hem', 'First alteration free within 14 days'],
      care: 'Machine wash cold, press with a cloth over the crease.'
    },
    {
      id: 'wide-leg-trousers', code: 'TRS-05', name: 'Wide-leg Palazzo Trousers', nameBn: 'ওয়াইড-লেগ পালাজো', category: 'trousers',
      image: 'photo-1594633312681-425c7b97ccd1', gallery: ['photo-1594633312681-425c7b97ccd1'],
      stitchingFrom: 650, stitchingTo: 900, options: ['lining', 'extra'],
      recommendedFabrics: ['crepe', 'georgette', 'linen', 'cotton'], occasion: ['everyday', 'office', 'party'], silhouette: 'relaxed', sleeve: 'none',
      summary: 'High-rise, wide-leg trousers with a flat front and an elastic back. Pairs with kurtis and short tops.',
      includes: ['Flat front, elastic back', 'Side pockets', 'Optional lining for light fabrics', 'First alteration free within 14 days'],
      care: 'Hand wash crepe and georgette; cotton and linen can be machine washed.'
    },
    {
      id: 'saree-fall-pico', code: 'SFP-01', name: 'Saree Fall & Pico', nameBn: 'শাড়ির ফল ও পিকো', category: 'saree',
      image: 'photo-1610030469983-98e550d6193c', gallery: ['photo-1610030469983-98e550d6193c', 'photo-1679006831648-7c9ea12e5807'],
      stitchingFrom: 180, stitchingTo: 250, days: 2, options: ['extra'],
      recommendedFabrics: [], occasion: ['everyday', 'eid', 'wedding', 'party'], silhouette: 'straight', sleeve: 'none', ownFabricOnly: true,
      summary: 'A matched cotton fall stitched along the hem and a neat pico edge on the pallu and border. Bring or courier your saree to the studio.',
      includes: ['Colour-matched fall fabric', 'Machine pico on the open edges', 'Steam press before return', 'Ready in about 2 days'],
      care: 'Fold the saree with the fall inside; air it every few months.'
    },
    {
      id: 'jamdani-saree-finish', code: 'SFP-03', name: 'Jamdani Saree Hand Pico & Fall', nameBn: 'জামদানি হাতের পিকো', category: 'saree',
      image: 'photo-1679006831648-7c9ea12e5807', gallery: ['photo-1679006831648-7c9ea12e5807', 'photo-1612273882937-44c5313400e5'],
      stitchingFrom: 350, stitchingTo: 500, days: 3, options: ['extra'],
      recommendedFabrics: [], occasion: ['wedding', 'eid', 'party'], silhouette: 'straight', sleeve: 'none', ownFabricOnly: true,
      summary: 'For fine jamdani, muslin and katan: a hand-rolled pico that will not pucker the weave and a light fall that keeps the drape soft.',
      includes: ['Hand-rolled pico edge', 'Lightweight fall', 'Loose threads secured, not cut', 'Ready in about 3 days'],
      care: 'Dry clean only. Refold along different lines every few months.'
    },
    {
      id: 'bridal-blouse', code: 'BRD-02', name: 'Bridal Zari Blouse', nameBn: 'ব্রাইডাল জরি ব্লাউজ', category: 'bridal',
      image: 'photo-1677691257363-eebd2abeafec', gallery: ['photo-1677691257363-eebd2abeafec', 'photo-1721324807083-e9ddaa99310e', 'photo-1610047614301-13c63f00c032'],
      stitchingFrom: 3800, stitchingTo: 9500, options: ['collar', 'cuff', 'lining', 'embroidery', 'extra'],
      recommendedFabrics: ['katan', 'silk', 'jamdani'], occasion: ['wedding'], silhouette: 'fitted', sleeve: 'three-quarter', noRush: true,
      summary: 'A fully lined bridal blouse with padded cups on request, hand zari or karchupi on the sleeves and back, and two fittings before the day.',
      includes: ['Two fittings at the studio', 'Satin lining and padding on request', 'Hand embroidery placed to your saree', 'Free adjustment until the wedding week'],
      care: 'Dry clean only. Store flat, wrapped in muslin with the embroidery folded inward.', featured: true
    },
    {
      id: 'groom-sherwani-panjabi', code: 'BRD-06', name: 'Groom’s Sherwani-style Panjabi', nameBn: 'বরের শেরওয়ানি পাঞ্জাবি', category: 'bridal',
      image: 'photo-1734418038517-ffc3a6a6751f', gallery: ['photo-1734418038517-ffc3a6a6751f', 'photo-1734418038940-2e5ee6a1b478'],
      stitchingFrom: 4500, stitchingTo: 12000, options: ['collar', 'cuff', 'lining', 'embroidery', 'extra'],
      recommendedFabrics: ['katan', 'silk', 'jamdani', 'muslin'], occasion: ['wedding'], silhouette: 'fitted', sleeve: 'full', noRush: true,
      summary: 'A structured, knee-length sherwani-style panjabi with a canvas front, satin lining and placement embroidery on the collar and cuffs.',
      includes: ['Two fittings at the studio', 'Canvas front and satin lining', 'Matching churidar', 'Free adjustment until the wedding week'],
      care: 'Dry clean only. Hang on a broad hanger under a breathable cover.'
    }
  ],

  fabrics: [
    { id: 'tangail-cotton-white', name: 'Tangail Cotton', nameBn: 'টাঙ্গাইল সুতি', type: 'cotton', color: 'Chalk white', family: 'white', hex: '#F2EEE6', pricePerMetre: 320, image: 'photo-1594734415578-00fc9540929b', width: 44, inStock: true, note: 'Soft, breathable handloom cotton. Our everyday panjabi fabric.', drape: 'Crisp at first, softens after two washes.', care: 'Machine wash cold, dry in shade.' },
    { id: 'poplin-cotton-sky', name: 'Fine Poplin', nameBn: 'পপলিন', type: 'cotton', color: 'Sky blue', family: 'blue', hex: '#9DB8D6', pricePerMetre: 380, image: 'photo-1611242319342-ed0d65b1a0f0', width: 58, inStock: true, note: 'Tight weave with a light sheen, made for office shirts.', drape: 'Holds a collar and crease well.', care: 'Machine wash 30°C, iron while damp.' },
    { id: 'khadi-cotton-red', name: 'Khadi Cotton', nameBn: 'খাদি', type: 'cotton', color: 'Brick red', family: 'red', hex: '#A3412F', pricePerMetre: 420, image: 'photo-1611007725135-21ca8d0d5357', width: 44, inStock: true, note: 'Hand-spun, slightly uneven slub from Cumilla weavers.', drape: 'Textured and structured; each piece varies a little.', care: 'First wash on its own; colour may bleed slightly.', isNew: true },
    { id: 'mercerised-cotton-olive', name: 'Mercerised Cotton', nameBn: 'মার্সেরাইজড সুতি', type: 'cotton', color: 'Olive', family: 'green', hex: '#6B7350', pricePerMetre: 360, image: 'photo-1764437835866-73c7d0961c46', width: 44, inStock: false, note: 'Smooth cotton with a soft lustre that keeps its colour.', drape: 'Medium weight, falls straight.', care: 'Machine wash cold, inside out.' },
    { id: 'pure-linen-natural', name: 'Pure Linen', nameBn: 'লিনেন', type: 'linen', color: 'Natural flax', family: 'neutral', hex: '#CDBFA8', pricePerMetre: 850, image: 'photo-1528458909336-e7a0adfed0a5', width: 56, inStock: true, note: 'European flax linen, the coolest choice for summer.', drape: 'Crumples beautifully; relaxed fall.', care: 'Machine wash cold, line dry, iron damp.' },
    { id: 'linen-blend-sand', name: 'Linen–Cotton Blend', nameBn: 'লিনেন-কটন', type: 'linen', color: 'Sand', family: 'neutral', hex: '#D9C7A7', pricePerMetre: 620, image: 'photo-1757382603782-839864de55d7', width: 56, inStock: true, note: 'Linen look with fewer creases; easy for daily wear.', drape: 'Soft, slightly structured.', care: 'Machine wash cold.' },
    { id: 'linen-powder', name: 'Washed Linen', nameBn: 'ওয়াশড লিনেন', type: 'linen', color: 'Powder blue', family: 'blue', hex: '#A9BED3', pricePerMetre: 900, image: 'photo-1764437835979-03002314f2b7', width: 56, inStock: true, note: 'Stone-washed for a lived-in softness from day one.', drape: 'Fluid and soft.', care: 'Wash dark colours separately, cold.' },
    { id: 'endi-silk-ivory', name: 'Endi Silk', nameBn: 'এন্ডি সিল্ক', type: 'silk', color: 'Raw ivory', family: 'white', hex: '#EDE3CC', pricePerMetre: 1450, image: 'photo-1619043518800-7f14be467dca', width: 44, inStock: true, note: 'Rajshahi endi (eri) silk with a matte, slubby hand.', drape: 'Warm, soft, with a gentle body.', care: 'Dry clean or hand wash cold with mild soap.' },
    { id: 'rajshahi-silk-teal', name: 'Rajshahi Silk', nameBn: 'রাজশাহী সিল্ক', type: 'silk', color: 'Peacock teal', family: 'green', hex: '#1F6F6B', pricePerMetre: 1250, image: 'photo-1676696706907-0e04665b80bd', width: 44, inStock: true, note: 'Smooth mulberry silk with a quiet sheen.', drape: 'Light and fluid; lining recommended.', care: 'Dry clean only.' },
    { id: 'satin-silk-blush', name: 'Satin Silk', nameBn: 'সাটিন সিল্ক', type: 'silk', color: 'Blush pink', family: 'red', hex: '#E7B9B4', pricePerMetre: 980, image: 'photo-1620763050148-af058ab2fff0', width: 44, inStock: true, note: 'High-sheen satin for blouses and linings.', drape: 'Slippery and fluid.', care: 'Dry clean; iron on silk setting, reverse side.' },
    { id: 'dhakai-jamdani-white', name: 'Dhakai Jamdani', nameBn: 'ঢাকাই জামদানি', type: 'jamdani', color: 'White on white', family: 'white', hex: '#F7F3EA', pricePerMetre: 2200, image: 'photo-1787220272461-2c53528c9349', width: 45, inStock: true, note: 'Handwoven in Rupganj with floating motifs; every metre is slightly different.', drape: 'Sheer, airy and light.', care: 'Dry clean only; never wring.' },
    { id: 'jamdani-marigold', name: 'Half-silk Jamdani', nameBn: 'হাফ-সিল্ক জামদানি', type: 'jamdani', color: 'Marigold', family: 'yellow', hex: '#D98A2B', pricePerMetre: 2600, image: 'photo-1781194519715-a1d72e169b35', width: 45, inStock: false, note: 'Cotton–silk jamdani with gold-thread motifs for festive blouses.', drape: 'Light with a soft sheen.', care: 'Dry clean only.', isNew: true },
    { id: 'mirpur-katan-maroon', name: 'Katan Silk', nameBn: 'কাতান', type: 'katan', color: 'Maroon', family: 'red', hex: '#7A2333', pricePerMetre: 1850, image: 'photo-1518893063132-36e46dbe2428', width: 44, inStock: true, note: 'Mirpur katan with a firm hand, made for bridal and groom’s wear.', drape: 'Rich and structured; holds embroidery well.', care: 'Dry clean only; store wrapped in muslin.' },
    { id: 'katan-navy', name: 'Katan Silk', nameBn: 'কাতান', type: 'katan', color: 'Navy', family: 'blue', hex: '#22305A', pricePerMetre: 1750, image: 'photo-1787554497632-1727c23e58cb', width: 44, inStock: true, note: 'A deep navy katan with a woven gold border option.', drape: 'Structured with a lustrous face.', care: 'Dry clean only.' },
    { id: 'georgette-rose', name: 'Pure Georgette', nameBn: 'জর্জেট', type: 'georgette', color: 'Deep rose', family: 'red', hex: '#9B3B4E', pricePerMetre: 560, image: 'photo-1617055407123-3d7130c1f940', width: 44, inStock: true, note: 'Crinkled, see-through and flowy, best with a lining.', drape: 'Very fluid; flares beautifully.', care: 'Hand wash cold, roll in a towel, no wringing.' },
    { id: 'georgette-peach', name: 'Printed Georgette', nameBn: 'প্রিন্টেড জর্জেট', type: 'georgette', color: 'Peach blossom', family: 'red', hex: '#F0C7AE', pricePerMetre: 620, image: 'photo-1764437835714-322ab28f0770', width: 44, inStock: true, note: 'A soft peach georgette with a faint tonal print.', drape: 'Fluid and light.', care: 'Hand wash cold.' },
    { id: 'crepe-cocoa', name: 'Moss Crepe', nameBn: 'ক্রেপ', type: 'crepe', color: 'Cocoa', family: 'neutral', hex: '#5A4134', pricePerMetre: 480, image: 'photo-1618434958571-459c9c972ae8', width: 58, inStock: true, note: 'Pebbled crepe that resists creases, good for travel.', drape: 'Heavy fall, no cling.', care: 'Machine wash gentle, cold.' },
    { id: 'muslin-pearl', name: 'Revival Muslin', nameBn: 'মসলিন', type: 'muslin', color: 'Pearl', family: 'white', hex: '#F4EFE5', pricePerMetre: 2800, image: 'photo-1606259458027-54d2a728b6ab', width: 44, inStock: false, note: 'Fine-count muslin from today’s revival weavers. Limited lengths.', drape: 'Feather-light and sheer.', care: 'Dry clean only; handle gently.' }
  ],

  fabricTypes: [
    { id: 'cotton', label: 'Cotton', labelBn: 'সুতি' },
    { id: 'linen', label: 'Linen', labelBn: 'লিনেন' },
    { id: 'silk', label: 'Silk', labelBn: 'সিল্ক' },
    { id: 'jamdani', label: 'Jamdani', labelBn: 'জামদানি' },
    { id: 'katan', label: 'Katan', labelBn: 'কাতান' },
    { id: 'georgette', label: 'Georgette', labelBn: 'জর্জেট' },
    { id: 'crepe', label: 'Crepe', labelBn: 'ক্রেপ' },
    { id: 'muslin', label: 'Muslin', labelBn: 'মসলিন' }
  ],
  colorFamilies: [
    { id: 'white', label: 'White & ivory', hex: '#F2EEE6' },
    { id: 'neutral', label: 'Sand & natural', hex: '#CDBFA8' },
    { id: 'blue', label: 'Blue & indigo', hex: '#22305A' },
    { id: 'green', label: 'Green & teal', hex: '#1F6F6B' },
    { id: 'red', label: 'Red & rose', hex: '#9B3B4E' },
    { id: 'yellow', label: 'Marigold & gold', hex: '#D98A2B' }
  ],
  fabricBands: [
    { id: 'under-500', label: 'Under ৳500/m', min: 0, max: 499 },
    { id: '500-1500', label: '৳500–1,500/m', min: 500, max: 1500 },
    { id: '1500-plus', label: 'Over ৳1,500/m', min: 1501, max: 1e9 }
  ],

  /* group: collar | cuff | lining | embroidery | extra. collar, cuff, lining and embroidery allow one choice; extras are multi-select.
     for: style categories the option applies to (omit = all styles that offer the group) */
  optionGroups: [
    { id: 'collar', label: 'Collar & neckline', single: true },
    { id: 'cuff', label: 'Cuff & sleeve hem', single: true },
    { id: 'lining', label: 'Lining', single: true, optional: true },
    { id: 'embroidery', label: 'Embroidery level', single: true, optional: true },
    { id: 'extra', label: 'Extras', single: false }
  ],
  options: [
    { id: 'col-band', label: 'Band collar', price: 0, group: 'collar', for: ['panjabi', 'kurti', 'threepiece', 'bridal'], note: '1.25" standing band' },
    { id: 'col-mandarin', label: 'Mandarin collar', price: 150, group: 'collar', for: ['panjabi', 'kurti', 'threepiece', 'shirt', 'bridal'], note: 'Rounded front corners, interlined' },
    { id: 'col-shirt', label: 'Classic shirt collar', price: 120, group: 'collar', for: ['shirt', 'panjabi'], note: 'Collar stand with removable stays' },
    { id: 'col-camp', label: 'Camp collar', price: 0, group: 'collar', for: ['shirt'], note: 'Open, flat-lying collar' },
    { id: 'col-round', label: 'Round neck', price: 0, group: 'collar', for: ['kurti', 'threepiece', 'blouse', 'bridal'], note: 'Hand-finished facing' },
    { id: 'col-boat', label: 'Boat neckline', price: 100, group: 'collar', for: ['kurti', 'threepiece', 'blouse', 'bridal'], note: 'Wide and shallow' },
    { id: 'col-sweetheart', label: 'Sweetheart neckline', price: 180, group: 'collar', for: ['blouse', 'bridal'], note: 'Shaped front with piping' },
    { id: 'cuf-plain', label: 'Plain sleeve hem', price: 0, group: 'cuff', note: 'Blind-stitched by hand' },
    { id: 'cuf-button', label: 'Two-button cuff', price: 80, group: 'cuff', note: 'Adjustable fit' },
    { id: 'cuf-french', label: 'French cuff', price: 150, group: 'cuff', for: ['shirt', 'panjabi', 'bridal'], note: 'Folded back, for cufflinks' },
    { id: 'lin-cotton', label: 'Cotton lining', price: 250, group: 'lining', note: 'Breathable, for sheer fabrics' },
    { id: 'lin-satin', label: 'Satin lining', price: 450, group: 'lining', note: 'Smooth inside; adds body' },
    { id: 'emb-light', label: 'Light thread work', price: 600, group: 'embroidery', note: 'Neck and cuff motif' },
    { id: 'emb-karchupi', label: 'Karchupi panel', price: 1500, group: 'embroidery', note: 'Hand karchupi on the yoke or neckline' },
    { id: 'emb-zari', label: 'Heavy zari work', price: 3500, group: 'embroidery', for: ['blouse', 'bridal', 'threepiece', 'panjabi'], note: 'Gold thread work, adds about 4 days' },
    { id: 'ext-pocket', label: 'Hidden side pocket', price: 80, group: 'extra', note: 'Deep, secure pocket in the seam' },
    { id: 'ext-monogram', label: 'Monogram', price: 200, group: 'extra', note: 'Up to 3 letters inside the placket or cuff' },
    { id: 'ext-piping', label: 'Contrast piping', price: 180, group: 'extra', note: 'Along neck, placket or hem' },
    { id: 'ext-tassel', label: 'Tassels (latkan)', price: 150, group: 'extra', for: ['blouse', 'saree', 'bridal', 'threepiece'], note: 'Matching hand-made tassels' },
    { id: 'ext-press', label: 'Steam press & garment bag', price: 120, group: 'extra', note: 'Delivered pressed in a cloth bag' }
  ],

  /* Measurements are stored in inches. ref = S/M/L reference ranges (inches) used for the size hint. */
  measFields: [
    { id: 'neck', label: 'Neck', labelBn: 'গলা', unit: 'in', min: 11, max: 22, group: 'upper', help: 'Around the base of the neck where a collar sits; keep one finger under the tape.', ref: { S: '14–14.5', M: '15–15.5', L: '16–16.5' } },
    { id: 'shoulder', label: 'Shoulder', labelBn: 'কাঁধ', unit: 'in', min: 11, max: 24, group: 'upper', help: 'Across the back, from one shoulder bone to the other.', ref: { S: '15–16', M: '16.5–17.5', L: '18–19' } },
    { id: 'chest', short: 'Chest', label: 'Chest / bust', labelBn: 'বুক', unit: 'in', min: 26, max: 60, group: 'upper', help: 'Around the fullest part of the chest, tape level under the arms.', ref: { S: '34–36', M: '38–40', L: '42–44' } },
    { id: 'armhole', label: 'Armhole', labelBn: 'আর্মহোল', unit: 'in', min: 12, max: 26, group: 'upper', help: 'Around the shoulder joint, passing under the arm.', ref: { S: '16–17', M: '18–19', L: '20–21' } },
    { id: 'sleeve', short: 'Sleeve', label: 'Sleeve length', labelBn: 'হাতা', unit: 'in', min: 5, max: 30, group: 'upper', help: 'From the shoulder point down to where you want the sleeve to end.', ref: { S: '22–23', M: '23.5–24.5', L: '25–26' } },
    { id: 'bicep', label: 'Bicep', labelBn: 'বাহু', unit: 'in', min: 8, max: 22, group: 'upper', help: 'Around the fullest part of the upper arm, arm relaxed.', ref: { S: '11–12', M: '12.5–13.5', L: '14–15' } },
    { id: 'wrist', short: 'Wrist', label: 'Wrist / cuff', labelBn: 'কবজি', unit: 'in', min: 5, max: 11, group: 'upper', help: 'Around the wrist bone, add a finger for ease.', ref: { S: '6–6.5', M: '7–7.5', L: '8–8.5' } },
    { id: 'frontNeck', short: 'Front neck', label: 'Front neck depth', labelBn: 'সামনের গলা', unit: 'in', min: 3, max: 12, group: 'upper', help: 'From the shoulder–neck point straight down to the neckline you want (blouses and kurtis).', ref: { S: '6', M: '6.5', L: '7' } },
    { id: 'backNeck', short: 'Back neck', label: 'Back neck depth', labelBn: 'পেছনের গলা', unit: 'in', min: 2, max: 12, group: 'upper', help: 'From the base of the neck at the back down to the back neckline.', ref: { S: '4', M: '4.5', L: '5' } },
    { id: 'waist', label: 'Waist', labelBn: 'কোমর', unit: 'in', min: 20, max: 56, group: 'whole', help: 'Around the natural waist, the narrowest part, without pulling in.', ref: { S: '28–30', M: '32–34', L: '36–38' } },
    { id: 'hip', label: 'Hip', labelBn: 'হিপ', unit: 'in', min: 26, max: 64, group: 'whole', help: 'Around the fullest part of the hips, feet together.', ref: { S: '36–38', M: '40–42', L: '44–46' } },
    { id: 'length', short: 'Length', label: 'Top length', labelBn: 'লম্বা', unit: 'in', min: 12, max: 56, group: 'whole', help: 'From the highest shoulder point down the front to where the hem should fall.', ref: { S: '38–40', M: '41–43', L: '44–46' } },
    { id: 'trouserWaist', label: 'Trouser waist', labelBn: 'প্যান্টের কোমর', unit: 'in', min: 20, max: 56, group: 'lower', help: 'Where you wear your trousers or salwar, usually just below the navel.', ref: { S: '28–30', M: '32–34', L: '36–38' } },
    { id: 'thigh', label: 'Thigh', labelBn: 'উরু', unit: 'in', min: 14, max: 36, group: 'lower', help: 'Around the fullest part of one thigh.', ref: { S: '20–21', M: '22–23', L: '24–25' } },
    { id: 'knee', label: 'Knee', labelBn: 'হাঁটু', unit: 'in', min: 10, max: 26, group: 'lower', help: 'Around the knee with the leg straight.', ref: { S: '14–15', M: '15.5–16.5', L: '17–18' } },
    { id: 'bottom', short: 'Hem', label: 'Hem opening', labelBn: 'মুহুরি', unit: 'in', min: 5, max: 26, group: 'lower', help: 'Around the ankle hem you want: narrow for churidar, wide for palazzo.', ref: { S: '7–14', M: '7.5–15', L: '8–16' } },
    { id: 'inseam', label: 'Inseam', labelBn: 'ইনসিম', unit: 'in', min: 18, max: 38, group: 'lower', help: 'Inside the leg from the crotch to the ankle, barefoot.', ref: { S: '28–29', M: '30–31', L: '32–33' } },
    { id: 'trouserLength', label: 'Trouser length', labelBn: 'প্যান্টের লম্বা', unit: 'in', min: 26, max: 48, group: 'lower', help: 'Outside the leg from the waistband to the hem.', ref: { S: '38–39', M: '40–41', L: '42–43' } }
  ],
  measGroups: [
    { id: 'upper', label: 'Upper body' },
    { id: 'lower', label: 'Lower body' },
    { id: 'whole', label: 'Whole body' }
  ],
  /* Fields the studio needs for each category (others are optional) */
  measFor: {
    panjabi: ['neck', 'shoulder', 'chest', 'armhole', 'sleeve', 'wrist', 'waist', 'hip', 'length'],
    kurti: ['shoulder', 'chest', 'armhole', 'sleeve', 'frontNeck', 'waist', 'hip', 'length'],
    blouse: ['shoulder', 'chest', 'armhole', 'sleeve', 'bicep', 'frontNeck', 'backNeck', 'waist', 'length'],
    threepiece: ['shoulder', 'chest', 'armhole', 'sleeve', 'frontNeck', 'waist', 'hip', 'length', 'trouserWaist', 'bottom', 'trouserLength'],
    shirt: ['neck', 'shoulder', 'chest', 'armhole', 'sleeve', 'wrist', 'waist', 'length'],
    trousers: ['trouserWaist', 'hip', 'thigh', 'knee', 'bottom', 'inseam', 'trouserLength'],
    saree: [],
    bridal: ['shoulder', 'chest', 'armhole', 'sleeve', 'bicep', 'frontNeck', 'backNeck', 'waist', 'hip', 'length']
  },
  fits: [
    { id: 'slim', label: 'Slim', note: 'Close to the body, about 2" of ease at the chest' },
    { id: 'regular', label: 'Regular', note: 'Comfortable, about 4" of ease' },
    { id: 'relaxed', label: 'Relaxed', note: 'Roomy, about 6" of ease' }
  ],
  measureTips: [
    { icon: 'shirt', title: 'Over light clothing', text: 'Measure over a thin kameez or vest, never over a sweater or a padded jacket.' },
    { icon: 'ruler', title: 'Keep the tape level', text: 'Around the chest, waist and hip the tape should run parallel to the floor all the way round.' },
    { icon: 'hand', title: 'Snug, not tight', text: 'Slide one finger under the tape. We add the ease for your fit preference.' },
    { icon: 'users', title: 'Ask someone to help', text: 'Shoulder, back neck and sleeve are easier and more accurate when someone else holds the tape.' },
    { icon: 'footprints', title: 'Barefoot for lengths', text: 'Take inseam and trouser length barefoot, standing straight with weight on both feet.' },
    { icon: 'package', title: 'Or send a garment', text: 'A panjabi or blouse that fits you well is the best reference. Courier it and we measure it here.' }
  ],

  tailors: [
    { name: 'Abdul Karim', role: 'Head cutter', years: 28, speciality: 'Panjabi and sherwani patterns; cuts every bridal order himself', image: 'photo-1768746350424-ee28a364dcf5' },
    { name: 'Rahima Begum', role: 'Blouse master', years: 19, speciality: 'Princess-cut and bridal blouses, two-fitting process', image: 'photo-1673201229733-69d19c5c4a87' },
    { name: 'Monir Hossain', role: 'Shirt & trouser tailor', years: 14, speciality: 'Office shirts, curtain waistbands, single-needle seams', image: 'photo-1623578059518-bbdb071eab81' },
    { name: 'Shirin Akter', role: 'Embroidery lead', years: 16, speciality: 'Karchupi and zari placement for wedding wear', image: 'photo-1764298493231-59ae059cdc7e' },
    { name: 'Jamal Uddin', role: 'Finishing & alterations', years: 11, speciality: 'Hand hems, pico and the free first alteration', image: 'photo-1633655442356-ab2dbc69c772' }
  ],

  reviews: [
    { name: 'Tanvir A.', style: 'Classic Band Collar Panjabi', city: 'Dhanmondi, Dhaka', rating: 5, text: 'They kept my measurements from last Eid, so this year I only sent a message. The collar sits exactly where I like it.', date: '2026-04-02' },
    { name: 'Nusrat J.', style: 'Princess-cut Saree Blouse', city: 'Uttara, Dhaka', rating: 5, text: 'First blouse that did not need a second alteration. They sent a photo before finishing the hooks, which I appreciated.', date: '2026-10-18' },
    { name: 'Farhana R.', style: 'Classic Salwar Kameez Three-piece', city: 'Chattogram', rating: 4, text: 'I sent my measurements on WhatsApp from Chattogram and the set arrived in 9 days. The salwar was a little long; the free alteration fixed it.', date: '2026-08-11' },
    { name: 'Imran H.', style: 'Tailored Cotton Shirt', city: 'Gulshan, Dhaka', rating: 5, text: 'Ordered three office shirts in poplin. Same fit on all three, buttons sewn properly, and they remembered I prefer a slimmer sleeve.', date: '2026-06-23' },
    { name: 'Sabrina K.', style: 'Bridal Zari Blouse', city: 'Sylhet', rating: 5, text: 'Two fittings, patient with every change, and the zari matched my katan perfectly. Worth booking three weeks ahead.', date: '2026-02-14' },
    { name: 'Rafiq M.', style: 'Saree Fall & Pico', city: 'Mirpur, Dhaka', rating: 4, text: 'Dropped my mother’s sarees on Saturday and collected on Monday. Neat pico and the fall colour matched well.', date: '2026-09-05' },
    { name: 'Ayesha S.', style: 'Everyday A-line Kurti', city: 'Rajshahi', rating: 5, text: 'I used my own khadi fabric. They told me honestly it would shrink and cut it with extra length. Lovely finish inside too.', date: '2026-07-29' },
    { name: 'Shafiq U.', style: 'Groom’s Sherwani-style Panjabi', city: 'Bashundhara, Dhaka', rating: 5, text: 'Progress photos on WhatsApp every few days kept me calm before the wedding. The fit on the shoulders is excellent.', date: '2026-01-20' }
  ],

  faqs: [
    { q: 'Can I bring my own fabric?', a: 'Yes. Choose “Bring my own fabric” on any style and the fabric cost becomes ৳0. Bring or courier it to the studio; we check the length and tell you on WhatsApp if anything more is needed (lining, extra length for shrinkage).' },
    { q: 'How do alterations work?', a: 'The first alteration within 14 days of delivery is free if the piece was stitched to the measurements we confirmed. Bring it to the studio or courier it back; most alterations take 1–2 days.' },
    { q: 'Do you take rush orders?', a: 'Often, yes, but always subject to availability. A rush order adds a surcharge to stitching and options and aims for a shorter turnaround. Bridal pieces are not taken as rush orders because they need fittings.' },
    { q: 'I live outside Dhaka. How do I give measurements?', a: 'Use the measurement guide and save your profile on this site, or courier us a garment that fits you well. We call or message to double-check anything unusual before cutting.' },
    { q: 'Can I return a made-to-measure piece?', a: 'Made-to-measure pieces cannot be returned because they are cut for you, but we fix any fit issue under the free alteration. If we make a mistake against your confirmed measurements, we remake it or refund the stitching charge.' },
    { q: 'When does stitching start?', a: 'Only after we confirm your measurements, fabric and price on WhatsApp and receive the advance. Your ready date is counted from that point.' }
  ],

  care: [
    { icon: 'droplets', title: 'Wash cold', text: 'Cold water and mild soap keep colours and threads true.' },
    { icon: 'sun-dim', title: 'Dry in shade', text: 'Direct sun fades indigo, rose and marigold quickly.' },
    { icon: 'flame', title: 'Iron inside out', text: 'Press embroidery and silk from the reverse side.' },
    { icon: 'package', title: 'Store in muslin', text: 'Wrap silk, katan and jamdani; refold every few months.' }
  ],

  process: [
    { title: 'Consult', text: 'Tell us the occasion on WhatsApp or at the studio. We suggest a style and fabric that suit it.' },
    { title: 'Measure', text: 'We take or confirm 9–14 measurements and note how you like the fit.' },
    { title: 'Cut', text: 'Our head cutter drafts the pattern by hand and cuts with seam allowance to spare.' },
    { title: 'Stitch', text: 'One tailor stitches your piece from start to finish. We send a progress photo.' },
    { title: 'Finish', text: 'Hand hems, buttons, pico and a final press. Every seam is checked inside and out.' },
    { title: 'Deliver', text: 'Collect at the studio or receive it by courier anywhere in Bangladesh.' }
  ],

  districts: ['Dhaka', 'Gazipur', 'Narayanganj', 'Munshiganj', 'Narsingdi', 'Manikganj', 'Tangail', 'Mymensingh', 'Sherpur', 'Jamalpur', 'Netrokona', 'Kishoreganj', 'Chattogram', 'Cox’s Bazar', 'Cumilla', 'Feni', 'Noakhali', 'Brahmanbaria', 'Sylhet', 'Moulvibazar', 'Habiganj', 'Sunamganj', 'Rajshahi', 'Bogura', 'Pabna', 'Natore', 'Naogaon', 'Khulna', 'Jashore', 'Kushtia', 'Satkhira', 'Barishal', 'Patuakhali', 'Bhola', 'Rangpur', 'Dinajpur', 'Kurigram', 'Thakurgaon', 'Faridpur', 'Gopalganj'],
  deliveryWindows: [
    { id: 'morning', label: 'Morning (10:00–13:00)' },
    { id: 'afternoon', label: 'Afternoon (13:00–17:00)' },
    { id: 'evening', label: 'Evening (17:00–20:00)' }
  ]
};
