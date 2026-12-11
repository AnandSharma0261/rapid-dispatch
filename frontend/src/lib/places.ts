import type { LatLng } from '../api/types';

export const HYDERABAD_CENTER: LatLng = { lat: 17.41, lng: 78.46 };

export const AREAS: Array<{ name: string } & LatLng> = [
  { name: 'Ameerpet', lat: 17.4375, lng: 78.4482 },
  { name: 'Begumpet', lat: 17.4447, lng: 78.4664 },
  { name: 'Dilsukhnagar', lat: 17.3688, lng: 78.5247 },
  { name: 'Gachibowli', lat: 17.4401, lng: 78.3489 },
  { name: 'Hitech City', lat: 17.4504, lng: 78.3808 },
  { name: 'Kondapur', lat: 17.4698, lng: 78.3578 },
  { name: 'Mehdipatnam', lat: 17.3959, lng: 78.4312 },
  { name: 'Miyapur', lat: 17.4969, lng: 78.3577 },
  { name: 'Tarnaka', lat: 17.4271, lng: 78.5395 },
  { name: 'Tolichowki', lat: 17.3993, lng: 78.4155 },
];

// Made-up names; dispatcher can also type any hospital.
export const HOSPITALS = [
  'Gachibowli General Hospital',
  'Banjara Hills Care Centre',
  'Secunderabad Heart Institute',
  'Kukatpally City Hospital',
  'Old City Trauma Centre',
  'Uppal Community Hospital',
];
