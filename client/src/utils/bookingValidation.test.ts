import { describe, it, expect } from "vitest";
import { getBookingErrors } from "./bookingValidation";

const validForm = {
  title: "Team sync",
  description: "",
  startsAt: "2026-12-01T09:00",
  endsAt: "2026-12-01T10:00",
};

describe("getBookingErrors", () => {
  it("rejects a title shorter than 2 characters", () => {
    const errors = getBookingErrors({ ...validForm, title: " " });
    expect(errors.title).toBeDefined();
  });

  it("rejects an end time that is not after the start time", () => {
    const errors = getBookingErrors({
      ...validForm,
      startsAt: "2026-12-01T10:00",
      endsAt: "2026-12-01T09:00",
    });
    expect(errors.endsAt).toBeDefined();
  });

  it("returns no errors for a valid form", () => {
    expect(getBookingErrors(validForm)).toEqual({});
  });
});
