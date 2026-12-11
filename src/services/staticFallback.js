const STORAGE_KEYS = {
  PRODUCTS: 'modave_static_products_v1',
  CART: 'modave_static_cart_v1',
  PROMO: 'modave_static_promo_v1',
  USER: 'modave_static_user_v1',
  USERS: 'modave_static_users_v1',
  ORDERS: 'modave_static_orders_v1',
};

const INITIAL_PRODUCTS = [
  {
    id: 1,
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
      { id: 101, product_id: 1, sku: '4MSS4567-01-CRM-XS', size: 'XS', color_name: 'Cream', color_hex: '#FFE4C8', stock: 5 },
      { id: 102, product_id: 1, sku: '4MSS4567-01-CRM-S', size: 'S', color_name: 'Cream', color_hex: '#FFE4C8', stock: 8 },
      { id: 103, product_id: 1, sku: '4MSS4567-01-CRM-M', size: 'M', color_name: 'Cream', color_hex: '#FFE4C8', stock: 10 },
      { id: 104, product_id: 1, sku: '4MSS4567-01-CRM-L', size: 'L', color_name: 'Cream', color_hex: '#FFE4C8', stock: 7 },
      { id: 105, product_id: 1, sku: '4MSS4567-01-CRM-XL', size: 'XL', color_name: 'Cream', color_hex: '#FFE4C8', stock: 4 },
      { id: 106, product_id: 1, sku: '4MSS4567-01-CRM-XXL', size: 'XXL', color_name: 'Cream', color_hex: '#FFE4C8', stock: 0 },
      { id: 107, product_id: 1, sku: '4MSS4567-01-BLK-S', size: 'S', color_name: 'Charcoal Black', color_hex: '#201F1F', stock: 6 },
      { id: 108, product_id: 1, sku: '4MSS4567-01-BLK-M', size: 'M', color_name: 'Charcoal Black', color_hex: '#201F1F', stock: 9 },
      { id: 109, product_id: 1, sku: '4MSS4567-01-BLK-L', size: 'L', color_name: 'Charcoal Black', color_hex: '#201F1F', stock: 5 },
      { id: 110, product_id: 1, sku: '4MSS4567-01-ESP-M', size: 'M', color_name: 'Espresso Brown', color_hex: '#5C4033', stock: 4 },
      { id: 111, product_id: 1, sku: '4MSS4567-01-ESP-L', size: 'L', color_name: 'Espresso Brown', color_hex: '#5C4033', stock: 3 },
    ],
  },
  {
    id: 2,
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
      { id: 201, product_id: 2, sku: '4MSS1052-01-MRN-S', size: 'S', color_name: 'Maroon', color_hex: '#5B2333', stock: 7 },
      { id: 202, product_id: 2, sku: '4MSS1052-01-MRN-M', size: 'M', color_name: 'Maroon', color_hex: '#5B2333', stock: 12 },
      { id: 203, product_id: 2, sku: '4MSS1052-01-MRN-L', size: 'L', color_name: 'Maroon', color_hex: '#5B2333', stock: 9 },
      { id: 204, product_id: 2, sku: '4MSS1052-01-MRN-XL', size: 'XL', color_name: 'Maroon', color_hex: '#5B2333', stock: 4 },
      { id: 205, product_id: 2, sku: '4MSS1052-01-MRN-XXL', size: 'XXL', color_name: 'Maroon', color_hex: '#5B2333', stock: 2 },
    ],
  },
  {
    id: 3,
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
      { id: 301, product_id: 3, sku: '4OS0006-01-BRG-XS', size: 'XS', color_name: 'Burgundy', color_hex: '#4A2531', stock: 3 },
      { id: 302, product_id: 3, sku: '4OS0006-01-BRG-S', size: 'S', color_name: 'Burgundy', color_hex: '#4A2531', stock: 6 },
      { id: 303, product_id: 3, sku: '4OS0006-01-BRG-M', size: 'M', color_name: 'Burgundy', color_hex: '#4A2531', stock: 8 },
      { id: 304, product_id: 3, sku: '4OS0006-01-BRG-L', size: 'L', color_name: 'Burgundy', color_hex: '#4A2531', stock: 6 },
      { id: 305, product_id: 3, sku: '4OS0006-01-BRG-XL', size: 'XL', color_name: 'Burgundy', color_hex: '#4A2531', stock: 4 },
      { id: 306, product_id: 3, sku: '4OS0006-01-BRG-XXL', size: 'XXL', color_name: 'Burgundy', color_hex: '#4A2531', stock: 2 },
    ],
  },
  {
    id: 4,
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
      { id: 401, product_id: 4, sku: '4XX0034-01-WHT-XS', size: 'XS', color_name: 'Crisp White', color_hex: '#F5F5F3', stock: 4 },
      { id: 402, product_id: 4, sku: '4XX0034-01-WHT-S', size: 'S', color_name: 'Crisp White', color_hex: '#F5F5F3', stock: 7 },
      { id: 403, product_id: 4, sku: '4XX0034-01-WHT-M', size: 'M', color_name: 'Crisp White', color_hex: '#F5F5F3', stock: 10 },
      { id: 404, product_id: 4, sku: '4XX0034-01-WHT-L', size: 'L', color_name: 'Crisp White', color_hex: '#F5F5F3', stock: 6 },
      { id: 405, product_id: 4, sku: '4XX0034-01-WHT-XL', size: 'XL', color_name: 'Crisp White', color_hex: '#F5F5F3', stock: 5 },
      { id: 406, product_id: 4, sku: '4XX0034-01-WHT-XXL', size: 'XXL', color_name: 'Crisp White', color_hex: '#F5F5F3', stock: 3 },
    ],
  },
  {
    id: 5,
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
      { id: 501, product_id: 5, sku: '4MST2440-03-BLK-XS', size: 'XS', color_name: 'Jet Black', color_hex: '#141414', stock: 4 },
      { id: 502, product_id: 5, sku: '4MST2440-03-BLK-S', size: 'S', color_name: 'Jet Black', color_hex: '#141414', stock: 8 },
      { id: 503, product_id: 5, sku: '4MST2440-03-BLK-M', size: 'M', color_name: 'Jet Black', color_hex: '#141414', stock: 11 },
      { id: 504, product_id: 5, sku: '4MST2440-03-BLK-L', size: 'L', color_name: 'Jet Black', color_hex: '#141414', stock: 7 },
      { id: 505, product_id: 5, sku: '4MST2440-03-BLK-XL', size: 'XL', color_name: 'Jet Black', color_hex: '#141414', stock: 5 },
      { id: 506, product_id: 5, sku: '4MST2440-03-BLK-XXL', size: 'XXL', color_name: 'Jet Black', color_hex: '#141414', stock: 0 },
    ],
  },
  {
    id: 6,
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
      { id: 601, product_id: 6, sku: '4JK0050-01-CRM-S', size: 'S', color_name: 'Cream & Navy', color_hex: '#EDE9DE', stock: 5 },
      { id: 602, product_id: 6, sku: '4JK0050-01-CRM-M', size: 'M', color_name: 'Cream & Navy', color_hex: '#EDE9DE', stock: 7 },
      { id: 603, product_id: 6, sku: '4JK0050-01-CRM-L', size: 'L', color_name: 'Cream & Navy', color_hex: '#EDE9DE', stock: 6 },
      { id: 604, product_id: 6, sku: '4JK0050-01-CRM-XL', size: 'XL', color_name: 'Cream & Navy', color_hex: '#EDE9DE', stock: 2 },
    ],
  },
  {
    id: 7,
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
      { id: 701, product_id: 7, sku: '4HD0067-01-GRN-S', size: 'S', color_name: 'Emerald Green', color_hex: '#0E6B47', stock: 6 },
      { id: 702, product_id: 7, sku: '4HD0067-01-GRN-M', size: 'M', color_name: 'Emerald Green', color_hex: '#0E6B47', stock: 9 },
      { id: 703, product_id: 7, sku: '4HD0067-01-GRN-L', size: 'L', color_name: 'Emerald Green', color_hex: '#0E6B47', stock: 7 },
      { id: 704, product_id: 7, sku: '4HD0067-01-GRN-XL', size: 'XL', color_name: 'Emerald Green', color_hex: '#0E6B47', stock: 4 },
    ],
  },
  {
    id: 8,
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
      { id: 801, product_id: 8, sku: '4JE150-01-BLU-28', size: '28', color_name: 'Light Washed Blue', color_hex: '#7B9BBF', stock: 5 },
      { id: 802, product_id: 8, sku: '4JE150-01-BLU-30', size: '30', color_name: 'Light Washed Blue', color_hex: '#7B9BBF', stock: 9 },
      { id: 803, product_id: 8, sku: '4JE150-01-BLU-32', size: '32', color_name: 'Light Washed Blue', color_hex: '#7B9BBF', stock: 11 },
      { id: 804, product_id: 8, sku: '4JE150-01-BLU-34', size: '34', color_name: 'Light Washed Blue', color_hex: '#7B9BBF', stock: 8 },
      { id: 805, product_id: 8, sku: '4JE150-01-BLU-36', size: '36', color_name: 'Light Washed Blue', color_hex: '#7B9BBF', stock: 4 },
      { id: 806, product_id: 8, sku: '4JE150-01-BLU-38', size: '38', color_name: 'Light Washed Blue', color_hex: '#7B9BBF', stock: 3 },
    ],
  },
  {
    id: 9,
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
      { id: 901, product_id: 9, sku: '4MSR5039-05-BLK-30', size: '30', color_name: 'Charcoal Black', color_hex: '#242528', stock: 6 },
      { id: 902, product_id: 9, sku: '4MSR5039-05-BLK-32', size: '32', color_name: 'Charcoal Black', color_hex: '#242528', stock: 10 },
      { id: 903, product_id: 9, sku: '4MSR5039-05-BLK-34', size: '34', color_name: 'Charcoal Black', color_hex: '#242528', stock: 7 },
      { id: 904, product_id: 9, sku: '4MSR5039-05-BLK-36', size: '36', color_name: 'Charcoal Black', color_hex: '#242528', stock: 5 },
      { id: 905, product_id: 9, sku: '4MSR5039-05-BLK-38', size: '38', color_name: 'Charcoal Black', color_hex: '#242528', stock: 2 },
    ],
  },
  {
    id: 10,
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
      { id: 1001, product_id: 10, sku: '4MSD3583-01-ICE-30', size: '30', color_name: 'Ice Blue', color_hex: '#A5C0D6', stock: 6 },
      { id: 1002, product_id: 10, sku: '4MSD3583-01-ICE-32', size: '32', color_name: 'Ice Blue', color_hex: '#A5C0D6', stock: 8 },
      { id: 1003, product_id: 10, sku: '4MSD3583-01-ICE-34', size: '34', color_name: 'Ice Blue', color_hex: '#A5C0D6', stock: 5 },
      { id: 1004, product_id: 10, sku: '4MSD3583-01-ICE-36', size: '36', color_name: 'Ice Blue', color_hex: '#A5C0D6', stock: 0 },
    ],
  },
  {
    id: 11,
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
      { id: 1101, product_id: 11, sku: '4MSR5194-01-BGE-28', size: '28', color_name: 'Beige', color_hex: '#CBB9A1', stock: 4 },
      { id: 1102, product_id: 11, sku: '4MSR5194-01-BGE-30', size: '30', color_name: 'Beige', color_hex: '#CBB9A1', stock: 8 },
      { id: 1103, product_id: 11, sku: '4MSR5194-01-BGE-32', size: '32', color_name: 'Beige', color_hex: '#CBB9A1', stock: 9 },
      { id: 1104, product_id: 11, sku: '4MSR5194-01-BGE-34', size: '34', color_name: 'Beige', color_hex: '#CBB9A1', stock: 6 },
      { id: 1105, product_id: 11, sku: '4MSR5194-01-BGE-36', size: '36', color_name: 'Beige', color_hex: '#CBB9A1', stock: 3 },
    ],
  },
  {
    id: 12,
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
      { id: 1201, product_id: 12, sku: 'SH0203-02-OFF-UK6', size: 'UK 6', color_name: 'Off-White Multi', color_hex: '#F3EFE6', stock: 4 },
      { id: 1202, product_id: 12, sku: 'SH0203-02-OFF-UK7', size: 'UK 7', color_name: 'Off-White Multi', color_hex: '#F3EFE6', stock: 6 },
      { id: 1203, product_id: 12, sku: 'SH0203-02-OFF-UK8', size: 'UK 8', color_name: 'Off-White Multi', color_hex: '#F3EFE6', stock: 8 },
      { id: 1204, product_id: 12, sku: 'SH0203-02-OFF-UK9', size: 'UK 9', color_name: 'Off-White Multi', color_hex: '#F3EFE6', stock: 7 },
      { id: 1205, product_id: 12, sku: 'SH0203-02-OFF-UK10', size: 'UK 10', color_name: 'Off-White Multi', color_hex: '#F3EFE6', stock: 5 },
      { id: 1206, product_id: 12, sku: 'SH0203-02-OFF-UK11', size: 'UK 11', color_name: 'Off-White Multi', color_hex: '#F3EFE6', stock: 2 },
    ],
  },
  {
    id: 13,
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
      { id: 1301, product_id: 13, sku: '4MSFR0926-BLK-100ML', size: '100ml', color_name: 'Noir Flacon', color_hex: '#181818', stock: 14 },
    ],
  },
  {
    id: 14,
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
      { id: 1401, product_id: 14, sku: 'SN0154-01-BLK-FS', size: 'Free Size', color_name: 'Matte Black', color_hex: '#111111', stock: 10 },
      { id: 1402, product_id: 14, sku: 'SN0154-01-TRT-FS', size: 'Free Size', color_name: 'Tortoise', color_hex: '#5C3D28', stock: 0 },
    ],
  },
  {
    id: 15,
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
      { id: 1501, product_id: 15, sku: '4MHT1002-01-BRN-FS', size: 'Free Size', color_name: 'Warm Brown', color_hex: '#4B3527', stock: 8 },
    ],
  },
  {
    id: 16,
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
      { id: 1601, product_id: 16, sku: '4MAC0065-01-SLV-FS', size: 'Free Size', color_name: 'Brushed Silver', color_hex: '#C0C2C5', stock: 12 },
    ],
  },
];

