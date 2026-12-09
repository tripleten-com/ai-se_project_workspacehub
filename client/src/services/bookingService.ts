import { api, unwrapResponse, type ApiEnvelope } from "./api";
import type { Booking } from "../types/models";

export interface BookingCreateInput {
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
}

export const bookingService = {
  async list(): Promise<Booking[]> {
    return unwrapResponse<Booking[]>(
      api.get<ApiEnvelope<Booking[]>>("/bookings"),
    );
  },

  async create(input: BookingCreateInput): Promise<Booking> {
    return unwrapResponse<Booking>(
      api.post<ApiEnvelope<Booking>>("/bookings", input),
    );
  },

  async update(bookingId: string, input: BookingCreateInput): Promise<Booking> {
    return unwrapResponse<Booking>(
      api.put<ApiEnvelope<Booking>>(`/bookings/${bookingId}`, input),
    );
  },

  async delete(bookingId: string): Promise<void> {
    await unwrapResponse<null>(
      api.delete<ApiEnvelope<null>>(`/bookings/${bookingId}`),
    );
  },
};
