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

export interface PersonalityReflectionData {
  headline: string;
  copy: string;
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
  reflection: PersonalityReflectionData;
  accent?: string;
}

export const AFTER_HOURS_HERO = {
  eyebrow: 'AFTER HOURS',
  headline: 'Same guy. Different fit.',
  supporting:
    'No decks, no KPIs — just good food, loud rap, quiet sunsets, and 17 years of an emotionally questionable football decision.',
  modeTagline: 'Six interests. Zero quarterly targets.',
  primaryCta: 'Explore my world',
  secondaryCta: 'Back to work',
  interactionHint: 'Touch anything. Nothing opens a spreadsheet.',
  collectionHeading: 'Things I refuse to put in a funnel.',
  collectionDescription: 'Six interests. Zero quarterly targets.',
  footerDisclosure:
    'After Hours is the personal side of Shivam Purohit’s independent portfolio. Not affiliated with DaMENSCH or Manchester United.',
};

export const PERSONAL_PROFILE = {
  name: 'Shivam Purohit',
  headline: 'More than what I do.',
  paragraphs: [
    'I’m Shivam — someone who enjoys solving problems just as much as creating things.',
    'By day, I’m drawn to numbers, business strategy and understanding what drives growth. After hours, it’s football, rap, films, photography, good food and the occasional adventure.',
    'I enjoy bringing curiosity into both worlds. Sometimes that means finding a new way to solve a business problem. Sometimes it means building something simply because I wanted to see if I could.',
    'Both sides make me who I am.',
  ],
  closingLine: 'Analytical by instinct. Creative by curiosity.',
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
    headline: 'Taking the scenic route.',
    microcopy: 'Will happily wake up at 4 a.m. for a view, and still question it at 4:05.',
    intro:
      'New places, unfamiliar streets and mountains — I love stepping outside the routine and seeing the world from a different perspective. Three major treks down. Plenty more places to discover.',
    thumbnail: '/assets/night/prop-suitcase.webp',
    thumbnailAlt: 'Vintage leather suitcase with illustrative postcards',
    reflection: {
      headline: 'Curious enough to take the unfamiliar route.',
      copy: 'Travel brings out my curious, adaptable side. I enjoy figuring things out as I go, stepping outside familiar surroundings and discovering different ways of living. It reminds me that a change of perspective is sometimes all I need to see things differently.',
    },
  },
  {
    id: 'united',
    label: 'Manchester United',
    objectTitle: 'The Red Corner',
    headline: '17 years. One club.',
    microcopy: '17 years. If that isn’t proof of retention, nothing is.',
    intro:
      'The highs, the lows, the comebacks and the questionable transfer windows. Through it all, I’ve been a Manchester United supporter for 17 years. Changing clubs was never an option. Uninstalling the score app, briefly.',
    thumbnail: '/assets/night/prop-united.webp',
    thumbnailAlt: 'Cane lounge chair with draped red-and-white striped scarf and football',
    reflection: {
      headline: 'Loyalty isn’t dependent on the result.',
      copy: 'Supporting United has taught me to enjoy the journey, not just the wins. I’m someone who gets deeply invested in the things I care about and sticks with them through the highs and lows. A little patience and a sense of humour definitely help.',
    },
  },
  {
    id: 'food',
    label: 'Food',
    objectTitle: 'The Table',
    headline: 'Life’s better with good food.',
    microcopy: 'Equally loyal to candlelit small plates and noodles off a scooter seat.',
    intro:
      'I love discovering new flavours, exploring local food and finding those little places that make you want to go back. Some of the best stories happen around a table.',
    thumbnail: '/assets/night/prop-food.webp',
    thumbnailAlt: 'Low teak table with warm lanterns and a plate of snacks',
    reflection: {
      headline: 'Open to trying something new.',
      copy: 'Food brings together two things I value: curiosity and connection. I enjoy discovering unfamiliar flavours and sharing good experiences with people. For me, the simplest moments can be the most memorable, especially when there’s something delicious on the table.',
    },
  },
  {
    id: 'photography',
    label: 'Photography',
    objectTitle: 'Through My Lens',
    headline: 'The way I see the world.',
    microcopy: 'Mostly sunrises, silhouettes, and making my friends wait ten seconds.',
    intro:
      'I photograph almost everything. The streets, people, landscapes and little details that are easy to walk past but worth remembering. Sometimes, the ordinary makes the best photograph.',
    thumbnail: '/assets/night/prop-camera.webp',
    thumbnailAlt: 'Camera and illustrative prints on a round side table',
    reflection: {
      headline: 'I notice the things others might walk past.',
      copy: 'Photography makes me slow down and pay attention. I’m drawn to details, unusual perspectives and the stories hiding in everyday moments. It’s my way of looking a little closer and finding something interesting in what might otherwise seem ordinary.',
    },
  },
  {
    id: 'music',
    label: 'Music',
    objectTitle: 'On Repeat',
    headline: 'More than background noise.',
    microcopy: 'Loud rap, quiet walks, and teaching AI to pass the aux.',
    intro:
      'Rap and hip-hop are a big part of my world. I’m drawn to the storytelling, wordplay and the way music can capture a feeling. I’ve also experimented with creating my own tracks using AI, exploring what happens when technology meets creative expression.',
    thumbnail: '/assets/night/prop-music.webp',
    thumbnailAlt: 'Fluted wooden turntable console with headphones and vinyl sleeves',
    reflection: {
      headline: 'I like expressing ideas in unexpected ways.',
      copy: 'Music brings out my expressive and experimental side. I love the way a few words can capture an entire feeling, and I’ve enjoyed exploring that creatively myself. Making music with AI is one example of how I like trying new tools without losing the human idea behind them.',
    },
  },
  {
    id: 'movies',
    label: 'Movies',
    objectTitle: 'The Screening Room',
    headline: 'Stories that stay with me.',
    microcopy: 'I watch for the plot. I stay to silently judge the lighting.',
    intro:
      'I’m drawn to films that make you think, feel or see something differently. Beyond the story itself, I love noticing the characters, the writing, the frames and the details that make a film memorable.',
    thumbnail: '/assets/night/prop-projector.webp',
    thumbnailAlt: 'Projector on a compact stand paired with the outdoor screen',
    reflection: {
      headline: 'I’m interested in seeing things through another lens.',
      copy: 'Films feed my imagination and make me think about different perspectives. I enjoy understanding why a story works, how a character makes me feel and why certain scenes stay with me. It’s a reminder of the power of a well-told story.',
    },
  },
];

/**
 * Editable personal content store.
 * Empty arrays stay hidden gracefully in the UI until populated with authentic entries.
 */
export const PERSONAL_CONTENT = {
  travel: {
    treksCount: 3,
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
        caption: 'Matchdays with the Reds',
        wide: true,
      },
      {
        imagePath: '/media/personal/united/matchday-jersey.webp',
        alt: 'Shivam Purohit wearing a red Manchester United home jersey',
        caption: 'Wearing the colours',
        objectPosition: 'center 22%',
      },
      {
        imagePath: '/media/personal/united/screening-1.webp',
        alt: 'Fans in red shirts watching match screening punditry together in a red-lit room',
        caption: 'The full-time conversations',
      },
      {
        imagePath: '/media/personal/united/desk-sticker.webp',
        alt: 'Laptop with a monochrome Manchester United sticker on the palm rest beside a can of Red Bull',
        caption: 'United, even at my desk',
        objectPosition: 'center 70%',
      },
    ] as { imagePath: string; caption?: string; alt: string; wide?: boolean; objectPosition?: string }[],
  },
  food: {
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
