export interface CategoryVisual {
  slug: string;
  image: string;
  backdropClass: string;
  accentHex: string;
}

export const CATEGORY_VISUALS: Record<string, CategoryVisual> = {
  electronics: {
    slug: 'electronics',
    image: '/src/assets/images/cat3d_electronics_1797863103018.jpg',
    backdropClass: 'bg-[#F0F1F4]',
    accentHex: '#111111',
  },
  wardrobe: {
    slug: 'wardrobe',
    image: '/src/assets/images/cat3d_wardrobe_1797863104599.jpg',
    backdropClass: 'bg-[#F0F1F4]',
    accentHex: '#111111',
  },
  home: {
    slug: 'home',
    image: '/src/assets/images/cat3d_home_1797863104258.jpg',
    backdropClass: 'bg-[#F0F1F4]',
    accentHex: '#111111',
  },
  'beauty-health-sport': {
    slug: 'beauty-health-sport',
    image: '/src/assets/images/cat3d_beauty_sport_1797863105698.jpg',
    backdropClass: 'bg-[#F0F1F4]',
    accentHex: '#111111',
  },
  'family-leisure': {
    slug: 'family-leisure',
    image: '/src/assets/images/cat3d_family_leisure_1797863104415.jpg',
    backdropClass: 'bg-[#F0F1F4]',
    accentHex: '#111111',
  },
  classifieds: {
    slug: 'classifieds',
    image: '/src/assets/images/cat3d_classifieds_1797863106157.jpg',
    backdropClass: 'bg-[#F0F1F4]',
    accentHex: '#111111',
  },
};

export function getCategoryVisual(slug?: string | null): CategoryVisual {
  if (slug && CATEGORY_VISUALS[slug]) return CATEGORY_VISUALS[slug];
  return CATEGORY_VISUALS.electronics;
}
