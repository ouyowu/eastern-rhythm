"use client";

import { useState } from "react";
import { ArrowRight, Calendar, Clock, MapPin } from "lucide-react";

type CityOption = { id: string; label: string };

export function BirthForm({
  cities,
  defaults,
  labels,
}: {
  cities: CityOption[];
  defaults: {
    date?: string;
    time?: string;
    unknownTime: boolean;
    city: string;
    gender: "female" | "male";
  };
  labels: {
    birthDate: string;
    birthTime: string;
    unknownTime: string;
    birthPlace: string;
    gender: string;
    female: string;
    male: string;
    submit: string;
  };
}) {
  const [unknownTime, setUnknownTime] = useState(defaults.unknownTime);
  const [gender, setGender] = useState<"female" | "male">(defaults.gender);

  return (
    <form method="get" className="birth-form">
      <div className="form-grid">
        <label className="field">
          <span className="field-label">
            <Calendar size={16} strokeWidth={1.5} aria-hidden="true" />
            {labels.birthDate}
          </span>
          <input
            type="date"
            name="date"
            required
            defaultValue={defaults.date ?? ""}
            className="field-input"
          />
        </label>

        <div className="field">
          <label className="field-label" htmlFor="birth-time-input">
            <Clock size={16} strokeWidth={1.5} aria-hidden="true" />
            {labels.birthTime}
          </label>
          <input
            id="birth-time-input"
            type="time"
            name="time"
            defaultValue={defaults.time ?? ""}
            disabled={unknownTime}
            className={`field-input ${unknownTime ? "is-disabled" : ""}`}
          />
          <label className="check-row">
            <input
              type="checkbox"
              name="unknownTime"
              checked={unknownTime}
              onChange={(e) => setUnknownTime(e.target.checked)}
            />
            <span>{labels.unknownTime}</span>
          </label>
        </div>

        <label className="field">
          <span className="field-label">
            <MapPin size={16} strokeWidth={1.5} aria-hidden="true" />
            {labels.birthPlace}
          </span>
          <select name="city" defaultValue={defaults.city} className="field-input">
            {cities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>

        <div className="field">
          <span className="field-label" id="gender-group-label">
            {labels.gender}
          </span>
          <input type="hidden" name="gender" value={gender} />
          <div
            className="segmented"
            role="radiogroup"
            aria-labelledby="gender-group-label"
            data-active={gender}
          >
            <span className="segmented-thumb" aria-hidden="true" />
            <button
              type="button"
              role="radio"
              aria-checked={gender === "female"}
              className={gender === "female" ? "is-active" : undefined}
              onClick={() => setGender("female")}
            >
              {labels.female}
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={gender === "male"}
              className={gender === "male" ? "is-active" : undefined}
              onClick={() => setGender("male")}
            >
              {labels.male}
            </button>
          </div>
        </div>
      </div>

      <button type="submit" className="cta-button">
        <span>{labels.submit}</span>
        <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </form>
  );
}
