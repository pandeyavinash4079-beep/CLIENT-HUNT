const bcrypt = require('bcryptjs');
const { initDb, queryOne, run, exec, transaction } = require('./database');

const PRODUCTS_DATA = [
  // 1. SHIRTS & OVERSHIRTS (4)
  {
    slug: 'box-fit-100-cotton-textured-shirt',
    name: 'Box Fit 100% Cotton Textured Shirt',
    category: 'Shirts & Overshirts',
    subcategory: 'Shirts',
    badge: 'NEW IN',
    price: 1199,
    compare_at_price: 1599,
    short_description: 'Lightweight 100% cotton textured-weave Cuban collar half-sleeve shirt.',
    description:
      'Cut in a modern relaxed Box Fit from breathable textured-weave cotton. Styled with a crisp open Cuban collar and clean straight hem for effortless everyday layering.',
    fabric: '100% Breathable Textured Cotton',
    care: 'Cold machine wash inside out. Do not bleach.',
    fit: 'Relaxed Box Fit',
    image_url: '/images/snitch/box-fit-cotton-shirt.jpg',
    is_featured: 1,
    variants: [
      { sku: '4MSS4567-01-CRM-XS', size: 'XS', color_name: 'Cream', color_hex: '#FFE4C8', stock: 5 },
      { sku: '4MSS4567-01-CRM-S', size: 'S', color_name: 'Cream', color_hex: '#FFE4C8', stock: 8 },
      { sku: '4MSS4567-01-CRM-M', size: 'M', color_name: 'Cream', color_hex: '#FFE4C8', stock: 10 },
      { sku: '4MSS4567-01-CRM-L', size: 'L', color_name: 'Cream', color_hex: '#FFE4C8', stock: 7 },
      { sku: '4MSS4567-01-CRM-XL', size: 'XL', color_name: 'Cream', color_hex: '#FFE4C8', stock: 4 },
      { sku: '4MSS4567-01-CRM-XXL', size: 'XXL', color_name: 'Cream', color_hex: '#FFE4C8', stock: 0 },
      { sku: '4MSS4567-01-BLK-S', size: 'S', color_name: 'Charcoal Black', color_hex: '#201F1F', stock: 6 },
      { sku: '4MSS4567-01-BLK-M', size: 'M', color_name: 'Charcoal Black', color_hex: '#201F1F', stock: 9 },
      { sku: '4MSS4567-01-BLK-L', size: 'L', color_name: 'Charcoal Black', color_hex: '#201F1F', stock: 5 },
      { sku: '4MSS4567-01-ESP-M', size: 'M', color_name: 'Espresso Brown', color_hex: '#5C4033', stock: 4 },
      { sku: '4MSS4567-01-ESP-L', size: 'L', color_name: 'Espresso Brown', color_hex: '#5C4033', stock: 3 },
    ],
  },
  {
    slug: 'lining-maroon-shirt',
    name: 'Lining Maroon Shirt',
    category: 'Shirts & Overshirts',
    subcategory: 'Shirts',
    badge: '50% OFF',
    price: 999,
    compare_at_price: 1998,
    short_description: '100% cotton vertical striped slim-fit full-sleeve shirt.',
    description:
      'Sharp vertical stripes in rich maroon cotton tailored in a flattering Slim Fit with a classic button-down collar and curved cuffs.',
    fabric: '100% Combed Cotton',
    care: 'Gentle machine wash cold. Warm iron.',
    fit: 'Slim Fit',
    image_url: '/images/snitch/lining-maroon-shirt.jpg',
    is_featured: 1,
    variants: [
      { sku: '4MSS1052-01-MRN-S', size: 'S', color_name: 'Maroon', color_hex: '#5B2333', stock: 7 },
      { sku: '4MSS1052-01-MRN-M', size: 'M', color_name: 'Maroon', color_hex: '#5B2333', stock: 12 },
      { sku: '4MSS1052-01-MRN-L', size: 'L', color_name: 'Maroon', color_hex: '#5B2333', stock: 9 },
      { sku: '4MSS1052-01-MRN-XL', size: 'XL', color_name: 'Maroon', color_hex: '#5B2333', stock: 4 },
      { sku: '4MSS1052-01-MRN-XXL', size: 'XXL', color_name: 'Maroon', color_hex: '#5B2333', stock: 2 },
    ],
  },
  {
    slug: 'magnetic-ambition-double-pocket-overshirt',
    name: 'Magnetic Ambition Double Pocket Overshirt',
    category: 'Shirts & Overshirts',
    subcategory: 'Overshirts',
    badge: 'NEW IN',
    price: 1799,
    compare_at_price: null,
    short_description: 'Burgundy cotton canvas overshirt with dual chest flap pockets.',
    description:
      'Heavyweight 100% cotton canvas overshirt engineered for effortless layering. Features twin buttoned flap pockets, spread collar, and bold graphic back detail.',
    fabric: '100% Heavyweight Cotton Canvas',
    care: 'Cold wash separately. Line dry in shade.',
    fit: 'Relaxed Fit',
    image_url: '/images/snitch/magnetic-ambition-overshirt.jpg',
    is_featured: 1,
    variants: [
      { sku: '4OS0006-01-BRG-XS', size: 'XS', color_name: 'Burgundy', color_hex: '#4A2531', stock: 3 },
      { sku: '4OS0006-01-BRG-S', size: 'S', color_name: 'Burgundy', color_hex: '#4A2531', stock: 6 },
      { sku: '4OS0006-01-BRG-M', size: 'M', color_name: 'Burgundy', color_hex: '#4A2531', stock: 8 },
      { sku: '4OS0006-01-BRG-L', size: 'L', color_name: 'Burgundy', color_hex: '#4A2531', stock: 6 },
      { sku: '4OS0006-01-BRG-XL', size: 'XL', color_name: 'Burgundy', color_hex: '#4A2531', stock: 4 },
      { sku: '4OS0006-01-BRG-XXL', size: 'XXL', color_name: 'Burgundy', color_hex: '#4A2531', stock: 2 },
    ],
  },
  {
    slug: 'double-pocket-corduroy-overshirt',
    name: 'Double Pocket Corduroy Overshirt',
    category: 'Shirts & Overshirts',
    subcategory: 'Overshirts',
    badge: 'BESTSELLER',
    price: 1899,
    compare_at_price: 2299,
    short_description: 'Textured ribbed corduroy overshirt with dual utility flap pockets.',
    description:
      'Durable ribbed corduroy cut for crisp everyday layering over tees or knits. Styled with horn-finish snaps and structured chest pockets.',
    fabric: '54% Cotton, 46% Polyester Ribbed Corduroy',
    care: 'Machine wash cold gentle cycle.',
    fit: 'Regular Fit',
    image_url: '/images/snitch/double-pocket-corduroy-overshirt.jpg',
    is_featured: 0,
    variants: [
      { sku: '4XX0034-01-WHT-XS', size: 'XS', color_name: 'Crisp White', color_hex: '#F5F5F3', stock: 4 },
      { sku: '4XX0034-01-WHT-S', size: 'S', color_name: 'Crisp White', color_hex: '#F5F5F3', stock: 7 },
      { sku: '4XX0034-01-WHT-M', size: 'M', color_name: 'Crisp White', color_hex: '#F5F5F3', stock: 10 },
      { sku: '4XX0034-01-WHT-L', size: 'L', color_name: 'Crisp White', color_hex: '#F5F5F3', stock: 6 },
      { sku: '4XX0034-01-WHT-XL', size: 'XL', color_name: 'Crisp White', color_hex: '#F5F5F3', stock: 5 },
      { sku: '4XX0034-01-WHT-XXL', size: 'XXL', color_name: 'Crisp White', color_hex: '#F5F5F3', stock: 3 },
    ],
  },

  // 2. JACKETS & POLOS (3)
  {
    slug: 'black-zipper-knitted-polo-t-shirt',
    name: 'Black Zipper Knitted Polo T-Shirt',
    category: 'Jackets & Polos',
    subcategory: 'Polos',
    badge: '53% OFF',
    price: 1316,
    compare_at_price: 2798,
    short_description: '100% cotton textured self-design knit polo with zip collar.',
    description:
      'Refined knitwear with a sleek quarter-zip placket and subtle self-knit texture. Designed for sharp evening wear and smart-casual layering.',
    fabric: '100% Textured Cotton Knit',
    care: 'Hand wash cold, dry flat.',
    fit: 'Slim Fit',
    image_url: '/images/snitch/black-zipper-knit-polo.jpg',
    is_featured: 1,
    variants: [
      { sku: '4MST2440-03-BLK-XS', size: 'XS', color_name: 'Jet Black', color_hex: '#141414', stock: 4 },
      { sku: '4MST2440-03-BLK-S', size: 'S', color_name: 'Jet Black', color_hex: '#141414', stock: 8 },
      { sku: '4MST2440-03-BLK-M', size: 'M', color_name: 'Jet Black', color_hex: '#141414', stock: 11 },
      { sku: '4MST2440-03-BLK-L', size: 'L', color_name: 'Jet Black', color_hex: '#141414', stock: 7 },
      { sku: '4MST2440-03-BLK-XL', size: 'XL', color_name: 'Jet Black', color_hex: '#141414', stock: 5 },
      { sku: '4MST2440-03-BLK-XXL', size: 'XXL', color_name: 'Jet Black', color_hex: '#141414', stock: 0 },
    ],
  },
  {
    slug: 'northside-embroidered-oversized-varsity-jacket',
    name: 'Northside Embroidered Oversized Varsity Jacket',
    category: 'Jackets & Polos',
    subcategory: 'Outerwear',
    badge: 'TRENDING',
    price: 3999,
    compare_at_price: 4499,
    short_description: 'Collegiate letterman varsity jacket with contrast sleeves & striped trims.',
    description:
      'Statement outerwear crafted in heavyweight fleece blend with smooth quilted interior lining, chenille-inspired Northside embroidery, and snap-button front.',
    fabric: 'Heavyweight Cotton-Poly Fleece with Quilted Lining',
    care: 'Dry clean recommended.',
    fit: 'Oversized Fit',
    image_url: '/images/snitch/northside-varsity-jacket.jpg',
    is_featured: 1,
    variants: [
      { sku: '4JK0050-01-CRM-S', size: 'S', color_name: 'Cream & Navy', color_hex: '#EDE9DE', stock: 5 },
      { sku: '4JK0050-01-CRM-M', size: 'M', color_name: 'Cream & Navy', color_hex: '#EDE9DE', stock: 7 },
      { sku: '4JK0050-01-CRM-L', size: 'L', color_name: 'Cream & Navy', color_hex: '#EDE9DE', stock: 6 },
      { sku: '4JK0050-01-CRM-XL', size: 'XL', color_name: 'Cream & Navy', color_hex: '#EDE9DE', stock: 2 },
    ],
  },
  {
    slug: 'off-season-contrast-piping-oversized-hoodie',
    name: 'Off Season Contrast Piping Oversized Hoodie',
    category: 'Jackets & Polos',
    subcategory: 'Hoodies',
    badge: 'NEW IN',
    price: 1999,
    compare_at_price: null,
    short_description: 'Emerald green fleece oversized hoodie with crisp white piping.',
    description:
      'Drop-shoulder oversized hoodie featuring varsity-inspired striped ribbed cuffs, contrast white piping seams, and embroidered chest typography.',
    fabric: '320 GSM Cotton-Polyester Brushed Fleece',
    care: 'Machine wash cold inside out.',
    fit: 'Oversized Fit',
    image_url: '/images/snitch/off-season-piping-hoodie.jpg',
    is_featured: 1,
    variants: [
      { sku: '4HD0067-01-GRN-S', size: 'S', color_name: 'Emerald Green', color_hex: '#0E6B47', stock: 6 },
      { sku: '4HD0067-01-GRN-M', size: 'M', color_name: 'Emerald Green', color_hex: '#0E6B47', stock: 9 },
      { sku: '4HD0067-01-GRN-L', size: 'L', color_name: 'Emerald Green', color_hex: '#0E6B47', stock: 7 },
      { sku: '4HD0067-01-GRN-XL', size: 'XL', color_name: 'Emerald Green', color_hex: '#0E6B47', stock: 4 },
    ],
  },

  // 3. JEANS & BOTTOMWEAR (4)
  {
    slug: 'washed-baggy-jeans',
    name: 'Washed Baggy Jeans',
    category: 'Jeans & Bottomwear',
    subcategory: 'Jeans',
    badge: 'BESTSELLER',
    price: 2099,
    compare_at_price: null,
    short_description: '100% cotton faded light-blue denim in wide-leg baggy fit.',
    description:
      'Vintage enzyme-washed rigid denim shaped in a clean wide-leg Baggy Fit with five-pocket hardware and effortless drape over sneakers.',
    fabric: '100% Cotton Non-Stretch Vintage Denim',
    care: 'Wash cold separately inside out.',
    fit: 'Baggy Wide-Leg Fit',
    image_url: '/images/snitch/washed-baggy-jeans.jpg',
    is_featured: 1,
    variants: [
      { sku: '4JE150-01-BLU-28', size: '28', color_name: 'Light Washed Blue', color_hex: '#7B9BBF', stock: 5 },
      { sku: '4JE150-01-BLU-30', size: '30', color_name: 'Light Washed Blue', color_hex: '#7B9BBF', stock: 9 },
      { sku: '4JE150-01-BLU-32', size: '32', color_name: 'Light Washed Blue', color_hex: '#7B9BBF', stock: 11 },
      { sku: '4JE150-01-BLU-34', size: '34', color_name: 'Light Washed Blue', color_hex: '#7B9BBF', stock: 8 },
      { sku: '4JE150-01-BLU-36', size: '36', color_name: 'Light Washed Blue', color_hex: '#7B9BBF', stock: 4 },
      { sku: '4JE150-01-BLU-38', size: '38', color_name: 'Light Washed Blue', color_hex: '#7B9BBF', stock: 3 },
    ],
  },
  {
    slug: 'everett-black-cargo-pant',
    name: 'Everett Black Cargo Pant',
    category: 'Jeans & Bottomwear',
    subcategory: 'Cargo Pants',
    badge: '53% OFF',
    price: 1410,
    compare_at_price: 2998,
    short_description: 'Relaxed fit utility cargo trousers in charcoal black twill.',
    description:
      'Everyday utilitarian cargo pants built with roomy side bellows pockets, articulated knees, and a clean relaxed straight leg.',
    fabric: '98% Cotton Twill, 2% Elastane',
    care: 'Machine wash cold.',
    fit: 'Relaxed Fit',
    image_url: '/images/snitch/everett-black-cargo.jpg',
    is_featured: 0,
    variants: [
      { sku: '4MSR5039-05-BLK-30', size: '30', color_name: 'Charcoal Black', color_hex: '#242528', stock: 6 },
      { sku: '4MSR5039-05-BLK-32', size: '32', color_name: 'Charcoal Black', color_hex: '#242528', stock: 10 },
      { sku: '4MSR5039-05-BLK-34', size: '34', color_name: 'Charcoal Black', color_hex: '#242528', stock: 7 },
      { sku: '4MSR5039-05-BLK-36', size: '36', color_name: 'Charcoal Black', color_hex: '#242528', stock: 5 },
      { sku: '4MSR5039-05-BLK-38', size: '38', color_name: 'Charcoal Black', color_hex: '#242528', stock: 2 },
    ],
  },
  {
    slug: 'hip-hop-ice-blue-baggy-cargo-jeans',
    name: 'Hip Hop Ice Blue Baggy Cargo Jeans',
    category: 'Jeans & Bottomwear',
    subcategory: 'Cargo Denim',
    badge: '60% OFF',
    price: 1359,
    compare_at_price: 3398,
    short_description: '100% cotton ice-blue baggy cargo denim with side utility pockets.',
    description:
      'Street-ready baggy cargo jeans washed in crisp ice blue with oversized flap utility pockets and relaxed all-day comfort.',
    fabric: '100% Cotton Washed Denim',
    care: 'Cold machine wash inside out.',
    fit: 'Baggy Fit',
    image_url: '/images/snitch/ice-blue-cargo-jeans.jpg',
    is_featured: 0,
    variants: [
      { sku: '4MSD3583-01-ICE-30', size: '30', color_name: 'Ice Blue', color_hex: '#A5C0D6', stock: 6 },
      { sku: '4MSD3583-01-ICE-32', size: '32', color_name: 'Ice Blue', color_hex: '#A5C0D6', stock: 8 },
      { sku: '4MSD3583-01-ICE-34', size: '34', color_name: 'Ice Blue', color_hex: '#A5C0D6', stock: 5 },
      { sku: '4MSD3583-01-ICE-36', size: '36', color_name: 'Ice Blue', color_hex: '#A5C0D6', stock: 0 },
    ],
  },
  {
    slug: 'beige-slim-fit-stretch-trousers',
    name: 'Beige Slim Fit Stretch Trousers',
    category: 'Jeans & Bottomwear',
    subcategory: 'Trousers',
    badge: '57% OFF',
    price: 1513,
    compare_at_price: 3518,
    short_description: 'Tailored slim-fit stretch trousers in versatile warm beige.',
    description:
      'Crease-resistant tailored stretch trousers engineered for 9-to-midnight versatility. Pairs cleanly with oversized overshirts or knit polos.',
    fabric: '97.4% Polyester, 2.6% Elastane',
    care: 'Gentle machine wash or dry clean.',
    fit: 'Slim Tapered Fit',
    image_url: '/images/snitch/beige-slim-trousers.jpg',
    is_featured: 0,
    variants: [
      { sku: '4MSR5194-01-BGE-28', size: '28', color_name: 'Beige', color_hex: '#CBB9A1', stock: 4 },
      { sku: '4MSR5194-01-BGE-30', size: '30', color_name: 'Beige', color_hex: '#CBB9A1', stock: 8 },
      { sku: '4MSR5194-01-BGE-32', size: '32', color_name: 'Beige', color_hex: '#CBB9A1', stock: 9 },
      { sku: '4MSR5194-01-BGE-34', size: '34', color_name: 'Beige', color_hex: '#CBB9A1', stock: 6 },
      { sku: '4MSR5194-01-BGE-36', size: '36', color_name: 'Beige', color_hex: '#CBB9A1', stock: 3 },
    ],
  },

  // 4. FOOTWEAR & ACCESSORIES (5)
  {
    slug: 'rogue-colorblock-sneakers',
    name: 'Rogue Colorblock Sneakers',
    category: 'Footwear & Accessories',
    subcategory: 'Footwear',
    badge: 'NEW IN',
    price: 2999,
    compare_at_price: 3499,
    short_description: 'Retro low-top PU sneakers with perforated toe box & cushioned sole.',
    description:
      'Retro court-inspired colorblock sneakers built with a structured off-white upper, crimson and navy panels, padded collar, and high-grip TPR outsole.',
    fabric: 'Premium PU Upper & Cushioned TPR Outsole',
    care: 'Wipe clean with damp microfiber cloth.',
    fit: 'True to UK Sizing',
    image_url: '/images/snitch/rogue-colorblock-sneakers.jpg',
    is_featured: 1,
    variants: [
      { sku: 'SH0203-02-OFF-UK6', size: 'UK 6', color_name: 'Off-White Multi', color_hex: '#F3EFE6', stock: 4 },
      { sku: 'SH0203-02-OFF-UK7', size: 'UK 7', color_name: 'Off-White Multi', color_hex: '#F3EFE6', stock: 6 },
      { sku: 'SH0203-02-OFF-UK8', size: 'UK 8', color_name: 'Off-White Multi', color_hex: '#F3EFE6', stock: 8 },
      { sku: 'SH0203-02-OFF-UK9', size: 'UK 9', color_name: 'Off-White Multi', color_hex: '#F3EFE6', stock: 7 },
      { sku: 'SH0203-02-OFF-UK10', size: 'UK 10', color_name: 'Off-White Multi', color_hex: '#F3EFE6', stock: 5 },
      { sku: 'SH0203-02-OFF-UK11', size: 'UK 11', color_name: 'Off-White Multi', color_hex: '#F3EFE6', stock: 2 },
    ],
  },
  {
    slug: 'dark-eau-de-parfum-100ml',
    name: 'DARK (Eau de Parfum - 100ml)',
    category: 'Footwear & Accessories',
    subcategory: 'Fragrance',
    badge: '50% OFF',
    price: 550,
    compare_at_price: 1099,
    short_description: 'Long-lasting woody amber fragrance with bergamot, rose & leather notes.',
    description:
      'High-concentration Eau de Parfum (15–25% oil concentration) delivering 8+ hours of sillage with top notes of pink pepper & bergamot settling into warm amber, vanilla, and leather.',
    fabric: 'Eau de Parfum · 100ml Matte Glass Flacon',
    care: 'Store in a cool, dry place away from direct sunlight.',
    fit: '100ml Spray Bottle',
    image_url: '/images/snitch/dark-eau-de-parfum.jpg',
    is_featured: 0,
    variants: [
      { sku: '4MSFR0926-BLK-100ML', size: '100ml', color_name: 'Noir Flacon', color_hex: '#181818', stock: 14 },
    ],
  },
  {
    slug: 'retro-round-black-sunglasses',
    name: 'Retro Round Black Sunglasses',
    category: 'Footwear & Accessories',
    subcategory: 'Eyewear',
    badge: 'TRENDING',
    price: 1299,
    compare_at_price: null,
    short_description: 'Full-frame lightweight UV400 polarized round black sunglasses.',
    description:
      'Architectural round eyewear crafted with slim copper alloy frames and UV400-shielded polycarbonate lenses for all-day glare protection.',
    fabric: 'Copper Alloy Frame & UV400 Polycarbonate Lenses',
    care: 'Wipe with microfiber pouch included.',
    fit: '49mm Lens / Free Size',
    image_url: '/images/snitch/retro-round-sunglasses.jpg',
    is_featured: 0,
    variants: [
      { sku: 'SN0154-01-BLK-FS', size: 'Free Size', color_name: 'Matte Black', color_hex: '#111111', stock: 10 },
      { sku: 'SN0154-01-TRT-FS', size: 'Free Size', color_name: 'Tortoise', color_hex: '#5C3D28', stock: 0 },
    ],
  },
  {
    slug: 'core-lab-brown-bucket-hat',
    name: 'Core Lab Brown Bucket Hat',
    category: 'Footwear & Accessories',
    subcategory: 'Headwear',
    badge: 'LIMITED',
    price: 1199,
    compare_at_price: null,
    short_description: '100% cotton minimalist plain-weave everyday bucket hat.',
    description:
      'Structured everyday bucket hat cut from breathable brushed cotton twill with tonal stitched brim and minimal Core Lab interior label.',
    fabric: '100% Brushed Cotton Twill',
    care: 'Spot clean with mild detergent.',
    fit: 'Free Size (58cm)',
    image_url: '/images/snitch/core-lab-bucket-hat.jpg',
    is_featured: 0,
    variants: [
      { sku: '4MHT1002-01-BRN-FS', size: 'Free Size', color_name: 'Warm Brown', color_hex: '#4B3527', stock: 8 },
    ],
  },
  {
    slug: 'silver-brushed-rectangle-pendant-chain',
    name: 'Silver Brushed Rectangle Pendant Chain',
    category: 'Footwear & Accessories',
    subcategory: 'Jewellery',
    badge: 'NEW IN',
    price: 799,
    compare_at_price: 999,
    short_description: 'Stainless-steel brushed silver pendant with diagonal cut detail.',
    description:
      'Tarnish-resistant 316L stainless steel rectangular pendant in a refined brushed silver finish hung on a classic box-link chain.',
    fabric: '316L Brushed Stainless Steel',
    care: 'Wipe dry after wear; avoid harsh chemicals.',
    fit: '22-Inch Box Chain (Free Size)',
    image_url: '/images/snitch/silver-pendant-chain.jpg',
    is_featured: 0,
    variants: [
      { sku: '4MAC0065-01-SLV-FS', size: 'Free Size', color_name: 'Brushed Silver', color_hex: '#C0C2C5', stock: 12 },
    ],
  },
];

