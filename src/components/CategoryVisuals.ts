import electronicsImg from '../assets/images/cat3d_electronics_1797863103018.jpg';
import wardrobeImg from '../assets/images/cat3d_wardrobe_1797863104599.jpg';
import homeImg from '../assets/images/cat3d_home_1797863104258.jpg';
import beautySportImg from '../assets/images/cat3d_beauty_sport_1797863105698.jpg';
import familyLeisureImg from '../assets/images/cat3d_family_leisure_1797863104415.jpg';
import classifiedsImg from '../assets/images/cat3d_classifieds_1797863106157.jpg';

export interface CategoryVisual {
  slug: string;
  image: string;
  backdropClass: string;
  accentHex: string;
}

export const CATEGORY_VISUALS: Record<string, CategoryVisual> = {
  electronics: {
    slug: 'electronics',
    image: electronicsImg,
    backdropClass: 'bg-[#F0F1F4]',
    accentHex: '#111111',
  },
  wardrobe: {
    slug: 'wardrobe',
    image: wardrobeImg,
    backdropClass: 'bg-[#F0F1F4]',
    accentHex: '#111111',
  },
  home: {
    slug: 'home',
    image: homeImg,
    backdropClass: 'bg-[#F0F1F4]',
    accentHex: '#111111',
  },
  'beauty-health-sport': {
    slug: 'beauty-health-sport',
    image: beautySportImg,
    backdropClass: 'bg-[#F0F1F4]',
    accentHex: '#111111',
  },
  'family-leisure': {
    slug: 'family-leisure',
    image: familyLeisureImg,
    backdropClass: 'bg-[#F0F1F4]',
    accentHex: '#111111',
  },
  classifieds: {
    slug: 'classifieds',
    image: classifiedsImg,
    backdropClass: 'bg-[#F0F1F4]',
    accentHex: '#111111',
  },
};

export function getCategoryVisual(slug?: string | null): CategoryVisual {
  if (slug && CATEGORY_VISUALS[slug]) return CATEGORY_VISUALS[slug];
  return CATEGORY_VISUALS.electronics;
}
