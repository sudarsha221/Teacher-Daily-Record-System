import { useEffect, useState, useRef } from "react";
import { Layout } from "@/components/layout";
import { listRecords } from "@/lib/records";
import type { TeachingRecord } from "@/lib/types";
import { Printer } from "lucide-react";

export default function PrintReportPage() {
  const [records, setRecords] = useState<TeachingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRecords()
      .then(setRecords)
      .catch(err => setError(err?.message || "Failed to load records."))
      .finally(() => setLoading(false));
  }, []);

  function handlePrint() {
    window.print();
  }

  const first = records[0];

  return (
    <Layout title="Print Report / ವರದಿ ಮುದ್ರಿಸಿ">
      <div className="max-w-5xl mx-auto space-y-4">
        <div className="no-print flex gap-3">
          <button
            onClick={handlePrint}
            disabled={loading || records.length === 0}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-700 text-white rounded-lg text-sm hover:bg-blue-800 disabled:opacity-60 transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print / ಮುದ್ರಿಸಿ
          </button>
        </div>

        {error && <div className="px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm no-print">{error}</div>}

        {loading ? (
          <div className="bg-white rounded-xl border shadow-sm p-10 text-center text-muted-foreground text-sm no-print">Loading...</div>
        ) : (
          <div ref={printRef} className="bg-white border shadow-sm rounded-xl overflow-hidden print-page">
            <div className="border-b-2 border-gray-800">
              <div className="grid grid-cols-3 text-center">
                <div className="py-3 px-4 border-r border-gray-800">
                  <p className="font-bold text-sm">1st PUC</p>
                  <p className="text-xs text-gray-500">{first?.pu_year === "1st PU" ? "✓" : ""}</p>
                </div>
                <div className="py-3 px-4 border-r border-gray-800">
                  <p className="font-bold text-lg">ಪಠ್ಯ ಯೋಜನೆ</p>
                  <p className="text-sm font-medium text-gray-700">Curriculum / Teaching Plan</p>
                </div>
                <div className="py-3 px-4">
                  <p className="font-bold text-sm">2nd PUC</p>
                  <p className="text-xs text-gray-500">{first?.pu_year === "2nd PU" ? "✓" : ""}</p>
                </div>
              </div>
            </div>

            <div className="p-5 border-b grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div>
                <span className="font-semibold text-gray-600">Academic Year / ಶೈಕ್ಷಣಿಕ ವರ್ಷ: </span>
                <span className="font-medium">{first?.academic_year || "—"}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-600">ಕಾಲೇಜಿನ ಹೆಸರು / College Name: </span>
                <span className="font-medium">{first?.college_name || "—"}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-600">ಉಪನ್ಯಾಸಕರ ಹೆಸರು / Lecturer Name: </span>
                <span className="font-medium">{first?.lecturer_name || "—"}</span>
              </div>
            </div>

            {records.length === 0 ? (
              <div className="p-10 text-center text-gray-500 text-sm">No records available. / ಯಾವುದೇ ದಾಖಲೆಗಳಿಲ್ಲ.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-gray-100 border-b-2 border-gray-800">
                      <th className="px-3 py-2.5 border border-gray-400 text-left font-semibold whitespace-nowrap">ಪರಿಯಡ್ / Period</th>
                      <th className="px-3 py-2.5 border border-gray-400 text-left font-semibold whitespace-nowrap">Date / ದಿನಾಂಕ</th>
                      <th className="px-3 py-2.5 border border-gray-400 text-left font-semibold whitespace-nowrap">Month / ತಿಂಗಳು</th>
                      <th className="px-3 py-2.5 border border-gray-400 text-left font-semibold whitespace-nowrap">ಕ್ಲಾಸ್ ಗಂಟೆ / Class Hour</th>
                      <th className="px-3 py-2.5 border border-gray-400 text-left font-semibold">Subject / ವಿಷಯ</th>
                      <th className="px-3 py-2.5 border border-gray-400 text-left font-semibold">ಪೂರ್ಣಗೊಳಿಸಿದ ಪಾಠ / Completed Lesson</th>
                      <th className="px-3 py-2.5 border border-gray-400 text-center font-semibold whitespace-nowrap">ಪೂರ್ಣ? / Completed?</th>
                      <th className="px-3 py-2.5 border border-gray-400 text-left font-semibold">ಕಾರಣ / Reason</th>
                      <th className="px-3 py-2.5 border border-gray-400 text-left font-semibold">Remarks / ಟಿಪ್ಪಣಿ</th>
                      <th className="px-3 py-2.5 border border-gray-400 text-center font-semibold">ಸಹಿ / Signature</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((r, i) => (
                      <tr key={r.id} className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="px-3 py-2 border border-gray-300 text-center font-medium">{i + 1}</td>
                        <td className="px-3 py-2 border border-gray-300 whitespace-nowrap">{r.record_date || "—"}</td>
                        <td className="px-3 py-2 border border-gray-300 whitespace-nowrap">{r.month || "—"}</td>
                        <td className="px-3 py-2 border border-gray-300 text-center">{r.hour || "—"}</td>
                        <td className="px-3 py-2 border border-gray-300">{r.subject || "—"}</td>
                        <td className="px-3 py-2 border border-gray-300">{r.topic || "—"}</td>
                        <td className="px-3 py-2 border border-gray-300 text-center">
                          <span className={`inline-flex px-2 py-0.5 rounded text-xs font-semibold ${r.chapter_completed === "Yes" ? "bg-green-100 text-green-800" : r.chapter_completed === "No" ? "bg-red-100 text-red-800" : "bg-gray-100 text-gray-600"}`}>
                            {r.chapter_completed || "—"}
                          </span>
                        </td>
                        <td className="px-3 py-2 border border-gray-300">{r.reason_not_completed || "—"}</td>
                        <td className="px-3 py-2 border border-gray-300">{r.remarks || "—"}</td>
                        <td className="px-3 py-2 border border-gray-300 text-center">
                          {r.signature_url
                            ? <img src={r.signature_url} alt="Signature" className="h-8 mx-auto object-contain" />
                            : <span className="text-gray-400">—</span>
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
