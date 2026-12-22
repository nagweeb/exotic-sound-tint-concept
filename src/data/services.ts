import type { ImageMetadata } from 'astro';
import rubicon from '../assets/feature/suspension.png';
import blueCockpit from '../assets/work/slingshot-blue-cockpit.jpg';
import blueSpeakers from '../assets/work/slingshot-blue-speakers.jpg';
import purple from '../assets/work/slingshot-purple-night.jpg';
import switches from '../assets/work/switch-panel.jpg';
import titan from '../assets/work/titan-front.jpg';
import wheels from '../assets/work/wheels-trio.jpg';

export interface Service {
  slug: string;
  name: string;
  line: string;
  text: string;
  points: string[];
  image: ImageMetadata;
  alt: string;
  position?: string;
}

export const services: Service[] = [
  {
    slug: 'window-tinting',
    name: 'Window Tinting',
    line: 'Cleaner lines, less glare, more privacy.',
    text: 'Pick a shade, bring the vehicle in, and leave with glass that suits it. The shop also takes old tint off, so a purple or bubbling job is not the end of the story.',
    points: ['Side and rear glass', 'Old tint removal', 'Help choosing a shade that is allowed on your vehicle'],
    image: titan,
    alt: 'Red Nissan Titan with dark side windows, roof rack and black wheels',
    position: '60% 40%',
  },
  {
    slug: 'car-audio',
    name: 'Car Audio',
    line: 'One speaker or the whole system.',
    text: 'Swap a blown door speaker, add bass to the factory radio, or build a system from scratch. When a speaker has no place to go, the shop makes the pod or the box for it.',
    points: ['Speakers, amplifiers and subwoofers', 'Head units and screens', 'Custom boxes and speaker pods'],
    image: blueSpeakers,
    alt: 'Two speakers and a tweeter in a blue panel behind the front wheel of a Slingshot',
    position: '60% 60%',
  },
  {
    slug: 'suspension',
    name: 'Suspension',
    line: 'Level it, or lift it.',
    text: 'Leveling kits and lift kits for trucks and Jeeps, fitted along with the wheels and tires that go with them. The shop is a Rough Country dealer.',
    points: ['Leveling kits', 'Lift kits', 'Rough Country parts and installation'],
    image: rubicon,
    alt: 'White lifted Jeep Gladiator Rubicon on large tires inside the shop',
    position: '70% 50%',
  },
  {
    slug: 'wheels-tires',
    name: 'Wheels & Tires',
    line: 'The right set, mounted and balanced.',
    text: 'Choose a wheel, match a tire to it, and have both mounted and balanced in one visit. Bring the vehicle by to check fit before you commit.',
    points: ['Custom wheels', 'Truck, Jeep and Slingshot fitments', 'Mounting and balancing'],
    image: wheels,
    alt: 'Three off-road wheels in black, bronze and gunmetal standing on tires',
  },
  {
    slug: 'lighting',
    name: 'Lighting',
    line: 'Seen from the other end of the lot.',
    text: 'Light bars, accent strips and underglow, wired in cleanly and put on a switch you can reach.',
    points: ['Light bars and rock lights', 'Accent strips and underglow', 'Interior lighting'],
    image: purple,
    alt: 'Black Slingshot at night with white light strips and purple underglow',
    position: '50% 70%',
  },
  {
    slug: 'remote-start',
    name: 'Remote Start',
    line: 'Warm in January. Cool in July.',
    text: 'Start the engine before you walk out. Tell the shop your year, make and model and they will say which system fits.',
    points: ['Remote start installation', 'Checked against your exact vehicle first'],
    image: blueCockpit,
    alt: 'Slingshot cockpit with a touchscreen, knobs and blue lighting',
    position: '50% 55%',
  },
  {
    slug: 'accessories-interiors',
    name: 'Accessories & Interiors',
    line: 'The parts you touch every day.',
    text: 'Racks, bumpers and steps on the outside, switch panels and custom trim on the inside. If the part does not exist, ask. The shop has its own laser cutter and fabrication room.',
    points: ['Truck and Jeep accessories', 'Switch panels and custom trim', 'Fabricated one-off parts'],
    image: switches,
    alt: 'Row of six lit switches in a custom dash panel engraved Exotic Sound and Tint',
    position: '50% 65%',
  },
];

export const quoteOptions = [...services.map(({ slug, name }) => ({ slug, name })), { slug: 'something-else', name: 'Something else' }];
