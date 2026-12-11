import type { Ambulance, Booking, BookingDetail, BookingStatus, NewBooking, Paginated, Priority } from './types';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

interface FieldError {
  field: string | null;
  message: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: FieldError[];

  constructor(status: number, code: string, message: string, details: FieldError[] = []) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    });
  } catch {
    throw new ApiError(0, 'NETWORK', 'Cannot reach the server. Check your connection.');
  }

  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const err = (body as { error?: { code?: string; message?: string; details?: FieldError[] } } | null)?.error;
    throw new ApiError(res.status, err?.code ?? 'UNKNOWN', err?.message ?? `Request failed (${res.status})`, err?.details);
  }
  return body as T;
}

interface BookingFilter {
  status?: BookingStatus[];
  priority?: Priority[];
  page?: number;
  limit?: number;
}

function toQuery(f: BookingFilter): string {
  const params = new URLSearchParams();
  if (f.status?.length) params.set('status', f.status.join(','));
  if (f.priority?.length) params.set('priority', f.priority.join(','));
  if (f.page) params.set('page', String(f.page));
  if (f.limit) params.set('limit', String(f.limit));
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export const api = {
  listBookings: (f: BookingFilter = {}) => request<Paginated<Booking>>(`/bookings${toQuery(f)}`),
  getBooking: (id: number) => request<BookingDetail>(`/bookings/${id}`),
  createBooking: (input: NewBooking) =>
    request<Booking>('/bookings', { method: 'POST', body: JSON.stringify(input) }),
  assign: (id: number) => request<Booking>(`/bookings/${id}/assign`, { method: 'POST' }),
  updateStatus: (id: number, status: BookingStatus) =>
    request<Booking>(`/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  listAmbulances: () => request<{ data: Ambulance[] }>('/ambulances').then((r) => r.data),
};
