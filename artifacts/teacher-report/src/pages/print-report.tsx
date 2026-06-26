import { useEffect, useState } from "react";
import { Layout } from "@/components/layout";
import { listRecords } from "@/lib/records";
import type { TeachingRecord } from "@/lib/types";
import { Printer } from "lucide-react";

function formatDate(d: string | null | undefined) {
  if (!d) return "—";
  const parts = d.split("-");
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return d;
}

export default function PrintReportPage() {
  const [records, setRecords] = useState<TeachingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    listRecords()
      .then(setRecords)
      .catch(err => setError(err?.message || "Failed to load records."))
      .finally(() => setLoading(false));
  }, []);

  const first = records[0];

  return (
    <Layout title="Print Report / ವರದಿ ಮುದ್ರಿಸಿ">
      {/* Screen-only controls */}
      <div className="no-print max-w-5xl mx-auto mb-4 flex gap-3 items-center">
        <button
          onClick={() => window.print()}
          disabled={loading || records.length === 0}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-700 text-white rounded-lg text-sm hover:bg-blue-800 disabled:opacity-60 transition-colors"
        >
          <Printer className="w-4 h-4" />
          Print / ಮುದ್ರಿಸಿ
        </button>
        {records.length > 0 && (
          <span className="text-sm text-gray-500">{records.length} record{records.length !== 1 ? "s" : ""} loaded</span>
        )}
      </div>

      {error && (
        <div className="no-print max-w-5xl mx-auto px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="no-print max-w-5xl mx-auto bg-white rounded-xl border shadow-sm p-10 text-center text-gray-500 text-sm">
          Loading records...
        </div>
      ) : (
        /* ── A4 Print Page ── */
        <div className="print-page">

          {/* ── TOP HEADER ── */}
          <div className="print-header">
            <table className="header-table">
              <tbody>
                <tr>
                  <td className="header-puc">
                    <span className="puc-label">1st PUC</span>
                    {first?.pu_year === "1st PU" && <span className="puc-tick">✓</span>}
                  </td>
                  <td className="header-title">
                    <div className="title-kannada">ಪಠ್ಯ ಯೋಜನೆ</div>
                    <div className="title-english">Curriculum Plan</div>
                  </td>
                  <td className="header-puc">
                    <span className="puc-label">2nd PUC</span>
                    {first?.pu_year === "2nd PU" && <span className="puc-tick">✓</span>}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* ── INFO SECTION ── */}
          <div className="info-section">
            <div className="info-row">
              <span className="info-label">Academic Year / ಶೈಕ್ಷಣಿಕ ವರ್ಷ</span>
              <span className="info-colon">:</span>
              <span className="info-value">{first?.academic_year || "—"}</span>
            </div>
            <div className="info-row">
              <span className="info-label">ಕಾಲೇಜಿನ ಹೆಸರು / College Name</span>
              <span className="info-colon">:</span>
              <span className="info-value">{first?.college_name || "—"}</span>
            </div>
            <div className="info-row">
              <span className="info-label">ಉಪನ್ಯಾಸಕರ ಹೆಸರು / Lecturer Name</span>
              <span className="info-colon">:</span>
              <span className="info-value">{first?.lecturer_name || "—"}</span>
            </div>
          </div>

          {/* ── MAIN TABLE ── */}
          {records.length === 0 ? (
            <p className="no-print" style={{ textAlign: "center", color: "#666", padding: "20px" }}>
              No records available. / ಯಾವುದೇ ದಾಖಲೆಗಳಿಲ್ಲ.
            </p>
          ) : (
            <table className="report-table">
              <thead>
                <tr>
                  <th className="col-sl">Sl<br />No</th>
                  <th className="col-date">Date /<br />ದಿನಾಂಕ</th>
                  <th className="col-month">Month /<br />ತಿಂಗಳು</th>
                  <th className="col-hour">Class Hour /<br />ಕ್ಲಾಸ್ ಗಂಟೆ</th>
                  <th className="col-subject">Subject /<br />ವಿಷಯ</th>
                  <th className="col-lesson">Completed Lesson<br />(Chapter / Topic)</th>
                  <th className="col-completed">Completed?<br />(Yes / No)</th>
                  <th className="col-reason">Reason for<br />Incomplete Lesson</th>
                  <th className="col-sig">Signature</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r, i) => (
                  <tr key={r.id}>
                    <td className="col-sl td-center">{i + 1}</td>
                    <td className="col-date td-center">{formatDate(r.record_date)}</td>
                    <td className="col-month td-center">{r.month || "—"}</td>
                    <td className="col-hour td-center">{r.hour || "—"}</td>
                    <td className="col-subject">{r.subject || "—"}</td>
                    <td className="col-lesson">{r.topic || "—"}</td>
                    <td className="col-completed td-center">{r.chapter_completed || "—"}</td>
                    <td className="col-reason">{r.reason_not_completed || "—"}</td>
                    <td className="col-sig td-center">
                      {r.signature_url
                        ? <img src={r.signature_url} alt="sig" className="sig-img" />
                        : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </Layout>
  );
}
