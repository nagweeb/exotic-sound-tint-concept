import type { ImageMetadata } from 'astro';
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/work/*.jpg', { eager: true });
const photo = (name: string) => files[`../assets/work/${name}.jpg`].default;

export const filters = [
  { id: 'slingshots', label: 'Slingshots' },
  { id: 'trucks', label: 'Trucks & Jeeps' },
  { id: 'audio', label: 'Audio' },
  { id: 'lighting', label: 'Lighting' },
  { id: 'interiors', label: 'Interiors' },
] as const;
type Tag = (typeof filters)[number]['id'];

const build = (name: string, title: string, alt: string, ...tags: Tag[]) => ({ name, title, alt, tags, image: photo(name) });

/** Every picture is from the shop's own Facebook page. Titles say only what the picture shows. */
export const work = [
  build('slingshot-blue-front', 'Blue Slingshot', 'Front of a blue Polaris Slingshot with white light strips and the word Exotic in the grille', 'slingshots', 'lighting'),
  build('slingshot-red-front', 'Slingshot, light bars and underglow', 'Dark Slingshot head on in the shop with white and amber light bars and red light on the floor', 'slingshots', 'lighting'),
  build('jeep-gladiator', 'Jeep Gladiator Rubicon', 'White lifted Jeep Gladiator with a steel front bumper, red tow hooks and large tires', 'trucks'),
  build('kicker-subs', 'Row of Kicker CompQ subwoofers', 'Close view of four Kicker CompQ subwoofers in a black trimmed box', 'audio'),
  build('slingshot-purple-night', 'Slingshot at night', 'Black Slingshot on grass at night with white strips and purple underglow', 'slingshots', 'lighting'),
  build('titan-side', 'Nissan Titan', 'Lifted red Nissan Titan with a roof rack, side steps and black wheels', 'trucks'),
  build('slingshot-blue-speakers', 'Speakers behind the wheel', 'Two round speakers and a tweeter in a blue panel behind a black multi-spoke wheel', 'slingshots', 'audio'),
  build('slingshot-red-side', 'Slingshot from the side', 'Side of a dark Slingshot with an amber and white light bar and red light in the wheel well', 'slingshots', 'lighting'),
  build('switch-panel', 'Lit switch panel', 'Six round lit switches in a dash panel engraved Exotic Sound and Tint', 'interiors', 'lighting'),
  build('ryker-speaker', 'Can-Am Ryker speaker', 'Round speaker fitted to the bodywork of a black Can-Am Ryker', 'audio'),
  build('slingshot-blue-cockpit', 'Blue Slingshot cockpit', 'Slingshot cockpit with a touchscreen, a row of knobs and blue lighting', 'slingshots', 'interiors'),
  build('speaker-pod', 'Red speaker pod', 'Large speaker in a glossy red custom pod low on the side of a Slingshot', 'slingshots', 'audio'),
  build('ram-amp-box', 'Lit RAM box', 'Black under-seat box in a RAM truck with a purple lit RAM logo', 'trucks', 'audio', 'interiors'),
  build('slingshot-white', 'White Slingshot', 'White Slingshot from the rear with red suspension parts and black wheels', 'slingshots'),
  build('wheels-trio', 'Black, bronze, gunmetal', 'Three off-road wheels in black, bronze and gunmetal', 'trucks'),
  build('slingshot-blue-side', 'Blue Slingshot from the rear', 'Rear side view of a blue Slingshot with a roof, black seats and dark wheels', 'slingshots'),
  build('ram-head-unit', 'RAM dash, mid-install', 'RAM truck dash with a tall vertical screen', 'trucks', 'interiors'),
  build('slingshot-red-wheel', 'Red light in the wheel well', 'Black and silver Slingshot wheel with red light shining through the suspension', 'slingshots', 'lighting'),
];
export const pick = (name: string) => work.find((item) => item.name === name)!;
