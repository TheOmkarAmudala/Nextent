import { describe, expect, it } from "vitest";
import { fieldError, firstName, makeRef, validateAll } from "../lib/validate";

describe("fieldError", () => {
  it("asks for required fields", () => {
    expect(fieldError("")).toBe("Please fill this in");
    expect(fieldError("   ")).toBe("Please fill this in");
    expect(fieldError("", { required: false })).toBe("");
  });
  it("checks email addresses", () => {
    expect(fieldError("asha", { type: "email" })).toBe("Check the email address");
    expect(fieldError("asha@college.edu", { type: "email" })).toBe("");
  });
  it("needs 10 digits for phone numbers", () => {
    expect(fieldError("98765", { type: "tel" })).toBe("Add a 10 digit number");
    expect(fieldError("+91 98765 43210", { type: "tel" })).toBe("");
  });
  it("checks optional links only when filled in", () => {
    expect(fieldError("", { type: "url", required: false })).toBe("");
    expect(fieldError("github.com/asha", { type: "url", required: false })).toBe("Start the link with https://");
    expect(fieldError("https://github.com/asha", { type: "url", required: false })).toBe("");
  });
});

describe("helpers", () => {
  it("collects every error at once", () => {
    const errors = validateAll({ name: "Asha", email: "bad" }, [{ name: "name" }, { name: "email", type: "email" }, { name: "city" }]);
    expect(errors).toEqual({ email: "Check the email address", city: "Please fill this in" });
  });
  it("takes the first name", () => {
    expect(firstName("  Asha   Rao ")).toBe("Asha");
  });
  it("makes a reference number", () => {
    expect(makeRef("Pass")).toMatch(/^Pass NXT-\d{4}$/);
  });
});
