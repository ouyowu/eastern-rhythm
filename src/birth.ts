// Birth details from the form (query string or form data) → engine input. Shared by the result page and the
// subscribe action, so both accept exactly the same data.
import { z } from "zod";
import { CITIES } from "@/engine/cities";
import type { StoredBirth } from "@/subscribe/store";

const Form = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/).optional().or(z.literal("").transform(() => undefined)),
  unknownTime: z.literal("on").optional(),
  city: z.enum(CITIES.map((c) => c.id) as [string, ...string[]]),
  gender: z.enum(["male", "female"]),
});

export type BirthError = "errInvalid" | "errNoTime" | "errRange";

export function parseBirth(fields: Record<string, unknown>): { birth: StoredBirth } | { error: BirthError } {
  const q = Form.safeParse(fields);
  if (!q.success) return { error: "errInvalid" };
  const { date, time, unknownTime, city, gender } = q.data;
  if (!unknownTime && !time) return { error: "errNoTime" };
  const [year, month, day] = date.split("-").map(Number);
  if (year < 1901 || year > 2099) return { error: "errRange" };
  const c = CITIES.find((x) => x.id === city)!;
  const [hour, minute] = (time ?? "12:00").split(":").map(Number);
  return {
    birth: {
      date: { year, month, day },
      time: unknownTime ? null : { hour, minute },
      timeZone: c.timeZone,
      longitude: c.longitude,
      gender,
      cityId: c.id,
    },
  };
}