function seedDatabase({ reset = false } = {}) {
  const existingCount = queryOne('SELECT COUNT(*) AS count FROM products');
  if (!reset && existingCount && existingCount.count > 0) {
    return { seeded: false, reason: 'Database already populated' };
  }

  transaction(() => {
    if (reset) {
      exec(`
        DELETE FROM order_items;
        DELETE FROM orders;
        DELETE FROM cart_items;
        DELETE FROM cart_sessions;
        DELETE FROM product_variants;
        DELETE FROM products;
        DELETE FROM promo_codes;
        DELETE FROM users;
      `);
    }

    for (const product of PRODUCTS_DATA) {
      const productResult = run(
        `INSERT INTO products
          (slug, name, category, subcategory, badge, price, compare_at_price, short_description, description, fabric, care, fit, image_url, is_featured)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          product.slug,
          product.name,
          product.category,
          product.subcategory || '',
          product.badge || '',
          product.price,
          product.compare_at_price,
          product.short_description,
          product.description,
          product.fabric,
          product.care,
          product.fit,
          product.image_url,
          product.is_featured,
        ]
      );

      for (const variant of product.variants) {
        run(
          `INSERT INTO product_variants (product_id, sku, size, color_name, color_hex, stock)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            productResult.lastInsertRowid,
            variant.sku,
            variant.size,
            variant.color_name,
            variant.color_hex,
            variant.stock,
          ]
        );
      }
    }

    run(
      `INSERT OR IGNORE INTO promo_codes (code, description, discount_type, discount_value, max_discount, min_order_amount, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      ['MODAVE20', '20% off Launch Offer (up to ₹2,000 on orders ₹1,500+)', 'percent', 20, 2000, 1500]
    );
    run(
      `INSERT OR IGNORE INTO promo_codes (code, description, discount_type, discount_value, max_discount, min_order_amount, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      ['STYLE10', '10% off Editorial Collection (on orders ₹999+)', 'percent', 10, 1200, 999]
    );

    const existingDemoUser = queryOne('SELECT id FROM users WHERE email = ?', ['ananya@modave.in']);
    if (!existingDemoUser) {
      const passwordHash = bcrypt.hashSync('Modave@2026', 10);
      const userRes = run(
        `INSERT INTO users (name, email, password_hash, phone, address_line1, address_line2, city, state, pincode)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          'Ananya Sharma',
          'ananya@modave.in',
          passwordHash,
          '9876543210',
          '42 Indiranagar 100ft Road',
          'Apt 4B, Courtyard Residences',
          'Bengaluru',
          'Karnataka',
          '560038',
        ]
      );

      const demoProduct = queryOne('SELECT * FROM products WHERE slug = ?', [
        'northside-embroidered-oversized-varsity-jacket',
      ]);
      const demoVariant = queryOne('SELECT * FROM product_variants WHERE sku = ?', [
        '4JK0050-01-CRM-M',
      ]);

      if (demoProduct && demoVariant) {
        const orderRes = run(
          `INSERT INTO orders (
            order_number, user_id, status, payment_method, payment_status, promo_code,
            subtotal, discount_amount, shipping_fee, total_amount,
            shipping_name, shipping_email, shipping_phone,
            address_line1, address_line2, city, state, pincode, created_at
          ) VALUES (?, ?, 'CONFIRMED', 'UPI', 'PAID', 'MODAVE20', ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', '-3 days'))`,
          [
            'MDV-20261208-1042',
            userRes.lastInsertRowid,
            demoProduct.price,
            800,
            demoProduct.price - 800,
            'Ananya Sharma',
            'ananya@modave.in',
            '9876543210',
            '42 Indiranagar 100ft Road',
            'Apt 4B, Courtyard Residences',
            'Bengaluru',
            'Karnataka',
            '560038',
          ]
        );

        run(
          `INSERT INTO order_items (
            order_id, product_id, variant_id, product_name, product_slug, product_image,
            sku, size, color_name, color_hex, unit_price, quantity, line_total
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
          [
            orderRes.lastInsertRowid,
            demoProduct.id,
            demoVariant.id,
            demoProduct.name,
            demoProduct.slug,
            demoProduct.image_url,
            demoVariant.sku,
            demoVariant.size,
            demoVariant.color_name,
            demoVariant.color_hex,
            demoProduct.price,
            demoProduct.price,
          ]
        );
      }
    }
  });

  return { seeded: true, products: PRODUCTS_DATA.length };
}

if (require.main === module) {
  const shouldReset = process.argv.includes('--reset');
  initDb()
    .then(() => {
      const result = seedDatabase({ reset: shouldReset });
      console.log('[MODAVE SEED]', result);
      process.exit(0);
    })
    .catch((err) => {
      console.error('[MODAVE SEED ERROR]', err);
      process.exit(1);
    });
}

module.exports = {
  PRODUCTS_DATA,
  seedDatabase,
};
