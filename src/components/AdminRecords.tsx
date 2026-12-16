"use client";

// The doctor's area: patient list, patient file (details, visit notes, prescriptions) and the
// prescription writer. Everything loads only after sign-in; supabase/records.sql decides who sees what.

import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { AdminGate } from "@/lib/admin-auth";
import {
  RecordsError, addPatient, addPrescription, addVisit, ageOf, blankItem, checkItems, checkPatient, dueReviews, fmtDate,
  issuePrescription, listPatients, listPrescriptions, listVisits, modes, myRole, recentBookings, saveDraft, sexes, todayIST,
  updatePatient, updateVisit, visitsOn, voidPrescription,
  type BookingPick, type Patient, type PatientInput, type Prescription, type Role, type RxItem, type Visit, type VisitInput,
} from "@/lib/records";
import { commonMedicines, doseHints, durationHints, whenHints } from "@/content/medicines";

export function errText(err: unknown): string {
  if (err instanceof RecordsError) {
    if (err.code === "auth") return "Your sign-in has expired. Please reload the page and sign in again.";
    if (err.code === "forbidden") return "Your account isn't allowed to do that.";
    if (err.code === "network") return "Couldn't reach the server. Check the connection and try again.";
    if (err.code === "invalid") return err.message !== "invalid" ? err.message : "Some details weren't accepted. Please check the form.";
  }
  return "Something went wrong. Please try again.";
}

/** Reads the signed-in person's role; shows a notice when they can't see records. */
export function useRole(): { role: Role | null; ready: boolean; error: string } {
  const [state, set] = useState<{ role: Role | null; ready: boolean; error: string }>({ role: null, ready: false, error: "" });
  useEffect(() => {
    myRole().then((role) => set({ role, ready: true, error: "" }), (err) => set({ role: null, ready: true, error: errText(err) }));
  }, []);
  return state;
}

export function RoleGate({ children }: { children: (role: Role) => ReactNode }) {
  const { role, ready, error } = useRole();
  if (!ready) return <p className="note">Loading…</p>;
  if (error) return <p className="err" role="alert">{error}</p>;
  if (!role) {
    return (
      <p className="note">
        Your account can see appointment requests but not patient records. Patient records are limited to the doctor and
        people the doctor adds (see docs/RECORDS.md).
      </p>
    );
  }
  return <>{children(role)}</>;
}

export function AdminRecords() {
  return <AdminGate current="patients" idleMinutes={15}>{() => <RoleGate>{(role) => <Records role={role} />}</RoleGate>}</AdminGate>;
}

// ---------------------------------------------------------------- page state in the address bar

type View = { kind: "list" } | { kind: "new" } | { kind: "patient"; id: string };

function readView(): View {
  const q = new URLSearchParams(window.location.search);
  const p = q.get("p");
  if (p && /^[0-9a-f-]{36}$/i.test(p)) return { kind: "patient", id: p };
  if (q.has("new")) return { kind: "new" };
  return { kind: "list" };
}
function viewUrl(v: View) {
  return v.kind === "patient" ? `?p=${v.id}` : v.kind === "new" ? "?new=1" : window.location.pathname;
}

function Records({ role }: { role: Role }) {
  const [view, setView] = useState<View>({ kind: "list" });
  const [patients, setPatients] = useState<Patient[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setPatients(await listPatients());
      setError("");
    } catch (err) {
      setError(errText(err));
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setView(readView());
    void load();
    const onPop = () => setView(readView());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [load]);

  const go = (v: View) => {
    history.pushState(null, "", viewUrl(v));
    setView(v);
    window.scrollTo({ top: 0 });
  };

  const saved = (p: Patient) => {
    setPatients((ps) => {
      const rest = (ps || []).filter((x) => x.id !== p.id);
      return [...rest, p].sort((a, b) => a.full_name.localeCompare(b.full_name));
    });
  };

  if (error && !patients) return <p className="err" role="alert">{error}</p>;
  if (!patients) return <p className="note">Loading patients…</p>;

  if (view.kind === "new") {
    return (
      <div className="rec">
        <button type="button" className="rec-back" onClick={() => go({ kind: "list" })}>← All patients</button>
        <h2 className="rec-h">New patient</h2>
        <PatientForm
          patients={patients}
          onSaved={(p) => { saved(p); go({ kind: "patient", id: p.id }); }}
          onCancel={() => go({ kind: "list" })}
        />
      </div>
    );
  }

  if (view.kind === "patient") {
    const p = patients.find((x) => x.id === view.id);
    if (!p) {
      return (
        <div className="rec">
          <button type="button" className="rec-back" onClick={() => go({ kind: "list" })}>← All patients</button>
          <p className="note">That patient file wasn&apos;t found.</p>
        </div>
      );
    }
    return <PatientFile key={p.id} role={role} patient={p} onSaved={saved} onBack={() => go({ kind: "list" })} />;
  }

  return <PatientList role={role} patients={patients} open={(id) => go({ kind: "patient", id })} add={() => go({ kind: "new" })} />;
}

