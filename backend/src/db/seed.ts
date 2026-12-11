import { pool } from './pool.js';

// Made-up vehicles spread across Hyderabad.
const AMBULANCES: Array<[string, 'BLS' | 'ALS', number, number]> = [
  ['TS09EA1001', 'ALS', 17.4401, 78.3489], // Gachibowli
  ['TS09EA1002', 'BLS', 17.4483, 78.3915], // Madhapur
  ['TS09EA1003', 'ALS', 17.4126, 78.4071], // Jubilee Hills
  ['TS09EA1004', 'BLS', 17.4156, 78.4347], // Banjara Hills
  ['TS09EA1005', 'BLS', 17.4399, 78.4983], // Secunderabad
  ['TS09EA1006', 'ALS', 17.3850, 78.4867], // Abids
  ['TS09EA1007', 'BLS', 17.3616, 78.4747], // Charminar
  ['TS09EA1008', 'BLS', 17.4948, 78.3996], // Kukatpally
  ['TS09EA1009', 'ALS', 17.3457, 78.5522], // LB Nagar
  ['TS09EA1010', 'BLS', 17.4065, 78.5591], // Uppal
  ['TS09EA1011', 'BLS', 17.4875, 78.3953], // KPHB
  ['TS09EA1012', 'ALS', 17.3984, 78.5583], // Nacharam
];

export async function seedIfEmpty(): Promise<void> {
  const { rows } = await pool.query<{ count: string }>('SELECT count(*) FROM ambulances');
  if (Number(rows[0]?.count) > 0) return;

  for (const [vehicleNumber, type, lat, lng] of AMBULANCES) {
    await pool.query(
      'INSERT INTO ambulances (vehicle_number, type, latitude, longitude) VALUES ($1, $2, $3, $4)',
      [vehicleNumber, type, lat, lng],
    );
  }
  console.log(`[db] seeded ${AMBULANCES.length} ambulances`);
}
