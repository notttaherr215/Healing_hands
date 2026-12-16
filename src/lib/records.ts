// Patient records and prescriptions for the doctor's area of /admin/. Plain fetch to Supabase (Mumbai)
// through adminFetch, which adds the staff member's sign-in. Row-level security in
// supabase/records.sql decides what each person can do; this file only shapes the calls.
// Nothing here is ever logged: error messages shown on screen never include record content.

import { adminFetch } from "@/lib/admin-auth";

export type Role = "doctor" | "admin";
export const sexes = ["Female", "Male", "Other", "Not stated"] as const;
export const modes = ["In person", "Video", "Phone"] as const;

export type Patient = {
  id: string;
  patient_no: string;
  full_name: string;
  sex: (typeof sexes)[number];
  dob: string | null;
  age_years: number | null;
  phone: string | null;
  guardian_name: string | null;
  address: string | null;
  language: string | null;
  allergies: string | null;
  booking_ref: string | null;
  archived: boolean;
  created_at: string;
  updated_at: string | null;
};
export type PatientInput = Omit<Patient, "id" | "patient_no" | "archived" | "created_at" | "updated_at">;

export type Visit = {
  id: string;
  patient_id: string;
  seen_on: string;
  place: string | null;
  mode: (typeof modes)[number];
  complaints: string | null;
  findings: string | null;
  diagnosis: string | null;
  plan: string | null;
  next_review: string | null;
  created_at: string;
};
export type VisitInput = Omit<Visit, "id" | "created_at">;

export type RxItem = { name: string; strength: string; dose: string; when: string; duration: string; notes: string };
export type RxStatus = "draft" | "issued" | "void";
export type Letterhead = {
  doctor_name: string;
  qualifications: string;
  title_line: string;
  reg_no: string | null;
  reg_council: string;
  clinic_name: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  hours: string;
  footer_note: string;
};
export type RxSnapshot = {
  letterhead: Letterhead;
  patient: { patient_no: string; full_name: string; sex: string; age: number | null; phone: string | null; guardian_name: string | null; address: string | null; allergies: string | null };
};
export type Prescription = {
  id: string;
  rx_no: string;
  patient_id: string;
  visit_id: string | null;
  status: RxStatus;
  consult_mode: (typeof modes)[number];
  diagnosis: string | null;
  items: RxItem[];
  investigations: string | null;
  advice: string | null;
  follow_up: string | null;
  issued_at: string | null;
  snapshot: RxSnapshot | null;
  void_reason: string | null;
  created_at: string;
};
export type RxInput = Pick<Prescription, "patient_id" | "visit_id" | "consult_mode" | "diagnosis" | "items" | "investigations" | "advice" | "follow_up">;

export class RecordsError extends Error {
  constructor(public code: "auth" | "forbidden" | "invalid" | "network" | "unknown", message: string = code) {
    super(message);
  }
}

// Messages the database raises on purpose (supabase/records.sql) are safe to show as they are.
const known = [
  "only the doctor can issue a prescription",
  "only the doctor can void a prescription",
  "an issued prescription cannot be edited",
  "a voided prescription cannot be changed",
  "add at least one medicine or some advice before issuing",
];

async function req<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await adminFetch(path, { cache: "no-store", ...init });
  } catch (err) {
    if (err instanceof Error && /auth|401|expired|signed/i.test(err.message)) throw new RecordsError("auth");
    throw new RecordsError("network");
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string; code?: string };
    const msg = String(body.message || "");
    const hit = known.find((k) => msg.includes(k));
    if (hit) throw new RecordsError("invalid", hit[0].toUpperCase() + hit.slice(1) + ".");
    if (res.status === 401) throw new RecordsError("auth");
    if (res.status === 403 || body.code === "42501") throw new RecordsError("forbidden");
    if (res.status === 400 || body.code === "23514" || body.code === "22007" || body.code === "22P02") throw new RecordsError("invalid");
    throw new RecordsError("unknown");
  }
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

