import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BOARD_COLUMNS } from '../lib/status';
import { api } from './client';
import type { BookingStatus, NewBooking } from './types';

const POLL_MS = 3000;

export const keys = {
  bookings: ['bookings'] as const,
  board: ['bookings', 'board'] as const,
  closedCount: (status: BookingStatus) => ['bookings', 'count', status] as const,
  booking: (id: number) => ['bookings', 'detail', id] as const,
  ambulances: ['ambulances'] as const,
};

export const useBoard = () =>
  useQuery({
    queryKey: keys.board,
    queryFn: () => api.listBookings({ status: BOARD_COLUMNS, limit: 100 }),
    refetchInterval: POLL_MS,
  });

export const useClosedCount = (status: 'completed' | 'cancelled') =>
  useQuery({
    queryKey: keys.closedCount(status),
    queryFn: () => api.listBookings({ status: [status], limit: 1 }).then((r) => r.pagination.total),
    refetchInterval: POLL_MS * 2,
  });

export const useAmbulances = () =>
  useQuery({ queryKey: keys.ambulances, queryFn: api.listAmbulances, refetchInterval: POLL_MS });

export const useBookingDetail = (id: number, enabled: boolean) =>
  useQuery({ queryKey: keys.booking(id), queryFn: () => api.getBooking(id), enabled, refetchInterval: POLL_MS });

function useRefreshAll() {
  const qc = useQueryClient();
  return () => Promise.all([qc.invalidateQueries({ queryKey: keys.bookings }), qc.invalidateQueries({ queryKey: keys.ambulances })]);
}

export function useCreateBooking() {
  const refresh = useRefreshAll();
  return useMutation({ mutationFn: (input: NewBooking) => api.createBooking(input), onSettled: refresh });
}

export function useAssign() {
  const refresh = useRefreshAll();
  return useMutation({ mutationFn: (id: number) => api.assign(id), onSettled: refresh });
}

export function useUpdateStatus() {
  const refresh = useRefreshAll();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: BookingStatus }) => api.updateStatus(id, status),
    onSettled: refresh,
  });
}
