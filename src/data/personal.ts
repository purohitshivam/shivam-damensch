import type { InterestId } from './portfolio';

export interface TravelEntry {
  title: string;
  location?: string;
  date?: string;
  reflection: string;
  photoPaths?: string[];
  highlight?: string;
  tags?: string[];
}

export interface UnitedMemory {
  title: string;
  date?: string;
  personalReflection: string;
  photoPath?: string;
}

export interface FoodEntry {
  dish: string;
  place: string;
  city?: string;
  category?: 'street food' | 'cafes' | 'regional' | 'home food' | string;
  date?: string;
  reflection: string;
  recommendation?: string;
  rating?: string;
  photoPath?: string;
}

export interface PhotoEntry {
  imagePath: string;
  title: string;
  alt: string;
  category?: string;
  optionalLocation?: string;
  optionalYear?: string;
  caption?: string;
  wide?: boolean;
  objectPosition?: string;
}

export interface MusicPlaylist {
  title: string;
  platform: 'Spotify' | 'YouTube' | 'Apple Music' | string;
  approvedUrl: string;
  description?: string;
}

export interface ApprovedAudioTrack {
  title: string;
  audioPath: string;
  artPath?: string;
  description?: string;
  rightsConfirmed: true;
}

export interface YouTubeTrack {
  videoId: string;
  title: string;
  artist: string;
  url: string;
  wide?: boolean;
}

export interface FilmEntry {
  title: string;
  year?: string;
  director?: string;
  reflection: string;
  rating?: string;
  approvedArtPath?: string;
  officialLink?: string;
}

export interface FilmList {
  title: string;
  note?: string;
  films: string[];
}

export interface PersonalInterestMeta {
  id: InterestId;
  label: string;
  objectTitle: string;
  headline: string;
  microcopy: string;
  intro: string;
  thumbnail: string;
  thumbnailAlt: string;
  accent?: string;
}

export const AFTER_HOURS_HERO = {
  eyebrow: 'AFTER HOURS',
  headline: 'Life beyond the numbers.',
  supporting: 'The places I go, the stories I love, the music I listen to and the moments I collect.',
  secondary: 'The other side of Shivam Purohit.',
  primaryCta: 'Explore my world',
  secondaryCta: 'Back to work',
  interactionHint: 'Explore the objects around the terrace.',
  footerDisclosure:
    'After Hours is the personal companion to Shivam Purohit’s independent portfolio. Not affiliated with DaMENSCH or Manchester United. Scene props are original illustrative artwork.',
};

export const PERSONAL_PROFILE = {
  name: 'Shivam Purohit',
  personalHeadline: AFTER_HOURS_HERO.headline,
  personalIntro: AFTER_HOURS_HERO.supporting,
};

/**
 * Shared metadata for all six After Hours objects, used by the scene,
 * mobile navigation, My World index, Night About, and detail panels.
 */
export const PERSONAL_INTERESTS: PersonalInterestMeta[] = [
  {
    id: 'travel',
    label: 'Travel',
    objectTitle: 'The Suitcase',
    headline: 'The places I go.',
    microcopy: '3 major trekking expeditions',
    intro: 'Travel and trekking are part of how I explore the world.',
    thumbnail: '/assets/night/prop-suitcase.webp',
    thumbnailAlt: 'Vintage leather suitcase with illustrative postcards',
  },
  {
    id: 'united',
    label: 'Manchester United',
    objectTitle: 'The Red Corner',
    headline: '17 years. One club.',
    microcopy: '17 years supporting',
    intro: 'A Manchester United fan for 17 years.',
    thumbnail: '/assets/night/prop-united.webp',
    thumbnailAlt: 'Cane lounge chair with draped red-and-white striped scarf and football',
  },
  {
    id: 'food',
    label: 'Food',
    objectTitle: 'The Table',
    headline: 'Good food, good stories.',
    microcopy: 'Meals & memories',
    intro: 'Food is one of my personal interests.',
    thumbnail: '/assets/night/prop-food.webp',
    thumbnailAlt: 'Low teak table with warm lanterns and a plate of snacks',
  },
  {
    id: 'photography',
    label: 'Photography',
    objectTitle: 'Through My Lens',
    headline: 'Through my lens.',
    microcopy: 'Everyday moments',
    intro: 'I like capturing everyday moments.',
    thumbnail: '/assets/night/prop-camera.webp',
    thumbnailAlt: 'Camera and illustrative prints on a round side table',
  },
  {
    id: 'music',
    label: 'Music',
    objectTitle: 'On Repeat',
    headline: 'On repeat.',
    microcopy: 'Rap, hip-hop & AI experiments',
    intro: 'Rap and hip-hop are part of my listening habits, and I have experimented with making music through AI.',
    thumbnail: '/assets/night/prop-music.webp',
    thumbnailAlt: 'Fluted wooden turntable console with headphones and vinyl sleeves',
  },
  {
    id: 'movies',
    label: 'Movies',
    objectTitle: 'The Screening Room',
    headline: 'Stories that stay with me.',
    microcopy: 'Cinema & storytelling',
    intro: 'I enjoy movies and storytelling.',
    thumbnail: '/assets/night/prop-projector.webp',
    thumbnailAlt: 'Projector on a compact stand paired with the outdoor screen',
  },
];

