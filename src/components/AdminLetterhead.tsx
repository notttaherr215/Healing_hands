"use client";

// Letterhead details used on every new prescription, and the records activity log.

import { useEffect, useState, type FormEvent } from "react";
import { AdminGate } from "@/lib/admin-auth";
import { RoleGate, errText } from "@/components/AdminRecords";
import { getLetterhead, recentAudit, saveLetterhead, type AuditRow, type Letterhead } from "@/lib/records";

export function AdminLetterhead() {
  return <AdminGate current="settings" idleMinutes={15}>{() => <RoleGate>{() => <Settings />}</RoleGate>}</AdminGate>;
}

const fields: { k: keyof Letterhead; label: string; max: number; hint?: string }[] = [
  { k: "doctor_name", label: "Doctor's name", max: 80 },
  { k: "qualifications", label: "Qualifications", max: 200 },
  { k: "title_line", label: "Title", max: 120 },
  { k: "reg_no", label: "Registration number", max: 40, hint: "Required on prescriptions by NMC rules. Printed only on prescriptions, never on the website." },
  { k: "reg_council", label: "Registered with", max: 80 },
  { k: "clinic_name", label: "Clinic name", max: 80 },
  { k: "address", label: "Address", max: 200 },
  { k: "phone", label: "Phone", max: 60 },
  { k: "email", label: "Email", max: 80 },
  { k: "website", label: "Website", max: 80 },
  { k: "hours", label: "Hours", max: 120 },
  { k: "footer_note", label: "Footer note", max: 200 },
];

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const tableName: Record<string, string> = { patients: "Patient", visits: "Visit note", prescriptions: "Prescription", clinic_letterhead: "Letterhead" };

function Settings() {
  const [lh, setLh] = useState<Letterhead | null>(null);
  const [audit, setAudit] = useState<AuditRow[] | null>(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getLetterhead().then(setLh, (e) => setError(errText(e)));
    recentAudit().then(setAudit, () => setAudit([]));
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const next: Partial<Letterhead> = {};
    for (const { k } of fields) {
      const v = String(f.get(k) ?? "").trim();
      (next as Record<string, string | null>)[k] = k === "reg_no" ? (v || null) : v;
    }
    const missing = fields.find(({ k }) => k !== "reg_no" && !next[k]);
    if (missing) return setError(`${missing.label} can't be empty.`);
    setBusy(true);
    try {
      setLh(await saveLetterhead(next));
      setError("");
      setMsg("Saved. New prescriptions will use these details; issued ones keep what was printed.");
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  }

  if (error && !lh) return <p className="err" role="alert">{error}</p>;
  if (!lh) return <p className="note">Loading…</p>;

  return (
    <div className="rec">
      {!lh.reg_no && (
        <p className="rec-allergy" role="status">The registration number is not set yet. Prescriptions print a blank line for it until it is added.</p>
      )}
      <form className="form rec-form" onSubmit={submit} onChange={() => setMsg("")}>
        <div className="row">
          {fields.map(({ k, label, max, hint }) => (
            <label key={k}>
              {label}
              <input name={k} defaultValue={lh[k] ?? ""} maxLength={max} required={k !== "reg_no"} />
              {hint && <span className="hint">{hint}</span>}
            </label>
          ))}
        </div>
        {error && <p className="err" role="alert">{error}</p>}
        {msg && <p className="note" role="status">{msg}</p>}
        <div className="btns"><button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save letterhead"}</button></div>
      </form>

      <section style={{ marginTop: 48 }}>
        <h2 className="rec-h">Activity log</h2>
        <p className="note">The last 200 changes to records: who, when and what kind. The log never holds the content itself.</p>
        {audit && audit.length === 0 && <p className="admin-empty">No activity yet.</p>}
        {audit && audit.length > 0 && (
          <table className="rec-table rec-audit">
            <thead><tr><th>When</th><th>What</th><th>Action</th><th>By</th></tr></thead>
            <tbody>
              {audit.map((a) => (
                <tr key={a.id}>
                  <td>{when(a.at)}</td>
                  <td>{tableName[a.tbl] ?? a.tbl}</td>
                  <td>{a.action}</td>
                  <td className="rec-sub">{a.who}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
