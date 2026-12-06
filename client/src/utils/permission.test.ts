import { describe, it, expect } from "vitest";
import { canCreateProject } from "./permissions";
import type { User } from "../types/models";

const makeUser = (role: User["role"]): User => ({
  _id: "user_1",
  firstName: "Test",
  lastName: "User",
  email: "test@example.com",
  organizationId: "org_1",
  role,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
});

describe("canCreateProject", () => {
  it("lets owners create projects", () => {
    expect(canCreateProject(makeUser("owner"))).toBe(true);
  });

  it("lets admins create projects", () => {
    expect(canCreateProject(makeUser("admin"))).toBe(true);
  });

  it("blocks members from creating projects", () => {
    expect(canCreateProject(makeUser("member"))).toBe(false);
  });
});