/**
 * Editable personal content store derived from personal-content-template.json.
 * Empty arrays are intentional — populate ONLY with Shivam-approved factual entries
 * and approved media paths under public/media/personal/.
 */
export const PERSONAL_CONTENT = {
  travel: {
    knownFact: 'Completed three major trekking expeditions.',
    entries: [] as TravelEntry[],
  },
  manchesterUnited: {
    fanYears: 17,
    memories: [] as UnitedMemory[],
    favoritePlayers: [] as string[],
    favoriteMatches: [] as { match: string; note?: string }[],
    approvedPhotos: [
      {
        imagePath: '/media/personal/united/screening-2.webp',
        alt: 'Supporters gathered in a red-lit venue watching a Manchester United match on a projector screen',
        caption: 'Matchday screening',
        wide: true,
      },
      {
        imagePath: '/media/personal/united/matchday-jersey.webp',
        alt: 'Shivam Purohit wearing a red Manchester United home jersey',
        caption: 'Matchday kit',
        objectPosition: 'center 22%',
      },
      {
        imagePath: '/media/personal/united/screening-1.webp',
        alt: 'Fans in red shirts watching match screening punditry together in a red-lit room',
        caption: 'Full-time debrief',
      },
      {
        imagePath: '/media/personal/united/desk-sticker.webp',
        alt: 'Laptop with a monochrome Manchester United sticker on the palm rest beside a can of Red Bull',
        caption: 'Late desk nights',
        objectPosition: 'center 70%',
      },
    ] as { imagePath: string; caption?: string; alt: string; wide?: boolean; objectPosition?: string }[],
  },
  food: {
    philosophy:
      'Range without pretension — equally happy eating noodles off a parked scooter seat at night, holding a foil plate of aloo tikki on the street, or sitting down to a candlelit small plate. Half the photos are taken after the first bite, because food is about flavour, curiosity, and the people across the table — never staging.',
    approvedPhotos: [
      {
        imagePath: '/media/personal/food/scooter-feast.webp',
        alt: 'Hakka noodles, dry manchurian, and gravy manchurian served in bowls across a parked scooter seat',
        caption: 'Scooter-seat feast',
        spanTwo: true,
      },
      {
        imagePath: '/media/personal/food/street-tikki.webp',
        alt: 'Crispy aloo tikki topped with green chutney in a foil bowl held outdoors',
        caption: 'Street-side tikki',
      },
      {
        imagePath: '/media/personal/food/plated-evening.webp',
        alt: 'Candlelit small plates garnished with sesame crisp and fresh greens on a dark wooden table',
        caption: 'Candlelit small plates',
      },
      {
        imagePath: '/media/personal/food/cafe-spread.webp',
        alt: 'Shared cafe table with burgers, loaded skillet nachos with dips, and two chilled drinks',
        caption: 'Shared table spread',
      },
      {
        imagePath: '/media/personal/food/morning-idli.webp',
        alt: 'Steamed idli and crispy medu vada with coconut chutney on a foil plate',
        caption: 'Morning idli & vada',
      },
      {
        imagePath: '/media/personal/food/half-eaten-burger.webp',
        alt: 'Half-eaten sesame-bun burger with potato chips on a white plate',
        caption: 'First bite before the photo',
      },
      {
        imagePath: '/media/personal/food/kebab-plate.webp',
        alt: 'Tandoori kebabs and tikka served with mint chutney and spiced sliced onions',
        caption: 'Kebab & tikka plate',
        spanTwo: true,
      },
    ] as { imagePath: string; alt: string; caption?: string; spanTwo?: boolean }[],
    entries: [] as FoodEntry[],
  },
  photography: {
    philosophy:
      'Drawn to the quiet, in-between hours — dawn, dusk, and mist, when light softens and the noise drops away. Almost every frame reaches for natural geometry and stillness: a low sun between two boats, silhouettes against an amber lake, a lone walker above a sea of clouds. It is the observer’s habit of stepping back, noticing how ordinary elements compose themselves, and valuing perspective over staging.',
    photos: [
      {
        imagePath: '/media/personal/photography/cloud-road.webp',
        title: 'Above the cloud line',
        alt: 'A lone walker on a damp, misty hill road at blue hour overlooking a sea of clouds blanketing green ridges',
        wide: true,
        objectPosition: 'center 58%',
      },
      {
        imagePath: '/media/personal/photography/river-dawn-ripples.webp',
        title: 'First light on the river',
        alt: 'Sunrise over a calm river framed between two wooden boats, with a silhouetted person standing in rippled foreground water',
        objectPosition: 'center 56%',
      },
      {
        imagePath: '/media/personal/photography/river-flags-sunrise.webp',
        title: 'Bamboo & sunrise',
        alt: 'Golden sunrise reflecting across a wide river with moored boats and tall bamboo flagpoles in silhouette',
        objectPosition: 'center 50%',
      },
      {
        imagePath: '/media/personal/photography/dawn-between-boats.webp',
        title: 'Between the boats',
        alt: 'Low morning sun and textured dawn clouds framed symmetrically between two riverboats over dark water',
        objectPosition: 'center 48%',
      },
      {
        imagePath: '/media/personal/photography/lake-dusk-silhouettes.webp',
        title: 'Amber to indigo',
        alt: 'Silhouettes of people leaning on a chain-link fence beside a glassy lake at dusk, framed beneath overhanging tree branches',
        objectPosition: 'center 62%',
      },
      {
        imagePath: '/media/personal/photography/shoreline-sunset.webp',
        title: 'Shoreline at dusk',
        alt: 'Silhouettes of people standing along a beach at sunset as the sun dips between distant offshore cranes on the horizon',
        objectPosition: 'center 56%',
      },
      {
        imagePath: '/media/personal/photography/misty-canopy.webp',
        title: 'Into the canopy',
        alt: 'Looking straight up into a tall, mist-filled forest canopy with dark silhouetted leaves in the foreground',
        objectPosition: 'center 50%',
      },
    ] as PhotoEntry[],
  },
  music: {
    featuredVideos: [
      {
        videoId: 'YlGTkStN5dw',
        title: 'BURE DIN ft. Mick Jenkins',
        artist: 'Seedhe Maut',
        url: 'https://www.youtube.com/watch?v=YlGTkStN5dw',
        wide: true,
      },
      {
        videoId: 'tAAu6IkasmY',
        title: 'Nazar',
        artist: 'DARZI',
        url: 'https://www.youtube.com/watch?v=tAAu6IkasmY',
      },
      {
        videoId: 'ucRulNQsuYQ',
        title: 'The Mountain, The Moon Cave and The Sad God',
        artist: 'Gorillaz',
        url: 'https://www.youtube.com/watch?v=ucRulNQsuYQ',
      },
      {
        videoId: 'KJk42z9AzGU',
        title: 'Ishq',
        artist: 'Donn Bhat',
        url: 'https://www.youtube.com/watch?v=KJk42z9AzGU',
      },
      {
        videoId: 'BjC0KUxiMhc',
        title: 'Ode To The Mets',
        artist: 'The Strokes',
        url: 'https://www.youtube.com/watch?v=BjC0KUxiMhc',
      },
    ] as YouTubeTrack[],
    playlists: [] as MusicPlaylist[],
    favoriteArtists: [] as string[],
    approvedOriginalAudio: [] as ApprovedAudioTrack[],
  },
  movies: {
    favoriteFilms: [] as FilmEntry[],
    favoriteDirectors: [] as string[],
    recommendationLists: [] as FilmList[],
  },
};

export function getInterestById(id: InterestId): PersonalInterestMeta {
  return PERSONAL_INTERESTS.find((i) => i.id === id) ?? PERSONAL_INTERESTS[0];
}