const json = (body: unknown, extra: Record<string, string> = {}): RequestInit => ({
  body: JSON.stringify(body),
  headers: { "Content-Type": "application/json", Prefer: "return=representation", ...extra },
});
const one = <T,>(rows: T[]) => rows[0];
const eq = (v: string) => `eq.${encodeURIComponent(v)}`;

/** The signed-in person's role, or null if they aren't allowed to see records. */
export async function myRole(): Promise<Role | null> {
  const r = await req<string | null>("/rest/v1/rpc/clinic_role", { method: "POST", ...json({}) });
  return r === "doctor" || r === "admin" ? r : null;
}

// ---------------------------------------------------------------- patients

export const listPatients = () =>
  req<Patient[]>("/rest/v1/patients?select=*&order=full_name.asc&limit=2000");

export const getPatient = (id: string) =>
  req<Patient[]>(`/rest/v1/patients?id=${eq(id)}&select=*`).then(one);

export const addPatient = (p: PatientInput) =>
  req<Patient[]>("/rest/v1/patients?select=*", { method: "POST", ...json(p) }).then(one);

export const updatePatient = (id: string, p: Partial<PatientInput> & { archived?: boolean }) =>
  req<Patient[]>(`/rest/v1/patients?id=${eq(id)}&select=*`, { method: "PATCH", ...json(p) }).then(one);

// ---------------------------------------------------------------- visits

export const listVisits = (patientId: string) =>
  req<Visit[]>(`/rest/v1/visits?patient_id=${eq(patientId)}&select=*&order=seen_on.desc,created_at.desc`);

export const addVisit = (v: VisitInput) =>
  req<Visit[]>("/rest/v1/visits?select=*", { method: "POST", ...json(v) }).then(one);

export const updateVisit = (id: string, v: Partial<VisitInput>) => {
  const { patient_id: _ignored, ...rest } = v;
  void _ignored;
  return req<Visit[]>(`/rest/v1/visits?id=${eq(id)}&select=*`, { method: "PATCH", ...json(rest) }).then(one);
};

/** Follow-ups due between two dates (inclusive), across all patients, from visits and prescriptions. */
export async function dueReviews(from: string, to: string) {
  const [v, r] = await Promise.all([
    req<{ patient_id: string; next_review: string }[]>(
      `/rest/v1/visits?select=patient_id,next_review&next_review=gte.${from}&next_review=lte.${to}&order=next_review.asc&limit=500`),
    req<{ patient_id: string; follow_up: string }[]>(
      `/rest/v1/prescriptions?select=patient_id,follow_up&status=eq.issued&follow_up=gte.${from}&follow_up=lte.${to}&order=follow_up.asc&limit=500`),
  ]);
  const due = new Map<string, string>();
  for (const x of [...v.map((a) => [a.patient_id, a.next_review]), ...r.map((a) => [a.patient_id, a.follow_up])]) {
    const [id, d] = x;
    if (!due.has(id) || d < due.get(id)!) due.set(id, d);
  }
  return [...due.entries()].map(([patient_id, date]) => ({ patient_id, date })).sort((a, b) => a.date.localeCompare(b.date));
}

export const visitsOn = (date: string) =>
  req<{ id: string; patient_id: string }[]>(`/rest/v1/visits?select=id,patient_id&seen_on=eq.${date}`);

// ---------------------------------------------------------------- prescriptions

export const listPrescriptions = (patientId: string) =>
  req<Prescription[]>(`/rest/v1/prescriptions?patient_id=${eq(patientId)}&select=*&order=created_at.desc`);

export const getPrescription = (id: string) =>
  req<Prescription[]>(`/rest/v1/prescriptions?id=${eq(id)}&select=*`).then(one);

export const addPrescription = (r: RxInput) =>
  req<Prescription[]>("/rest/v1/prescriptions?select=*", { method: "POST", ...json(r) }).then(one);

export const saveDraft = (id: string, r: Partial<RxInput>) => {
  const { patient_id: _ignored, ...rest } = r;
  void _ignored;
  return req<Prescription[]>(`/rest/v1/prescriptions?id=${eq(id)}&select=*`, { method: "PATCH", ...json(rest) }).then(one);
};

