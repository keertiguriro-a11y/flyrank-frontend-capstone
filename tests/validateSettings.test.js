import assert from "node:assert/strict";
import test from "node:test";
import { validateSettings } from "../src/components/validateSettings.js";

const validForm = {
  fullName: "Ava Chen",
  email: "ava@flyrank.com",
  phone: "(555) 123-4567",
  deliveryAddress: "18 Mercer Street, New York",
};

test("empty name and address show required messages", () => {
  const errors = validateSettings({
    ...validForm,
    fullName: "   ",
    deliveryAddress: "",
  });

  assert.equal(errors.fullName, "Full name is required");
  assert.equal(errors.deliveryAddress, "Delivery address is required");
  assert.equal(errors.email, undefined);
  assert.equal(errors.phone, undefined);
});

test("email without @ or a domain is rejected", () => {
  const missingAt = validateSettings({ ...validForm, email: "ava.flyrank.com" });
  const missingDomain = validateSettings({ ...validForm, email: "ava@" });
  const noDot = validateSettings({ ...validForm, email: "ava@flyrank" });
  const empty = validateSettings({ ...validForm, email: "" });

  assert.equal(missingAt.email, "Please enter a valid email address");
  assert.equal(missingDomain.email, "Please enter a valid email address");
  assert.equal(noDot.email, "Please enter a valid email address");
  assert.equal(empty.email, "Please enter a valid email address");
});

test("phone numbers with fewer than 10 digits are rejected", () => {
  const short = validateSettings({ ...validForm, phone: "555-1234" });
  const empty = validateSettings({ ...validForm, phone: "" });

  assert.equal(short.phone, "Enter a valid 10-digit phone number");
  assert.equal(empty.phone, "Enter a valid 10-digit phone number");
});

test("a blank form reports every field", () => {
  const errors = validateSettings({
    fullName: "",
    email: "",
    phone: "",
    deliveryAddress: "",
  });

  assert.deepEqual(errors, {
    fullName: "Full name is required",
    email: "Please enter a valid email address",
    phone: "Enter a valid 10-digit phone number",
    deliveryAddress: "Delivery address is required",
  });
});

test("a complete form has no errors", () => {
  assert.deepEqual(validateSettings(validForm), {});
});
