export const SITE_ORIGIN = 'https://bazarx.dorosfamd.com';

/**
 * Official English Google Product Taxonomy strings accepted by
 * Google Search Console Merchant Listings for the Schema.org `category` field.
 * Unmapped slugs (e.g. services, apartments) are intentionally omitted.
 */
export const GOOGLE_PRODUCT_TAXONOMY: Record<string, string> = {
  // Electronics (Level 1-3)
  electronics: 'Electronics',
  smartphones: 'Electronics > Communications > Telephony > Mobile Phones',
  'smartphones-apple': 'Electronics > Communications > Telephony > Mobile Phones',
  'smartphones-android': 'Electronics > Communications > Telephony > Mobile Phones',
  'button-phones': 'Electronics > Communications > Telephony > Mobile Phones',
  tablets: 'Electronics > Computers > Tablet Computers',
  smartwatches: 'Electronics > Electronics Accessories > Wearable Technology > Smart Watches',
  laptops: 'Electronics > Computers > Laptops',
  notebooks: 'Electronics > Computers > Laptops',
  'gaming-pcs': 'Electronics > Computers > Desktop Computers',
  monitors: 'Electronics > Video > Computer Monitors',
  'pc-components': 'Electronics > Computers > Computer Components',
  'mice-keyboards': 'Electronics > Electronics Accessories > Computer Components > Input Devices',
  'tech-accessories': 'Electronics > Electronics Accessories',
  'phone-cases-glass': 'Electronics > Communications > Telephony > Mobile Phone Accessories > Mobile Phone Cases',
  'chargers-powerbanks': 'Electronics > Electronics Accessories > Power > Power Adapters & Chargers',
  'headphones-earbuds': 'Electronics > Audio > Audio Components > Headphones & Headsets',
  'phone-holders': 'Electronics > Communications > Telephony > Mobile Phone Accessories > Mobile Phone Stands',
  'smartphone-microphones': 'Electronics > Audio > Audio Components > Microphones',
  'cables-adapters': 'Electronics > Electronics Accessories > Cables',
  'tripods-selfie-sticks': 'Cameras & Optics > Camera & Optic Accessories > Tripods & Monopods',
  'routers-wifi': 'Electronics > Networking > Routers',
  'memory-cards-flash': 'Electronics > Computers > Data Storage > Memory Cards',
  'portable-speakers': 'Electronics > Audio > Audio Components > Speakers',
  'car-accessories-tech': 'Vehicles & Parts > Vehicle Parts & Accessories > Vehicle Electronics',
  appliances: 'Home & Garden > Household Appliances',
  'kitchen-appliances': 'Home & Garden > Kitchen & Dining > Kitchen Appliances',
  'washing-machines': 'Home & Garden > Household Appliances > Laundry Appliances > Washing Machines',
  'vacuums-cleaning': 'Home & Garden > Household Appliances > Vacuums',
  'climate-control': 'Home & Garden > Household Appliances > Climate Control Appliances',

  // Wardrobe
  wardrobe: 'Apparel & Accessories',
  clothing: 'Apparel & Accessories > Clothing',
  'mens-clothing': 'Apparel & Accessories > Clothing',
  'womens-clothing': 'Apparel & Accessories > Clothing',
  'kids-clothing': 'Apparel & Accessories > Clothing',
  outerwear: 'Apparel & Accessories > Clothing > Outerwear',
  sportswear: 'Apparel & Accessories > Clothing > Activewear',
  footwear: 'Apparel & Accessories > Shoes',
  sneakers: 'Apparel & Accessories > Shoes',
  boots: 'Apparel & Accessories > Shoes',
  'classic-shoes': 'Apparel & Accessories > Shoes',
  'sandals-slippers': 'Apparel & Accessories > Shoes',
  'accessories-jewelry': 'Apparel & Accessories > Clothing Accessories',
  watches: 'Apparel & Accessories > Jewelry > Watches',
  eyewear: 'Apparel & Accessories > Clothing Accessories > Sunglasses',
  'bags-backpacks': 'Luggage & Bags > Backpacks',
  'jewelry-bijouterie': 'Apparel & Accessories > Jewelry',

  // Home & Garden
  home: 'Home & Garden',
  'home-goods': 'Home & Garden > Household Supplies',
  tableware: 'Home & Garden > Kitchen & Dining > Tableware',
  'home-textile': 'Home & Garden > Linens & Bedding',
  decor: 'Home & Garden > Decor',
  lighting: 'Home & Garden > Lighting',
  furniture: 'Furniture',
  'sofas-armchairs': 'Furniture > Sofas',
  'beds-mattresses': 'Furniture > Beds & Accessories',
  'tables-chairs': 'Furniture > Tables',
  'cabinets-storage': 'Furniture > Cabinets & Storage',
  'household-chemicals': 'Home & Garden > Household Supplies > Household Cleaning Supplies',
  'cleaning-supplies': 'Home & Garden > Household Supplies > Household Cleaning Supplies',
  'laundry-detergents': 'Home & Garden > Household Supplies > Laundry Supplies > Laundry Detergent',
  garden: 'Home & Garden > Lawn & Garden',
  'garden-tools': 'Home & Garden > Lawn & Garden > Gardening',
  'seeds-plants': 'Home & Garden > Plants',

  // Beauty, Health & Sport
  'beauty-health-sport': 'Health & Beauty',
  beauty: 'Health & Beauty > Personal Care > Cosmetics',
  skincare: 'Health & Beauty > Personal Care > Cosmetics > Skin Care',
  makeup: 'Health & Beauty > Personal Care > Cosmetics > Makeup',
  perfumes: 'Health & Beauty > Personal Care > Cosmetics > Perfume & Cologne',
  haircare: 'Health & Beauty > Personal Care > Hair Care',
  health: 'Health & Beauty > Health Care',
  'vitamins-supplements': 'Health & Beauty > Health Care > Fitness & Nutrition > Vitamins & Supplements',
  'health-devices': 'Health & Beauty > Health Care > Biometric Monitors',
  sports: 'Sporting Goods',
  'fitness-equipment': 'Sporting Goods > Exercise & Fitness',
  'bicycles-scooters': 'Sporting Goods > Outdoor Recreation > Cycling > Bicycles',

  // Family, Leisure & Food
  toys: 'Toys & Games > Toys',
  'kids-toys': 'Toys & Games > Toys',
  'board-games': 'Toys & Games > Games > Board Games',
  books: 'Media > Books',
  'fiction-books': 'Media > Books',
  'business-books': 'Media > Books',
  stationery: 'Office Supplies',
  'school-supplies': 'Office Supplies > General Office Supplies',
  'office-supplies': 'Office Supplies > General Office Supplies',
  pets: 'Animals & Pet Supplies',
  'pet-food': 'Animals & Pet Supplies > Pet Supplies > Pet Food',
  'pet-accessories': 'Animals & Pet Supplies > Pet Supplies',
  food: 'Food, Beverages & Tobacco > Food Items',
  'sweets-snacks': 'Food, Beverages & Tobacco > Food Items > Snack Foods',
  'tea-coffee': 'Food, Beverages & Tobacco > Beverages > Tea & Infusions',

  // Transport
  transport: 'Vehicles & Parts > Vehicles',
  cars: 'Vehicles & Parts > Vehicles > Motor Vehicles > Cars, Trucks & Vans',
  'auto-parts': 'Vehicles & Parts > Vehicle Parts & Accessories',
};

