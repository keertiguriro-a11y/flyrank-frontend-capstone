import { useState } from "react";
import { validateSettings } from "./validateSettings.js";
import "./SettingsForm.css";

const EMPTY_FORM = {
  fullName: "",
  email: "",
  phone: "",
  deliveryAddress: "",
};

const FIELD_ORDER = ["fullName", "email", "phone", "deliveryAddress"];

export default function SettingsForm() {
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);
    setSaved(false);

    // After the first save attempt, refresh messages as the person types.
    if (Object.keys(errors).length > 0) {
      setErrors(validateSettings(nextValues));
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateSettings(values);
    setErrors(nextErrors);

    const firstProblem = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstProblem) {
      setSaved(false);
      document.getElementById(firstProblem)?.focus();
      return;
    }

    setSaved(true);
  }

  return (
    <section className="settings-card">
      <p className="eyebrow">Flyrank</p>
      <h1>Delivery & profile</h1>
      <p className="intro">
        Keep your name and delivery details up to date so orders reach you.
      </p>

      <form className="settings-form" onSubmit={handleSubmit} noValidate>
        <Field
          id="fullName"
          label="Full Name"
          name="fullName"
          value={values.fullName}
          error={errors.fullName}
          onChange={updateField}
          autoComplete="name"
        />
        <Field
          id="email"
          label="Email Address"
          name="email"
          type="email"
          value={values.email}
          error={errors.email}
          onChange={updateField}
          autoComplete="email"
          inputMode="email"
        />
        <Field
          id="phone"
          label="Phone Number"
          name="phone"
          type="tel"
          value={values.phone}
          error={errors.phone}
          onChange={updateField}
          autoComplete="tel"
          inputMode="tel"
        />
        <Field
          id="deliveryAddress"
          label="Delivery Address"
          name="deliveryAddress"
          value={values.deliveryAddress}
          error={errors.deliveryAddress}
          onChange={updateField}
          autoComplete="street-address"
          multiline
        />

        <button className="save-button" type="submit">
          Save Changes
        </button>

        {saved && (
          <p className="save-note" role="status">
            Your delivery details were saved.
          </p>
        )}
      </form>
    </section>
  );
}

function Field({
  id,
  label,
  name,
  value,
  error,
  onChange,
  type = "text",
  autoComplete,
  inputMode,
  multiline = false,
}) {
  const errorId = `${id}-error`;
  const shared = {
    id,
    name,
    value,
    onChange,
    autoComplete,
    inputMode,
    "aria-invalid": error ? "true" : "false",
    "aria-describedby": error ? errorId : undefined,
  };

  return (
    <div className={error ? "field field-invalid" : "field"}>
      <label htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea {...shared} rows={4} />
      ) : (
        <input {...shared} type={type} />
      )}
      {error && (
        <p id={errorId} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