export const issuePrescription = (id: string) =>
  req<Prescription[]>(`/rest/v1/prescriptions?id=${eq(id)}&select=*`, { method: "PATCH", ...json({ status: "issued" }) }).then(one);

export const voidPrescription = (id: string, reason: string) =>
  req<Prescription[]>(`/rest/v1/prescriptions?id=${eq(id)}&select=*`, { method: "PATCH", ...json({ status: "void", void_reason: reason }) }).then(one);

// ---------------------------------------------------------------- letterhead and audit

export const getLetterhead = () => req<Letterhead[]>("/rest/v1/clinic_letterhead?id=eq.1&select=*").then(one);

export const saveLetterhead = (l: Partial<Letterhead>) =>
  req<Letterhead[]>("/rest/v1/clinic_letterhead?id=eq.1&select=*", { method: "PATCH", ...json(l) }).then(one);

export type AuditRow = { id: number; at: string; who: string; tbl: string; row_id: string; action: string };
export const recentAudit = () => req<AuditRow[]>("/rest/v1/rpc/records_activity", { method: "POST", ...json({}) });

// ---------------------------------------------------------------- booking requests (to start a patient file)

export type BookingPick = { ref: string; name: string; phone: string; language: string; for_whom: string; status: string; created_at: string };
export const recentBookings = () =>
  req<BookingPick[]>("/rest/v1/booking_requests?select=ref,name,phone,language,for_whom,status,created_at&order=created_at.desc&limit=100");

// ---------------------------------------------------------------- helpers

/** Today in Mumbai as YYYY-MM-DD. */
export function todayIST(offsetDays = 0): string {
  const d = new Date(Date.now() + 5.5 * 3600_000 + offsetDays * 86400_000);
  return d.toISOString().slice(0, 10);
}

export function ageOf(p: Pick<Patient, "dob" | "age_years">): number | null {
  if (p.dob) {
    const [y, m, d] = p.dob.split("-").map(Number);
    const [ty, tm, td] = todayIST().split("-").map(Number);
    return ty - y - (tm < m || (tm === m && td < d) ? 1 : 0);
  }
  return p.age_years;
}

export const fmtDate = (iso: string | null) =>
  iso ? new Date(iso.length === 10 ? iso + "T00:00:00+05:30" : iso).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" }) : "";

export const blankItem = (): RxItem => ({ name: "", strength: "", dose: "", when: "", duration: "", notes: "" });

/** Same rules as the database, checked before sending so the form can point at the field. */
export function checkPatient(p: PatientInput): string | null {
  if (!p.full_name.trim()) return "Please enter the patient's name.";
  if (p.full_name.trim().length > 100) return "The name is too long (100 characters at most).";
  if (p.phone && !/^\+?[0-9][0-9 ()-]{7,19}$/.test(p.phone.trim())) return "That phone number doesn't look right. Use digits, spaces, +, - or brackets.";
  if (p.dob && (p.dob < "1900-01-01" || p.dob > todayIST())) return "The date of birth can't be in the future.";
  if (p.age_years != null && (p.age_years < 0 || p.age_years > 120 || !Number.isInteger(p.age_years))) return "Age should be a whole number from 0 to 120.";
  if (p.booking_ref && !/^HH-[A-Z0-9]{5}$/.test(p.booking_ref)) return "A booking reference looks like HH-4K7PZ.";
  return null;
}

export function checkItems(items: RxItem[]): string | null {
  if (items.length > 25) return "A prescription can hold 25 medicines at most.";
  for (const [i, it] of items.entries()) {
    if (!it.name.trim()) return `Medicine ${i + 1} needs a name, or remove that row.`;
    if (it.name.length > 120) return `Medicine ${i + 1}: the name is too long.`;
    if (it.strength.length > 60 || it.dose.length > 80 || it.when.length > 60 || it.duration.length > 60 || it.notes.length > 200)
      return `Medicine ${i + 1}: one of the fields is too long.`;
  }
  return null;
}