export function resolveGoogleProductCategory(
  ...slugs: Array<string | null | undefined>
): string | undefined {
  for (const raw of slugs) {
    const slug = (raw || '').trim().toLowerCase();
    if (slug && GOOGLE_PRODUCT_TAXONOMY[slug]) {
      return GOOGLE_PRODUCT_TAXONOMY[slug];
    }
  }
  return undefined;
}

export function mapItemConditionSchema(condition?: string | null): string {
  if (condition === 'OPEN_BOX') return 'https://schema.org/UsedCondition';
  if (condition === 'REFURBISHED') return 'https://schema.org/RefurbishedCondition';
  return 'https://schema.org/NewCondition';
}

export function getPriceValidUntilIso(): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 365);
  return date.toISOString().slice(0, 10);
}

export function resolveMerchantCountry(
  country?: string | null,
  currency?: string | null,
): 'UZ' | 'TJ' {
  if (country === 'UZ') return 'UZ';
  if (country === 'TJ') return 'TJ';
  return currency === 'UZS' ? 'UZ' : 'TJ';
}

export function buildMerchantOfferExtras(params: {
  country?: string | null;
  currency?: string | null;
  condition?: string | null;
}) {
  const applicableCountry = resolveMerchantCountry(params.country, params.currency);
  const currency = params.currency || (applicableCountry === 'UZ' ? 'UZS' : 'TJS');
  return {
    priceValidUntil: getPriceValidUntilIso(),
    itemCondition: mapItemConditionSchema(params.condition),
    hasMerchantReturnPolicy: {
      '@type': 'MerchantReturnPolicy',
      applicableCountry,
      returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
      merchantReturnLink: `${SITE_ORIGIN}/legal`,
    },
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      shippingRate: {
        '@type': 'MonetaryAmount',
        value: 0,
        currency,
      },
      shippingDestination: {
        '@type': 'DefinedRegion',
        addressCountry: applicableCountry,
      },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: {
          '@type': 'QuantitativeValue',
          minValue: 0,
          maxValue: 2,
          unitCode: 'DAY',
        },
        transitTime: {
          '@type': 'QuantitativeValue',
          minValue: 1,
          maxValue: 5,
          unitCode: 'DAY',
        },
      },
    },
  };
}
