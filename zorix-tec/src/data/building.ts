import type { BuildingConfig } from '../types';

/** Replace the image and text here to re-skin the project. */
export const building: BuildingConfig = {
  projectName: 'Sky Homes',
  developer: 'ZORIX_TEC',
  tagline: 'Choose a floor. Step inside the apartment.',
  floors: 10,
  configuration: '3 BHK',
  image: {
    src: '/assets/building/building.png',
    width: 1145,
    height: 1374,
    alt: 'Sky Homes, a ten-storey residential building at dusk',
  },
  facts: { plot: '40 ft × 60 ft (2,400 sq. ft.)', builtUp: '1,850 sq. ft. (approx.)' },
  // Taken from the brochure floor plan only.
  highlights: [
    'Three spacious bedrooms',
    'Living room and dining area',
    'Modular kitchen',
    'Three bathrooms',
    'Two balconies',
    'Utility space',
  ],
};
