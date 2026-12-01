import { describe, expect, it } from "vitest";
import { formatError } from "../utils/error";

describe("formatError", () => {
  it("extracts readable text from HA WebSocket errors, Errors, strings, and objects", () => {
    expect(
      formatError({ code: "unknown_error", message: "Integration reloading" })
    ).toBe("Integration reloading");
    expect(formatError({ error: "Permission denied" })).toBe("Permission denied");
    expect(formatError({ code: "unauthorized" })).toBe("unauthorized");
    expect(formatError(new Error("Boom"))).toBe("Boom");
    expect(formatError("Direct error message")).toBe("Direct error message");
    expect(formatError({ foo: 42 })).toBe('{"foo":42}');
    expect(formatError({})).toBe("An unexpected error occurred.");
  });
});
