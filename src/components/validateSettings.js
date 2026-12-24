// Checks the delivery form and returns a message for each bad field.
// An empty object means every field is okay to save.
export function validateSettings(values) {
  const errors = {};
  const fullName = (values.fullName ?? "").trim();
  const email = (values.email ?? "").trim();
  const phoneDigits = (values.phone ?? "").replace(/\D/g, "");
  const deliveryAddress = (values.deliveryAddress ?? "").trim();

  if (!fullName) {
    errors.fullName = "Full name is required";
  }

  // A real address needs an @ plus a domain like "store.com".
  const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!emailLooksValid) {
    errors.email = "Please enter a valid email address";
  }

  if (phoneDigits.length < 10) {
    errors.phone = "Enter a valid 10-digit phone number";
  }

  if (!deliveryAddress) {
    errors.deliveryAddress = "Delivery address is required";
  }

  return errors;
}