// ---------------------------------------------------------------- list and dashboard

function PatientList({ role, patients, open, add }: { role: Role; patients: Patient[]; open: (id: string) => void; add: () => void }) {
  const [q, setQ] = useState("");
  const [archived, setArchived] = useState(false);
  const [due, setDue] = useState<{ patient_id: string; date: string }[] | null>(null);
  const [today, setToday] = useState<number | null>(null);

  useEffect(() => {
    dueReviews(todayIST(-30), todayIST(7)).then(setDue, () => setDue([]));
    visitsOn(todayIST()).then((v) => setToday(new Set(v.map((x) => x.patient_id)).size), () => setToday(null));
  }, []);

  const byId = useMemo(() => new Map(patients.map((p) => [p.id, p])), [patients]);
  const needle = q.trim().toLowerCase();
  const digits = needle.replace(/\D/g, "");
  const shown = patients.filter((p) =>
    (archived || !p.archived) &&
    (!needle ||
      p.full_name.toLowerCase().includes(needle) ||
      p.patient_no.toLowerCase().includes(needle) ||
      (digits.length >= 3 && (p.phone || "").replace(/\D/g, "").includes(digits))));
  const active = patients.filter((p) => !p.archived).length;
  const t = todayIST();
  const overdue = due?.filter((d) => d.date < t && byId.get(d.patient_id) && !byId.get(d.patient_id)!.archived) ?? [];
  const upcoming = due?.filter((d) => d.date >= t && byId.get(d.patient_id) && !byId.get(d.patient_id)!.archived) ?? [];

  return (
    <div className="rec">
      <div className="rec-stats">
        <div><b>{active}</b><span>patients</span></div>
        <div><b>{today ?? "–"}</b><span>seen today</span></div>
        <div><b>{due ? upcoming.length : "–"}</b><span>reviews in the next 7 days</span></div>
        <div className={overdue.length ? "warn" : ""}><b>{due ? overdue.length : "–"}</b><span>reviews overdue (last 30 days)</span></div>
      </div>

      {(overdue.length > 0 || upcoming.length > 0) && (
        <section className="rec-card">
          <h2 className="rec-h">Reviews due</h2>
          <ul className="rec-due">
            {[...overdue, ...upcoming].map((d) => {
              const p = byId.get(d.patient_id)!;
              return (
                <li key={d.patient_id}>
                  <button type="button" onClick={() => open(p.id)}>{p.full_name}</button>
                  <span className={d.date < t ? "chip chip-warn" : d.date === t ? "chip chip-ok" : "chip"}>
                    {d.date === t ? "Today" : fmtDate(d.date)}
                  </span>
                  {p.phone && <a href={`tel:${p.phone.replace(/[^\d+]/g, "")}`}>Call</a>}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="admin-bar">
        <label className="rec-search">
          <span className="sr-only">Search patients</span>
          <input type="search" placeholder="Search name, phone or HH-P number" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <div className="admin-tabs">
          <button type="button" aria-pressed={archived} onClick={() => setArchived(!archived)}>Show archived</button>
          <button type="button" className="rec-primary" onClick={add}>+ New patient</button>
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="admin-empty">{patients.length ? "No patient matches that search." : "No patients yet. Add the first one with “New patient”."}</p>
      ) : (
        <table className="rec-table">
          <thead>
            <tr><th>Patient</th><th>Age / sex</th><th>Phone</th><th className="hide-sm">Since</th></tr>
          </thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.id} onClick={() => open(p.id)}>
                <td>
                  <button type="button" className="rec-link" onClick={(e) => { e.stopPropagation(); open(p.id); }}>{p.full_name}</button>
                  <span className="rec-sub">{p.patient_no}{p.archived ? " · archived" : ""}</span>
                </td>
                <td>{[ageOf(p) ?? "", p.sex === "Not stated" ? "" : p.sex[0]].filter(String).join(" ") || "–"}</td>
                <td>{p.phone || "–"}</td>
                <td className="hide-sm">{fmtDate(p.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="note">
        {role === "doctor" ? "You're signed in as the doctor." : "You're signed in as clinic admin: you can prepare records and draft prescriptions; only the doctor can issue them."}
        {" "}Patient records are kept (never auto-deleted) and every change is logged.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------- patient details form

const emptyPatient: PatientInput = {
  full_name: "", sex: "Not stated", dob: null, age_years: null, phone: null, guardian_name: null,
  address: null, language: null, allergies: null, booking_ref: null,
};
const clean = (s: FormDataEntryValue | null) => {
  const v = String(s ?? "").trim();
  return v === "" ? null : v;
};

function PatientForm({ patient, patients, onSaved, onCancel }: {
  patient?: Patient; patients: Patient[]; onSaved: (p: Patient) => void; onCancel: () => void;
}) {
  const [init, setInit] = useState<PatientInput>(patient ? { ...patient } : emptyPatient);
  const [bookings, setBookings] = useState<BookingPick[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    if (!patient) recentBookings().then(setBookings, () => setBookings(null));
  }, [patient]);

  function fromBooking(ref: string) {
    const b = bookings?.find((x) => x.ref === ref);
    if (!b) return;
    setInit({ ...emptyPatient, full_name: b.for_whom === "Myself" ? b.name : "", guardian_name: b.for_whom === "Myself" ? null : b.name,
      phone: b.phone, language: b.language === "Other" ? null : b.language, booking_ref: b.ref });
    setFormKey((k) => k + 1);
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const age = clean(f.get("age_years"));
    const p: PatientInput = {
      full_name: String(f.get("full_name") || "").trim().replace(/\s+/g, " "),
      sex: (f.get("sex") as PatientInput["sex"]) || "Not stated",
      dob: clean(f.get("dob")),
      age_years: age === null ? null : Number(age),
      phone: clean(f.get("phone")),
      guardian_name: clean(f.get("guardian_name")),
      address: clean(f.get("address")),
      language: clean(f.get("language")),
      allergies: clean(f.get("allergies")),
      booking_ref: clean(f.get("booking_ref"))?.toUpperCase() ?? null,
    };
    if (p.dob) p.age_years = null;
    const bad = checkPatient(p);
    if (bad) return setError(bad);
    if (!patient) {
      const digits = (p.phone || "").replace(/\D/g, "").slice(-10);
      const twin = patients.find((x) =>
        x.full_name.toLowerCase() === p.full_name.toLowerCase() || (digits.length === 10 && (x.phone || "").replace(/\D/g, "").endsWith(digits)));
      if (twin && !window.confirm(`${twin.full_name} (${twin.patient_no}) has the same name or phone. Add a new patient anyway?`)) return;
    }
    setBusy(true);
    try {
      onSaved(patient ? await updatePatient(patient.id, p) : await addPatient(p));
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form key={formKey} className="form rec-form" onSubmit={submit} noValidate>
      {!patient && bookings && bookings.length > 0 && (
        <label>
          Start from an appointment request (optional)
          <select defaultValue="" onChange={(e) => fromBooking(e.target.value)}>
            <option value="">Choose a request…</option>
            {bookings.map((b) => (
              <option key={b.ref} value={b.ref}>{b.ref} · {b.name} · {b.phone} · {b.status}</option>
            ))}
          </select>
          <span className="hint">Fills in the name, phone and language. For a child or family member, the person who asked goes in as guardian.</span>
        </label>
      )}
      <div className="row">
        <label>Full name<input name="full_name" required maxLength={100} defaultValue={init.full_name} autoComplete="off" /></label>
        <label>
          Sex
          <select name="sex" defaultValue={init.sex}>{sexes.map((s) => <option key={s}>{s}</option>)}</select>
        </label>
      </div>
      <div className="row">
        <label>Date of birth<input name="dob" type="date" min="1900-01-01" max={todayIST()} defaultValue={init.dob ?? ""} /></label>
        <label>Or age in years<input name="age_years" type="number" min={0} max={120} step={1} inputMode="numeric" defaultValue={init.age_years ?? ""} /></label>
        <label>Phone<input name="phone" type="tel" inputMode="tel" maxLength={20} defaultValue={init.phone ?? ""} autoComplete="off" /></label>
      </div>
      <div className="row">
        <label>Parent or guardian<input name="guardian_name" maxLength={100} defaultValue={init.guardian_name ?? ""} autoComplete="off" /><span className="hint">For children, or anyone with a nominated representative.</span></label>
        <label>Language<input name="language" maxLength={30} list="rec-langs" defaultValue={init.language ?? ""} /></label>
      </div>
      <datalist id="rec-langs">{["English", "Hindi", "Marathi", "Urdu", "Gujarati"].map((l) => <option key={l} value={l} />)}</datalist>
      <label>Address (optional)<textarea name="address" maxLength={300} rows={2} defaultValue={init.address ?? ""} /></label>
      <label>Allergies or drug reactions<input name="allergies" maxLength={500} defaultValue={init.allergies ?? ""} placeholder="None known" /></label>
      <label>Booking reference (optional)<input name="booking_ref" maxLength={8} defaultValue={init.booking_ref ?? ""} placeholder="HH-4K7PZ" /></label>
      {error && <p className="err" role="alert">{error}</p>}
      <div className="btns">
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : patient ? "Save details" : "Add patient"}</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------- patient file

function PatientFile({ role, patient, onSaved, onBack }: { role: Role; patient: Patient; onSaved: (p: Patient) => void; onBack: () => void }) {
  const [tab, setTab] = useState<"visits" | "rx">("visits");
  const [editing, setEditing] = useState(false);
  const [visits, setVisits] = useState<Visit[] | null>(null);
  const [rxs, setRxs] = useState<Prescription[] | null>(null);
  const [error, setError] = useState("");
  const [rxOpen, setRxOpen] = useState<Prescription | "new" | null>(null);

  const reload = useCallback(async () => {
    try {
      const [v, r] = await Promise.all([listVisits(patient.id), listPrescriptions(patient.id)]);
      setVisits(v);
      setRxs(r);
    } catch (err) {
      setError(errText(err));
    }
  }, [patient.id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  const age = ageOf(patient);
  const facts = [patient.patient_no, age != null ? `${age} y` : null, patient.sex !== "Not stated" ? patient.sex : null, patient.language].filter(Boolean);

  async function archive() {
    const to = !patient.archived;
    if (to && !window.confirm(`Archive ${patient.full_name}? The file is kept and can be brought back with "Show archived".`)) return;
    try {
      onSaved(await updatePatient(patient.id, { archived: to }));
    } catch (err) {
      setError(errText(err));
    }
  }

  return (
    <div className="rec">
      <button type="button" className="rec-back" onClick={onBack}>← All patients</button>
      <header className="rec-head">
        <div>
          <h2 className="rec-h" style={{ marginBottom: 4 }}>{patient.full_name}{patient.archived && <span className="chip"> Archived</span>}</h2>
          <p className="rec-sub">{facts.join(" · ")}</p>
          <Allergy text={patient.allergies} />
        </div>
        <div className="admin-tabs">
          {patient.phone && <a className="rec-pill" href={`tel:${patient.phone.replace(/[^\d+]/g, "")}`}>Call {patient.phone}</a>}
          <button type="button" onClick={() => setEditing(!editing)} aria-expanded={editing}>{editing ? "Close details" : "Edit details"}</button>
          <button type="button" onClick={archive}>{patient.archived ? "Restore" : "Archive"}</button>
        </div>
      </header>
      {patient.guardian_name && <p className="note" style={{ marginTop: 0 }}>Parent or guardian: {patient.guardian_name}</p>}
      {editing && (
        <PatientForm patient={patient} patients={[]} onSaved={(p) => { onSaved(p); setEditing(false); }} onCancel={() => setEditing(false)} />
      )}
      {error && <p className="err" role="alert">{error}</p>}

      {rxOpen ? (
        <RxEditor
          role={role}
          patient={patient}
          rx={rxOpen === "new" ? null : rxOpen}
          visits={visits || []}
          onDone={(r) => {
            setRxOpen(null);
            if (r) setRxs((list) => [r, ...(list || []).filter((x) => x.id !== r.id)]);
          }}
        />
      ) : (
        <>
          <div className="admin-bar" style={{ marginTop: 24 }}>
            <div className="admin-tabs" role="group" aria-label="Show">
              <button type="button" aria-pressed={tab === "visits"} onClick={() => setTab("visits")}>Visit notes ({visits?.length ?? "…"})</button>
              <button type="button" aria-pressed={tab === "rx"} onClick={() => setTab("rx")}>Prescriptions ({rxs?.length ?? "…"})</button>
            </div>
            <div className="admin-tabs">
              <button type="button" className="rec-primary" onClick={() => setRxOpen("new")}>+ Write prescription</button>
            </div>
          </div>
          {tab === "visits" ? (
            <Visits patient={patient} visits={visits} onChange={setVisits} />
          ) : (
            <RxList rxs={rxs} open={(r) => setRxOpen(r)} />
          )}
        </>
      )}
    </div>
  );
}

/** Allergies stand out in red, unless the note says there are none. */
function Allergy({ text }: { text: string | null }) {
  if (!text) return null;
  const none = /^(none|nil|no known|nkda|nkfa|not known|no allerg)/i.test(text.trim());
  return <p className={`rec-allergy${none ? " none" : ""}`}>Allergies: {text}</p>;
}

// ---------------------------------------------------------------- visits

function Visits({ patient, visits, onChange }: { patient: Patient; visits: Visit[] | null; onChange: (v: Visit[]) => void }) {
  const [adding, setAdding] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  if (!visits) return <p className="note">Loading…</p>;
  return (
    <div>
      {!adding && <button type="button" className="btn btn-ghost" onClick={() => setAdding(true)}>+ Add visit note</button>}
      {adding && (
        <VisitForm
          patientId={patient.id}
          onSaved={(v) => { onChange([v, ...visits]); setAdding(false); }}
          onCancel={() => setAdding(false)}
        />
      )}
      {visits.length === 0 && !adding && <p className="admin-empty">No visit notes yet.</p>}
      <ol className="rec-visits">
        {visits.map((v) =>
          editId === v.id ? (
            <li key={v.id}>
              <VisitForm
                patientId={patient.id}
                visit={v}
                onSaved={(nv) => { onChange(visits.map((x) => (x.id === nv.id ? nv : x))); setEditId(null); }}
                onCancel={() => setEditId(null)}
              />
            </li>
          ) : (
            <li key={v.id} className="rec-card">
              <header>
                <h3>{fmtDate(v.seen_on)}</h3>
                <span className="rec-sub">{[v.mode, v.place].filter(Boolean).join(" · ")}</span>
                <button type="button" className="rec-link" onClick={() => setEditId(v.id)}>Edit</button>
              </header>
              <dl>
                {v.complaints && (<><dt>Presenting</dt><dd>{v.complaints}</dd></>)}
                {v.findings && (<><dt>Findings / MSE</dt><dd>{v.findings}</dd></>)}
                {v.diagnosis && (<><dt>Diagnosis</dt><dd>{v.diagnosis}</dd></>)}
                {v.plan && (<><dt>Plan</dt><dd>{v.plan}</dd></>)}
                {v.next_review && (<><dt>Next review</dt><dd>{fmtDate(v.next_review)}</dd></>)}
              </dl>
            </li>
          ),
        )}
      </ol>
    </div>
  );
}

function VisitForm({ patientId, visit, onSaved, onCancel }: { patientId: string; visit?: Visit; onSaved: (v: Visit) => void; onCancel: () => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v: VisitInput = {
      patient_id: patientId,
      seen_on: String(f.get("seen_on") || todayIST()),
      place: clean(f.get("place")),
      mode: (f.get("mode") as Visit["mode"]) || "In person",
      complaints: clean(f.get("complaints")),
      findings: clean(f.get("findings")),
      diagnosis: clean(f.get("diagnosis")),
      plan: clean(f.get("plan")),
      next_review: clean(f.get("next_review")),
    };
    if (v.seen_on > todayIST(1)) return setError("The visit date can't be in the future.");
    if (v.next_review && v.next_review < v.seen_on) return setError("The next review should be after the visit date.");
    if (!v.complaints && !v.findings && !v.diagnosis && !v.plan) return setError("Write at least one of the notes.");
    setBusy(true);
    try {
      onSaved(visit ? await updateVisit(visit.id, v) : await addVisit(v));
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="form rec-form" onSubmit={submit} noValidate>
      <div className="row">
        <label>Date seen<input name="seen_on" type="date" required max={todayIST(1)} defaultValue={visit?.seen_on ?? todayIST()} /></label>
        <label>How<select name="mode" defaultValue={visit?.mode ?? "In person"}>{modes.map((m) => <option key={m}>{m}</option>)}</select></label>
        <label>Where<input name="place" maxLength={120} list="rec-places" defaultValue={visit?.place ?? "Healing Hands Clinic, Mazgaon"} /></label>
      </div>
      <datalist id="rec-places">
        {["Healing Hands Clinic, Mazgaon", "K. B. Bhabha Hospital, Bandra", "Unity Diagnostics Centre, Dongri", "Noor Hospital", "ACI Cumballa Hill Hospital", "Conwest Jain Hospital, Girgaon", "Online consultation", "Home visit"].map((p) => <option key={p} value={p} />)}
      </datalist>
      <label>Presenting concerns and history<textarea name="complaints" maxLength={4000} rows={3} defaultValue={visit?.complaints ?? ""} /></label>
      <label>Findings / mental state examination<textarea name="findings" maxLength={4000} rows={3} defaultValue={visit?.findings ?? ""} /></label>
      <div className="row">
        <label>Diagnosis or impression<input name="diagnosis" maxLength={500} defaultValue={visit?.diagnosis ?? ""} /></label>
        <label>Next review<input name="next_review" type="date" min={todayIST(-365)} defaultValue={visit?.next_review ?? ""} /></label>
      </div>
      <label>Plan<textarea name="plan" maxLength={4000} rows={3} defaultValue={visit?.plan ?? ""} /></label>
      {error && <p className="err" role="alert">{error}</p>}
      <div className="btns">
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save visit note"}</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------- prescriptions

const statusLabel = { draft: "Draft", issued: "Issued", void: "Void" } as const;

function RxList({ rxs, open }: { rxs: Prescription[] | null; open: (r: Prescription) => void }) {
  if (!rxs) return <p className="note">Loading…</p>;
  if (rxs.length === 0) return <p className="admin-empty">No prescriptions yet.</p>;
  return (
    <ul className="admin-list">
      {rxs.map((r) => (
        <li key={r.id} className="admin-item">
          <header>
            <h3>{r.rx_no} <span className={`chip chip-${r.status}`}>{statusLabel[r.status]}</span></h3>
            <span className="when">{fmtDate(r.issued_at || r.created_at)}</span>
          </header>
          <p style={{ margin: 0 }}>
            {r.items.length ? r.items.map((i) => i.name).join(", ") : "No medicines"}
            {r.diagnosis ? <span className="rec-sub"> · {r.diagnosis}</span> : null}
          </p>
          {r.status === "void" && r.void_reason && <p className="rec-sub" style={{ margin: 0 }}>Voided: {r.void_reason}</p>}
          <div className="acts">
            <button type="button" onClick={() => open(r)}>{r.status === "draft" ? "Continue" : "Open"}</button>
            <a href={`/admin/prescription/?id=${r.id}`} target="_blank" rel="noopener">Print / PDF</a>
          </div>
        </li>
      ))}
    </ul>
  );
}

function RxEditor({ role, patient, rx, visits, onDone }: {
  role: Role; patient: Patient; rx: Prescription | null; visits: Visit[]; onDone: (r: Prescription | null) => void;
}) {
  const latest = visits[0];
  const [cur, setCur] = useState<Prescription | null>(rx);
  const [mode, setMode] = useState<Prescription["consult_mode"]>(rx?.consult_mode ?? latest?.mode ?? "In person");
  const [diagnosis, setDiagnosis] = useState(rx?.diagnosis ?? latest?.diagnosis ?? "");
  const [items, setItems] = useState<RxItem[]>(rx?.items.length ? rx.items : [blankItem()]);
  const [investigations, setInvestigations] = useState(rx?.investigations ?? "");
  const [advice, setAdvice] = useState(rx?.advice ?? "");
  const [followUp, setFollowUp] = useState(rx?.follow_up ?? latest?.next_review ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const locked = cur ? cur.status !== "draft" : false;

  const setItem = (i: number, k: keyof RxItem, v: string) =>
    setItems((xs) => xs.map((x, j) => (j === i ? { ...x, [k]: k === "name" ? v.toUpperCase() : v } : x)));
  const move = (i: number, d: -1 | 1) =>
    setItems((xs) => {
      const j = i + d;
      if (j < 0 || j >= xs.length) return xs;
      const c = [...xs];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });

  async function save(): Promise<Prescription | null> {
    const filled = items
      .map((x) => ({ name: x.name.trim(), strength: x.strength.trim(), dose: x.dose.trim(), when: x.when.trim(), duration: x.duration.trim(), notes: x.notes.trim() }))
      .filter((x) => x.name || x.strength || x.dose || x.duration || x.notes);
    const bad = checkItems(filled);
    if (bad) { setError(bad); return null; }
    if (followUp && followUp < todayIST()) { setError("The follow-up date is in the past."); return null; }
    const body = {
      patient_id: patient.id,
      visit_id: cur?.visit_id ?? (latest && latest.seen_on === todayIST() ? latest.id : null),
      consult_mode: mode,
      diagnosis: diagnosis.trim() || null,
      items: filled,
      investigations: investigations.trim() || null,
      advice: advice.trim() || null,
      follow_up: followUp || null,
    };
    try {
      const saved = cur ? await saveDraft(cur.id, body) : await addPrescription(body);
      setCur(saved);
      setItems(saved.items.length ? saved.items : [blankItem()]);
      setError("");
      return saved;
    } catch (err) {
      setError(errText(err));
      return null;
    }
  }

  async function act(kind: "save" | "preview" | "issue") {
    // Open the tab first, from the click, so pop-up blockers allow it.
    const tab = kind === "preview" ? window.open("about:blank", "_blank") : null;
    setBusy(kind);
    const saved = await save();
    if (saved && kind === "issue") {
      if (window.confirm(`Issue ${saved.rx_no} for ${patient.full_name}? Once issued it can't be edited, only voided.`)) {
        try {
          const done = await issuePrescription(saved.id);
          setCur(done);
          window.open(`/admin/prescription/?id=${done.id}`, "_blank", "noopener");
        } catch (err) {
          setError(errText(err));
        }
      }
    }
    if (tab) {
      if (saved) tab.location.href = `/admin/prescription/?id=${saved.id}`;
      else tab.close();
    }
    setBusy("");
  }

  async function voidIt() {
    if (!cur) return;
    const reason = cur.status === "draft" ? "Draft discarded" : window.prompt("Why is this prescription being voided? (kept on record)")?.trim();
    if (!reason) return;
    if (cur.status === "draft" && !window.confirm("Discard this draft? It stays on record as void.")) return;
    try {
      const done = await voidPrescription(cur.id, reason);
      onDone(done);
    } catch (err) {
      setError(errText(err));
    }
  }

  function copyFrom(prev: Prescription) {
    setItems(prev.items.map((x) => ({ ...blankItem(), ...x })));
    if (prev.diagnosis && !diagnosis) setDiagnosis(prev.diagnosis);
    if (prev.advice && !advice) setAdvice(prev.advice);
  }

  return (
    <section className="rec-card rx-editor" aria-label="Prescription">
      <header>
        <h3>{cur ? cur.rx_no : "New prescription"} {cur && <span className={`chip chip-${cur.status}`}>{statusLabel[cur.status]}</span>}</h3>
        <span className="rec-sub">{patient.full_name} · {patient.patient_no}</span>
      </header>
      <Allergy text={patient.allergies} />
      {locked ? (
        <p className="note">
          This prescription is {cur!.status === "issued" ? `issued (${fmtDate(cur!.issued_at)}) and can't be edited. To change it, void it and write a new one.` : `void${cur!.void_reason ? `: ${cur!.void_reason}` : ""}.`}
        </p>
      ) : (
        <div className="form rec-form" style={{ marginTop: 12 }}>
          <div className="row">
            <label>Consultation<select value={mode} onChange={(e) => setMode(e.target.value as Prescription["consult_mode"])}>{modes.map((m) => <option key={m}>{m}</option>)}</select></label>
            <label>Diagnosis or impression<input value={diagnosis} maxLength={500} onChange={(e) => setDiagnosis(e.target.value)} /></label>
          </div>
          {mode !== "In person" && (
            <p className="hint rx-tele">
              Teleconsultation: under the Telemedicine Practice Guidelines (2020), medicines in List C (including Schedule X and
              NDPS drugs such as most benzodiazepines) can&apos;t be prescribed by video or phone. Check before issuing.
            </p>
          )}
          <fieldset className="rx-items">
            <legend>Medicines</legend>
            <datalist id="rx-meds">{commonMedicines.map((m) => <option key={m} value={m} />)}</datalist>
            <datalist id="rx-dose">{doseHints.map((m) => <option key={m} value={m} />)}</datalist>
            <datalist id="rx-when">{whenHints.map((m) => <option key={m} value={m} />)}</datalist>
            <datalist id="rx-dur">{durationHints.map((m) => <option key={m} value={m} />)}</datalist>
            {items.map((it, i) => (
              <div className="rx-row" key={i}>
                <span className="rx-n" aria-hidden="true">{i + 1}.</span>
                <label className="rx-name">Medicine (generic name)<input list="rx-meds" value={it.name} maxLength={120} onChange={(e) => setItem(i, "name", e.target.value)} autoComplete="off" /></label>
                <label>Strength<input value={it.strength} maxLength={60} placeholder="e.g. 10 mg" onChange={(e) => setItem(i, "strength", e.target.value)} /></label>
                <label>Dose<input list="rx-dose" value={it.dose} maxLength={80} placeholder="1-0-1" onChange={(e) => setItem(i, "dose", e.target.value)} /></label>
                <label>When<input list="rx-when" value={it.when} maxLength={60} onChange={(e) => setItem(i, "when", e.target.value)} /></label>
                <label>For<input list="rx-dur" value={it.duration} maxLength={60} onChange={(e) => setItem(i, "duration", e.target.value)} /></label>
                <label className="rx-notes">Notes<input value={it.notes} maxLength={200} onChange={(e) => setItem(i, "notes", e.target.value)} /></label>
                <div className="rx-tools">
                  <button type="button" onClick={() => move(i, -1)} aria-label={`Move medicine ${i + 1} up`} disabled={i === 0}>↑</button>
                  <button type="button" onClick={() => move(i, 1)} aria-label={`Move medicine ${i + 1} down`} disabled={i === items.length - 1}>↓</button>
                  <button type="button" onClick={() => setItems((xs) => (xs.length > 1 ? xs.filter((_, j) => j !== i) : [blankItem()]))} aria-label={`Remove medicine ${i + 1}`}>✕</button>
                </div>
              </div>
            ))}
            <div className="btns">
              <button type="button" className="btn btn-ghost" onClick={() => setItems((xs) => [...xs, blankItem()])} disabled={items.length >= 25}>+ Add medicine</button>
              <PreviousRx patientId={patient.id} current={cur?.id} onPick={copyFrom} />
            </div>
          </fieldset>
          <label>Investigations<textarea value={investigations} maxLength={1000} rows={2} onChange={(e) => setInvestigations(e.target.value)} /></label>
          <label>Advice<textarea value={advice} maxLength={2000} rows={3} onChange={(e) => setAdvice(e.target.value)} /></label>
          <label style={{ maxWidth: 260 }}>Follow-up on<input type="date" min={todayIST()} value={followUp} onChange={(e) => setFollowUp(e.target.value)} /></label>
        </div>
      )}
      {error && <p className="err" role="alert">{error}</p>}
      <div className="btns" style={{ marginTop: 18 }}>
        {!locked && (
          <>
            <button type="button" className="btn btn-ghost" onClick={() => act("save")} disabled={!!busy}>{busy === "save" ? "Saving…" : "Save draft"}</button>
            <button type="button" className="btn btn-ghost" onClick={() => act("preview")} disabled={!!busy}>Preview on letterhead</button>
            {role === "doctor" ? (
              <button type="button" className="btn btn-primary" onClick={() => act("issue")} disabled={!!busy}>{busy === "issue" ? "Issuing…" : "Issue and print"}</button>
            ) : (
              <span className="hint" style={{ alignSelf: "center" }}>Saved drafts wait for Dr Adnan to issue them.</span>
            )}
          </>
        )}
        {cur && cur.status === "issued" && <a className="btn btn-primary" href={`/admin/prescription/?id=${cur.id}`} target="_blank" rel="noopener">Print / save as PDF</a>}
        {cur && cur.status !== "void" && (cur.status === "draft" || role === "doctor") && (
          <button type="button" className="btn btn-ghost rx-danger" onClick={voidIt}>{cur.status === "draft" ? "Discard draft" : "Void"}</button>
        )}
        <button type="button" className="btn btn-ghost" onClick={() => onDone(cur)}>Close</button>
      </div>
    </section>
  );
}

function PreviousRx({ patientId, current, onPick }: { patientId: string; current?: string; onPick: (r: Prescription) => void }) {
  const [list, setList] = useState<Prescription[] | null>(null);
  useEffect(() => {
    listPrescriptions(patientId).then((r) => setList(r.filter((x) => x.status === "issued" && x.id !== current)), () => setList([]));
  }, [patientId, current]);
  if (!list || list.length === 0) return null;
  return (
    <label className="rx-repeat">
      <span className="sr-only">Repeat an earlier prescription</span>
      <select value="" onChange={(e) => { const r = list.find((x) => x.id === e.target.value); if (r) onPick(r); }}>
        <option value="">Repeat medicines from…</option>
        {list.map((r) => <option key={r.id} value={r.id}>{r.rx_no} · {fmtDate(r.issued_at)}</option>)}
      </select>
    </label>
  );
}
