"use client";

// One prescription on the clinic letterhead, laid out for A4/A5 printing or "Save as PDF".
// An issued prescription is printed from the snapshot the database took when it was issued, so a later
// change to the letterhead or the patient's details never alters a prescription already given.

import { useEffect, useState } from "react";
import { AdminGate } from "@/lib/admin-auth";
import { Logo } from "@/components/Art";
import { RoleGate, errText } from "@/components/AdminRecords";
import { ageOf, fmtDate, getLetterhead, getPatient, getPrescription, type Letterhead, type Prescription, type RxSnapshot } from "@/lib/records";

export function RxPrint() {
  return <AdminGate current="patients" idleMinutes={15}>{() => <RoleGate>{() => <Sheet />}</RoleGate>}</AdminGate>;
}

function Sheet() {
  const [rx, setRx] = useState<Prescription | null>(null);
  const [snap, setSnap] = useState<RxSnapshot | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id") || "";
    if (!/^[0-9a-f-]{36}$/i.test(id)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError("No prescription was chosen. Open one from a patient's file.");
      return;
    }
    (async () => {
      const r = await getPrescription(id);
      if (!r) throw new Error("missing");
      let s = r.snapshot;
      if (!s) {
        const [p, l] = await Promise.all([getPatient(r.patient_id), getLetterhead()]);
        s = {
          letterhead: l as Letterhead,
          patient: { patient_no: p.patient_no, full_name: p.full_name, sex: p.sex, age: ageOf(p), phone: p.phone, guardian_name: p.guardian_name, address: p.address, allergies: p.allergies },
        };
      }
      setRx(r);
      setSnap(s);
      document.title = `${r.rx_no} | Prescription`;
    })().catch((err) => setError(err instanceof Error && err.message === "missing" ? "That prescription wasn't found." : errText(err)));
  }, []);

  if (error) return <p className="err" role="alert">{error}</p>;
  if (!rx || !snap) return <p className="note">Loading…</p>;
  const l = snap.letterhead;
  const p = snap.patient;
  const dated = rx.issued_at || rx.created_at;
  const notFinal = rx.status !== "issued";

  return (
    <div>
      <div className="rx-toolbar">
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>Print or save as PDF</button>
        <span className="note">
          {rx.status === "draft" && "Draft: not valid until Dr Adnan issues it. "}
          {rx.status === "void" && "Void: do not give this to the patient. "}
          {!l.reg_no && "The registration number is not set yet: add it under Letterhead. "}
          In the print dialog choose A4, margins “Default”, and turn off headers and footers.
        </span>
      </div>

      <article className={`rx-sheet${notFinal ? " rx-notfinal" : ""}`} data-mark={rx.status === "void" ? "VOID" : rx.status === "draft" ? "DRAFT" : undefined}>
        <header className="rx-lh">
          <div className="rx-brand">
            <Logo size={58} />
            <div>
              <p className="rx-clinic">{l.clinic_name}</p>
              <p className="rx-tag">Understanding Minds. Nurturing Potential. Transforming Lives.</p>
            </div>
          </div>
          <div className="rx-doc">
            <p className="rx-dname">{l.doctor_name}</p>
            <p>{l.qualifications}</p>
            <p>{l.title_line}</p>
            <p>Reg. No. {l.reg_no || "____________"}{l.reg_no ? ` (${l.reg_council})` : ""}</p>
          </div>
        </header>
        <div className="rx-rule" aria-hidden="true" />

        <section className="rx-pt">
          <p><b>Name:</b> {p.full_name}</p>
          <p><b>Age / Sex:</b> {[p.age != null ? `${p.age} y` : "", p.sex !== "Not stated" ? p.sex : ""].filter(Boolean).join(" / ") || "–"}</p>
          <p><b>Date:</b> {fmtDate(dated)}</p>
          <p><b>Patient ID:</b> {p.patient_no}</p>
          {p.guardian_name && <p><b>Parent / guardian:</b> {p.guardian_name}</p>}
          <p><b>Rx No.:</b> {rx.rx_no}</p>
          {rx.consult_mode !== "In person" && <p><b>Consultation:</b> {rx.consult_mode} (teleconsultation)</p>}
          {p.allergies && <p className="rx-wide"><b>Allergies:</b> {p.allergies}</p>}
          {rx.diagnosis && <p className="rx-wide"><b>Diagnosis:</b> {rx.diagnosis}</p>}
        </section>

        <section className="rx-body">
          <p className="rx-symbol" aria-label="Prescription">℞</p>
          {rx.items.length > 0 && (
            <table className="rx-meds">
              <thead>
                <tr><th>#</th><th>Medicine</th><th>Dose</th><th>When</th><th>Duration</th></tr>
              </thead>
              <tbody>
                {rx.items.map((it, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>
                      <b>{it.name.toUpperCase()}</b>{it.strength ? ` ${it.strength}` : ""}
                      {it.notes && <span className="rx-note">{it.notes}</span>}
                    </td>
                    <td>{it.dose}</td>
                    <td>{it.when}</td>
                    <td>{it.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {rx.investigations && (<><h3>Investigations</h3><p className="rx-pre">{rx.investigations}</p></>)}
          {rx.advice && (<><h3>Advice</h3><p className="rx-pre">{rx.advice}</p></>)}
          {rx.follow_up && <p><b>Follow-up:</b> {fmtDate(rx.follow_up)}</p>}
        </section>

        <section className="rx-sign">
          <div className="rx-sigline" />
          <p className="rx-dname">{l.doctor_name}</p>
          <p>{l.qualifications}</p>
          <p>Reg. No. {l.reg_no || "____________"}</p>
        </section>

        <footer className="rx-foot">
          <p>{l.address}</p>
          <p>{[l.phone, l.email, l.website].filter(Boolean).join("  ·  ")}{l.hours ? `  ·  ${l.hours}` : ""}</p>
          <p className="rx-small">
            Confidential. Valid only with the doctor&apos;s signature. {l.footer_note}
          </p>
          {rx.status === "void" && rx.void_reason && <p className="rx-small">Voided: {rx.void_reason}</p>}
        </footer>
      </article>
    </div>
  );
}
