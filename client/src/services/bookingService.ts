import { api, unwrapResponse } from "./api";
import type { Booking } from "../types/models";

export interface BookingCreateInput {
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
}

export const bookingService = {
  async list(): Promise<Booking[]> {
    return unwrapResponse(api.get("/bookings"));
  },

  async create(input: BookingCreateInput): Promise<Booking> {
    return unwrapResponse(api.post("/bookings", input));
  },

  async update(
    bookingId: string,
    input: BookingCreateInput,
  ): Promise<Booking> {
    return unwrapResponse(api.put(`/bookings/${bookingId}`, input));
  },

  async delete(bookingId: string): Promise<void> {
    await unwrapResponse(api.delete(`/bookings/${bookingId}`));
  },
};
