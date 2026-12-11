import { useState } from 'react';
import { useAmbulances, useBoard } from './api/queries';
import type { LatLng } from './api/types';
import { Board } from './components/board/Board';
import { BookingForm } from './components/form/BookingForm';
import { DispatchMap } from './components/map/DispatchMap';
import { FleetPanel } from './components/fleet/FleetPanel';
import { Header } from './components/header/Header';

export default function App() {
  const board = useBoard();
  const fleet = useAmbulances();
  const [draftPickup, setDraftPickup] = useState<LatLng | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const bookings = board.data?.data ?? [];
  const ambulances = fleet.data ?? [];

  return (
    <div className="app">
      <Header />
      <main className="layout">
        <BookingForm pickup={draftPickup} onPickupChange={setDraftPickup} onCreated={setSelectedId} />
        <DispatchMap
          ambulances={ambulances}
          bookings={bookings}
          draftPickup={draftPickup}
          selectedId={selectedId}
          onMapClick={setDraftPickup}
          onSelect={setSelectedId}
        />
        <FleetPanel ambulances={ambulances} loading={fleet.isLoading} onSelectBooking={setSelectedId} />
      </main>
      <Board
        bookings={bookings}
        loading={board.isLoading}
        error={board.error}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
    </div>
  );
}
