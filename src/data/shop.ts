export interface DayHours {
  /** 0 is Sunday. */
  day: number;
  name: string;
  open?: string;
  close?: string;
}
export interface HoursException extends Pick<DayHours, 'open' | 'close'> {
  date: string;
  label: string;
}

export const shop = {
  name: 'Exotic Sound & Tint',
  legalName: 'Exotic Sound & Tint Inc.',
  owner: 'Kerry Thomas',
  phone: '(410) 742-5778',
  phoneHref: 'tel:+14107425778',
  /** From public listings. Confirm with the owner before launch. */
  email: 'info@exoticsoundandtint.us',
  address: { street: '1820 N Salisbury Blvd', city: 'Salisbury', state: 'MD', zip: '21801' },
  timeZone: 'America/New_York',
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Exotic+Sound+%26+Tint+Inc%2C+1820+N+Salisbury+Blvd%2C+Salisbury%2C+MD+21801',
  mapEmbedUrl: 'https://www.google.com/maps?q=Exotic+Sound+%26+Tint+Inc,+1820+N+Salisbury+Blvd,+Salisbury,+MD+21801&output=embed',
  facebookUrl: 'https://www.facebook.com/profile.php?id=100064757374449',
  tintRulesUrl: 'https://regs.maryland.gov/us/md/exec/comar/29.02.01.11',
} as const;

/** Google Business Profile, checked 22 December 2026. */
export const hours: DayHours[] = [
  { day: 1, name: 'Monday', open: '09:00', close: '17:30' },
  { day: 2, name: 'Tuesday', open: '09:00', close: '17:30' },
  { day: 3, name: 'Wednesday', open: '09:00', close: '17:30' },
  { day: 4, name: 'Thursday', open: '09:00', close: '17:30' },
  { day: 5, name: 'Friday', open: '09:00', close: '17:30' },
  { day: 6, name: 'Saturday', open: '09:00', close: '12:00' },
  { day: 0, name: 'Sunday' },
];