const DEMO_USER = {
  id: 1,
  name: 'Ananya Sharma',
  email: 'ananya@modave.in',
  phone: '9876543210',
  address_line1: '42 Indiranagar 100ft Road',
  address_line2: 'Apt 4B, Courtyard Residences',
  city: 'Bengaluru',
  state: 'Karnataka',
  pincode: '560038',
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

function getProductsStore() {
  const saved = readJson(STORAGE_KEYS.PRODUCTS, null);
  if (Array.isArray(saved) && saved.length > 0) return saved;
  writeJson(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  return INITIAL_PRODUCTS;
}

function enrichProduct(product) {
  const variants = product.variants || [];
  const total_stock = variants.reduce((s, v) => s + v.stock, 0);
  const availability = total_stock <= 0 ? 'out_of_stock' : total_stock <= 6 ? 'low_stock' : 'in_stock';
  const colorMap = new Map();
  const sizes = new Set();
  for (const v of variants) {
    sizes.add(v.size);
    const existing = colorMap.get(v.color_name);
    if (!existing) {
      colorMap.set(v.color_name, { color_name: v.color_name, color_hex: v.color_hex, has_stock: v.stock > 0 });
    } else if (v.stock > 0) {
      existing.has_stock = true;
    }
  }
  return {
    ...product,
    total_stock,
    availability,
    colors: Array.from(colorMap.values()),
    sizes: Array.from(sizes),
    variant_count: variants.length,
  };
}

function computeCartSnapshot() {
  const products = getProductsStore();
  const rawItems = readJson(STORAGE_KEYS.CART, []);
  const promoCode = readJson(STORAGE_KEYS.PROMO, null);

  const items = [];
  for (const row of rawItems) {
    const p = products.find((prod) => prod.id === row.productId);
    const v = p?.variants.find((vr) => vr.id === row.variantId);
    if (!p || !v) continue;
    items.push({
      cart_item_id: row.id,
      quantity: row.quantity,
      product_id: p.id,
      product_slug: p.slug,
      product_name: p.name,
      category: p.category,
      unit_price: p.price,
      compare_at_price: p.compare_at_price,
      image_url: p.image_url,
      variant_id: v.id,
      sku: v.sku,
      size: v.size,
      color_name: v.color_name,
      color_hex: v.color_hex,
      available_stock: v.stock,
      line_total: p.price * row.quantity,
      stock_issue: v.stock <= 0 ? 'Out of stock' : row.quantity > v.stock ? `Only ${v.stock} available` : null,
    });
  }

  const subtotal = items.reduce((s, i) => s + i.line_total, 0);
  let discount_amount = 0;
  let applied_promo = null;
  if (promoCode === 'MODAVE20' && subtotal >= 1500) {
    discount_amount = Math.min(2000, Math.round(subtotal * 0.2));
    applied_promo = { code: 'MODAVE20', description: '20% off Launch Offer' };
  } else if (promoCode === 'STYLE10' && subtotal >= 999) {
    discount_amount = Math.min(1200, Math.round(subtotal * 0.1));
    applied_promo = { code: 'STYLE10', description: '10% off Editorial Collection' };
  }

  const net = Math.max(0, subtotal - discount_amount);
  const shipping_fee = subtotal === 0 ? 0 : net >= 1999 ? 0 : 99;
  return {
    items,
    item_count: items.reduce((s, i) => s + i.quantity, 0),
    has_stock_issue: items.some((i) => Boolean(i.stock_issue)),
    subtotal,
    discount_amount,
    shipping_fee,
    total_amount: net + shipping_fee,
    free_shipping_threshold: 1999,
    amount_to_free_shipping: subtotal === 0 ? 1999 : Math.max(0, 1999 - net),
    applied_promo,
    promo_message: null,
  };
}

export function handleStaticFallback(path, options = {}, ApiErrorClass) {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body || {};
  const [cleanPath, queryString] = path.split('?');
  const qs = new URLSearchParams(queryString || '');

  // PRODUCTS
  if (cleanPath === '/products/categories' && method === 'GET') {
    const products = getProductsStore();
    const map = new Map();
    for (const p of products) {
      const stock = p.variants.reduce((s, v) => s + v.stock, 0);
      if (!map.has(p.category)) {
        map.set(p.category, {
          name: p.category,
          product_count: 1,
          total_stock: stock,
          preview_image: p.image_url,
          highlight_badge: p.badge || '',
        });
      } else {
        const entry = map.get(p.category);
        entry.product_count += 1;
        entry.total_stock += stock;
      }
    }
    return { success: true, categories: Array.from(map.values()) };
  }

  if (cleanPath === '/products' && method === 'GET') {
    let list = getProductsStore().map(enrichProduct);
    const cat = qs.get('category');
    const search = qs.get('search')?.trim().toLowerCase();
    const size = qs.get('size');
    const inStock = qs.get('inStock') === 'true';
    const featured = qs.get('featured') === 'true';
    const sort = qs.get('sort') || 'featured';

    if (cat && cat !== 'All') list = list.filter((p) => p.category.toLowerCase() === cat.toLowerCase());
    if (featured) list = list.filter((p) => p.is_featured === 1);
    if (search) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.short_description.toLowerCase().includes(search) ||
          p.category.toLowerCase().includes(search)
      );
    }
    if (inStock) list = list.filter((p) => p.total_stock > 0);
    if (size && size !== 'All') {
      list = list.filter((p) => p.variants.some((v) => v.size === size && v.stock > 0));
    }
    if (sort === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'newest') list.sort((a, b) => b.id - a.id);

    const sizes = Array.from(new Set(getProductsStore().flatMap((p) => p.variants.map((v) => v.size))));
    return { success: true, count: list.length, products: list, filters: { sizes } };
  }

  if (cleanPath.startsWith('/products/') && method === 'GET') {
    const idOrSlug = decodeURIComponent(cleanPath.replace('/products/', ''));
    const products = getProductsStore();
    const product = products.find((p) => String(p.id) === idOrSlug || p.slug === idOrSlug);
    if (!product) throw new ApiErrorClass('Product not found.', 404);
    const related = products
      .filter((p) => p.category === product.category && p.id !== product.id)
      .slice(0, 4)
      .map(enrichProduct);
    return { success: true, product: enrichProduct(product), related };
  }

  if (cleanPath === '/products' && method === 'POST') {
    const products = getProductsStore();
    const nextId = products.reduce((m, p) => Math.max(m, p.id), 0) + 1;
    const slug = `${body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${nextId}`;
    const created = {
      id: nextId,
      slug,
      name: body.name,
      category: body.category,
      subcategory: body.subcategory || '',
      badge: body.badge || 'NEW IN',
      price: Number(body.price),
      compare_at_price: body.compare_at_price ? Number(body.compare_at_price) : null,
      short_description: body.short_description,
      description: body.description || body.short_description,
      fabric: body.fabric || '100% Cotton',
      care: 'Cold wash inside out.',
      fit: body.fit || 'Relaxed Fit',
      image_url: body.image_url,
      is_featured: body.is_featured ? 1 : 0,
      variants: (body.variants || []).map((v, i) => ({
        id: nextId * 100 + i + 1,
        product_id: nextId,
        sku: `MDV-${nextId}-${v.size}-${i + 1}`,
        size: v.size,
        color_name: v.color_name,
        color_hex: v.color_hex || '#111111',
        stock: Number(v.stock),
      })),
    };
    writeJson(STORAGE_KEYS.PRODUCTS, [created, ...products]);
    return { success: true, message: `Added "${created.name}".`, product: enrichProduct(created) };
  }

  if (cleanPath.startsWith('/products/variants/') && cleanPath.endsWith('/stock') && method === 'PATCH') {
    const variantId = Number(cleanPath.split('/')[3]);
    const products = getProductsStore();
    let updatedVariant = null;
    for (const p of products) {
      for (const v of p.variants) {
        if (v.id === variantId) {
          v.stock = Number(body.stock);
          updatedVariant = v;
        }
      }
    }
    writeJson(STORAGE_KEYS.PRODUCTS, products);
    return { success: true, variant: updatedVariant };
  }

  if (cleanPath.startsWith('/products/') && method === 'PATCH') {
    const id = Number(cleanPath.split('/')[2]);
    const products = getProductsStore().map((p) =>
      p.id === id ? { ...p, ...body, is_featured: body.is_featured ? 1 : 0 } : p
    );
    writeJson(STORAGE_KEYS.PRODUCTS, products);
    return { success: true };
  }

  if (cleanPath.startsWith('/products/') && method === 'DELETE') {
    const id = Number(cleanPath.split('/')[2]);
    writeJson(
      STORAGE_KEYS.PRODUCTS,
      getProductsStore().filter((p) => p.id !== id)
    );
    return { success: true, message: 'Product removed.' };
  }

  // CART
  if (cleanPath === '/cart' && method === 'GET') {
    return { success: true, cart: computeCartSnapshot() };
  }
  if (cleanPath === '/cart/items' && method === 'POST') {
    const products = getProductsStore();
    const p = products.find((prod) => prod.id === Number(body.productId));
    const v = p?.variants.find((vr) => vr.id === Number(body.variantId));
    if (!p || !v || v.stock <= 0) throw new ApiErrorClass('Selected variant is out of stock.', 409);
    const raw = readJson(STORAGE_KEYS.CART, []);
    const existing = raw.find((r) => r.variantId === v.id);
    const nextQty = (existing ? existing.quantity : 0) + (Number(body.quantity) || 1);
    if (nextQty > v.stock) throw new ApiErrorClass(`Only ${v.stock} unit(s) available.`, 409);
    if (existing) existing.quantity = nextQty;
    else raw.push({ id: Date.now(), productId: p.id, variantId: v.id, quantity: nextQty });
    writeJson(STORAGE_KEYS.CART, raw);
    return { success: true, message: `Added ${p.name} to bag.`, cart: computeCartSnapshot() };
  }
  if (cleanPath.startsWith('/cart/items/') && method === 'PATCH') {
    const id = Number(cleanPath.split('/')[3]);
    let raw = readJson(STORAGE_KEYS.CART, []);
    if (Number(body.quantity) <= 0) raw = raw.filter((r) => r.id !== id);
    else raw = raw.map((r) => (r.id === id ? { ...r, quantity: Number(body.quantity) } : r));
    writeJson(STORAGE_KEYS.CART, raw);
    return { success: true, cart: computeCartSnapshot() };
  }
  if (cleanPath.startsWith('/cart/items/') && method === 'DELETE') {
    const id = Number(cleanPath.split('/')[3]);
    writeJson(
      STORAGE_KEYS.CART,
      readJson(STORAGE_KEYS.CART, []).filter((r) => r.id !== id)
    );
    return { success: true, cart: computeCartSnapshot() };
  }
  if (cleanPath === '/cart' && method === 'DELETE') {
    writeJson(STORAGE_KEYS.CART, []);
    writeJson(STORAGE_KEYS.PROMO, null);
    return { success: true, cart: computeCartSnapshot() };
  }
  if (cleanPath === '/cart/promo' && method === 'POST') {
    const code = String(body.code || '').trim().toUpperCase();
    if (!['MODAVE20', 'STYLE10'].includes(code)) {
      throw new ApiErrorClass(`Promo code "${code}" is invalid. Try MODAVE20.`, 400);
    }
    writeJson(STORAGE_KEYS.PROMO, code);
    return { success: true, message: `Promo ${code} applied.`, cart: computeCartSnapshot() };
  }
  if (cleanPath === '/cart/promo' && method === 'DELETE') {
    writeJson(STORAGE_KEYS.PROMO, null);
    return { success: true, cart: computeCartSnapshot() };
  }

  // AUTH
  if (cleanPath === '/auth/me' && method === 'GET') {
    const user = readJson(STORAGE_KEYS.USER, null);
    if (!user) throw new ApiErrorClass('Not signed in.', 401);
    return { success: true, user };
  }
  if (cleanPath === '/auth/login' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const users = readJson(STORAGE_KEYS.USERS, [DEMO_USER]);
    if (email === 'ananya@modave.in' && body.password === 'Modave@2026') {
      writeJson(STORAGE_KEYS.USER, DEMO_USER);
      return { success: true, message: 'Welcome back, Ananya.', user: DEMO_USER };
    }
    const found = users.find((u) => u.email === email && u.password === body.password);
    if (!found) throw new ApiErrorClass('Invalid email or password.', 401);
    writeJson(STORAGE_KEYS.USER, found);
    return { success: true, message: `Welcome back, ${found.name}.`, user: found };
  }
  if (cleanPath === '/auth/register' && method === 'POST') {
    const users = readJson(STORAGE_KEYS.USERS, [DEMO_USER]);
    const next = { id: Date.now(), ...body, email: String(body.email).toLowerCase() };
    writeJson(STORAGE_KEYS.USERS, [...users, next]);
    writeJson(STORAGE_KEYS.USER, next);
    return { success: true, message: 'Account created.', user: next };
  }
  if (cleanPath === '/auth/logout' && method === 'POST') {
    writeJson(STORAGE_KEYS.USER, null);
    return { success: true };
  }
  if (cleanPath === '/auth/profile' && method === 'PUT') {
    const current = readJson(STORAGE_KEYS.USER, DEMO_USER);
    const updated = { ...current, ...body };
    writeJson(STORAGE_KEYS.USER, updated);
    return { success: true, user: updated };
  }

  // ORDERS
  if (cleanPath === '/orders' && method === 'POST') {
    const cart = computeCartSnapshot();
    const user = readJson(STORAGE_KEYS.USER, DEMO_USER);
    const orderNumber = `MDV-20261211-${Math.random().toString(16).slice(2, 6).toUpperCase()}`;
    const order = {
      id: Date.now(),
      order_number: orderNumber,
      user_id: user.id,
      status: 'CONFIRMED',
      payment_method: body.payment_method || 'COD',
      payment_status: body.payment_method === 'COD' ? 'PENDING_COD' : 'PAID',
      promo_code: cart.applied_promo?.code || null,
      subtotal: cart.subtotal,
      discount_amount: cart.discount_amount,
      shipping_fee: cart.shipping_fee,
      total_amount: cart.total_amount,
      ...body,
      created_at: new Date().toISOString().replace('T', ' ').slice(0, 19),
      items: cart.items,
    };
    const orders = readJson(STORAGE_KEYS.ORDERS, []);
    writeJson(STORAGE_KEYS.ORDERS, [order, ...orders]);
    writeJson(STORAGE_KEYS.CART, []);
    writeJson(STORAGE_KEYS.PROMO, null);
    return { success: true, message: `Order ${orderNumber} confirmed!`, order };
  }
  if (cleanPath === '/orders' && method === 'GET') {
    return { success: true, orders: readJson(STORAGE_KEYS.ORDERS, []) };
  }
  if (cleanPath.startsWith('/orders/') && method === 'GET') {
    const num = cleanPath.replace('/orders/', '');
    const found = readJson(STORAGE_KEYS.ORDERS, []).find((o) => o.order_number === num);
    if (!found) throw new ApiErrorClass('Order not found.', 404);
    return { success: true, order: found };
  }

  throw new ApiErrorClass('Endpoint unavailable.', 404);
}
