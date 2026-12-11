import L from 'leaflet';
import type { Ambulance, Booking } from '../../api/types';

// divIcon avoids Leaflet's default image assets.
export const ambulanceIcon = (a: Ambulance) =>
  L.divIcon({
    className: '',
    html: `<span class="pin-amb pin-amb--${a.status}">${a.type}</span>`,
    iconSize: [34, 20],
    iconAnchor: [17, 10],
  });

export const bookingIcon = (b: Booking, selected: boolean) =>
  L.divIcon({
    className: '',
    html: `<span class="pin-booking pin-booking--${b.priority}${selected ? ' is-selected' : ''}"><b>${b.id}</b></span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  });

export const draftIcon = L.divIcon({
  className: '',
  html: '<span class="pin-draft"></span>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});
