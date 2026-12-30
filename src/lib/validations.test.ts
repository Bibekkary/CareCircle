import { describe, expect, it } from "vitest";
import {
  contactInputSchema,
  joinCodeSchema,
  taskInputSchema,
} from "@/lib/validations";

describe("taskInputSchema", () => {
  it("accepts a valid task", () => {
    const result = taskInputSchema.safeParse({
      title: "Book clinic visit",
      notes: "Take the latest reports",
      assigneeId: "11111111-1111-4111-8111-111111111111",
      dueDate: "2026-12-31",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a missing title and an oversized note", () => {
    expect(taskInputSchema.safeParse({ title: "   " }).success).toBe(false);
    expect(
      taskInputSchema.safeParse({
        title: "Call pharmacy",
        notes: "x".repeat(501),
      }).success,
    ).toBe(false);
  });
});

describe("contactInputSchema", () => {
  it("accepts a valid contact", () => {
    const result = contactInputSchema.safeParse({
      name: "Dr Mehta",
      role: "Doctor",
      phone: "9876543210",
      notes: "Evenings only",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a missing role", () => {
    expect(
      contactInputSchema.safeParse({ name: "City Pharmacy", role: "" }).success,
    ).toBe(false);
  });
});

describe("joinCodeSchema", () => {
  it("accepts a lowercase code with surrounding spaces", () => {
    const result = joinCodeSchema.safeParse("  ab23xy ");
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBe("AB23XY");
    }
  });

  it("rejects ambiguous characters", () => {
    expect(joinCodeSchema.safeParse("AB10IO").success).toBe(false);
  });
});
