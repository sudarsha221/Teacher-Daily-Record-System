import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { listRecords, deleteRecord } from "@/lib/records";
import type { TeachingRecord } from "@/lib/types";
import { Search, PlusCircle, Pencil, Trash2, BookOpen } from "lucide-react";

export default function ViewRecordsPage() {
  const [, navigate] = useLocation();
  const [records, setRecords] = useState<TeachingRecord[]>([]);
  const [filtered, setFiltered] = useState<TeachingRecord[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    listRecords()
      .then(recs => { setRecords(recs); setFiltered(recs); })
      .catch(err => setError(err?.message || "Failed to load records."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const term = search.toLowerCase();
    if (!term) { setFiltered(records); return; }
    setFiltered(records.filter(r =>
      [r.record_date, r.academic_year, r.college_name, r.lecturer_name, r.subject, r.topic, r.chapter_completed, r.remarks]
        .join(" ").toLowerCase().includes(term)
    ));
  }, [search, records]);

  async function handleDelete(id: string) {
    if (!confirm("Delete this record? / ಈ ದಾಖಲೆ ಅಳಿಸಬೇಕೇ?")) return;
    setDeletingId(id);
    try {
      await deleteRecord(id);
      setRecords(prev => prev.filter(r => r.id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete record.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Layout title="View Records / ದಾಖಲೆಗಳನ್ನು ನೋಡಿ">
      <div className="max-w-6xl mx-auto space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search records... / ಹುಡುಕಿ"
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button onClick={() => navigate("/add-record")} className="flex items-center gap-2 px-4 py-2 bg-blue-700 text-white rounded-lg text-sm hover:bg-blue-800 transition-colors">
            <PlusCircle className="w-4 h-4" />
            Add Record
          </button>
        </div>

        {error && <div className="px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

        {loading ? (
          <div className="bg-white rounded-xl border shadow-sm p-10 text-center text-muted-foreground text-sm">Loading records...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl border shadow-sm p-10 text-center">
            <BookOpen className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500 font-medium">{search ? "No matching records found." : "No records yet."}</p>
            {!search && <button onClick={() => navigate("/add-record")} className="mt-3 px-4 py-2 bg-blue-700 text-white rounded-lg text-sm hover:bg-blue-800">Add First Record</button>}
          </div>
        ) : (
          <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b bg-gray-50">
              <p className="text-sm text-gray-500">{filtered.length} record{filtered.length !== 1 ? "s" : ""}</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">Date / ದಿನಾಂಕ</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">Academic Year</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">College / ಕಾಲೇಜು</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Lecturer</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Subject</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Chapter / Topic</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">Completed?</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map(r => (
                    <tr key={r.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{r.record_date}</td>
                      <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{r.academic_year || "—"}</td>
                      <td className="px-4 py-3 text-gray-700 max-w-[140px] truncate">{r.college_name || "—"}</td>
                      <td className="px-4 py-3 text-gray-700 max-w-[120px] truncate">{r.lecturer_name || "—"}</td>
                      <td className="px-4 py-3 text-gray-700">{r.subject || "—"}</td>
                      <td className="px-4 py-3 text-gray-700 max-w-[180px] truncate">{r.topic || "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${r.chapter_completed === "Yes" ? "bg-green-100 text-green-700" : r.chapter_completed === "No" ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-500"}`}>
                          {r.chapter_completed || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => navigate(`/add-record?id=${r.id}`)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors" title="Edit">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDelete(r.id)} disabled={deletingId === r.id} className="p-1.5 text-red-500 hover:bg-red-50 rounded-md transition-colors disabled:opacity-40" title="Delete">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
