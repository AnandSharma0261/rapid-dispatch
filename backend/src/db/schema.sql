CREATE TABLE IF NOT EXISTS ambulances (
  id             SERIAL PRIMARY KEY,
  vehicle_number TEXT NOT NULL UNIQUE,
  type           TEXT NOT NULL CHECK (type IN ('BLS', 'ALS')),
  latitude       DOUBLE PRECISION NOT NULL,
  longitude      DOUBLE PRECISION NOT NULL,
  status         TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'busy')),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bookings (
  id                   SERIAL PRIMARY KEY,
  patient_name         TEXT NOT NULL,
  phone                TEXT NOT NULL,
  pickup_lat           DOUBLE PRECISION NOT NULL,
  pickup_lng           DOUBLE PRECISION NOT NULL,
  destination_hospital TEXT NOT NULL,
  priority             TEXT NOT NULL CHECK (priority IN ('critical', 'urgent', 'normal')),
  status               TEXT NOT NULL DEFAULT 'requested' CHECK (status IN
                         ('requested', 'assigned', 'en_route', 'at_pickup', 'to_hospital', 'completed', 'cancelled')),
  ambulance_id         INT REFERENCES ambulances(id),
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Last line of defence: an ambulance can be on at most one active trip.
CREATE UNIQUE INDEX IF NOT EXISTS bookings_one_active_trip_per_ambulance
  ON bookings (ambulance_id)
  WHERE status IN ('assigned', 'en_route', 'at_pickup', 'to_hospital');

CREATE INDEX IF NOT EXISTS bookings_status_priority_idx ON bookings (status, priority);

CREATE TABLE IF NOT EXISTS booking_status_history (
  id          SERIAL PRIMARY KEY,
  booking_id  INT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status   TEXT NOT NULL,
  changed_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS booking_status_history_booking_idx ON booking_status_history (booking_id);
