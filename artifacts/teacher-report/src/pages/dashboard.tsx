import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { supabase } from "@/lib/supabase";
import { listRecords } from "@/lib/records";
import type { TeachingRecord } from "@/lib/types";
import { PlusCircle, List, Printer, BookOpen, CheckCircle, Clock } from "lucide-react";

export default function DashboardPage() {
  const [, navigate] = useLocation();
  const [records, setRecords] = useState<TeachingRecord[]>([]);
  const [teacherName, setTeacherName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const [recs, profileRes] = await Promise.all([
          listRecords(),
          supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
        ]);

        setRecords(recs);
        setTeacherName(profileRes.data?.full_name || user.email || "Teacher");
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const completedCount = records.filter(r => r.chapter_completed === "Yes").length;
  const incompleteCount = records.filter(r => r.chapter_completed === "No").length;

  return (
    <Layout title="Dashboard / ಡ್ಯಾಶ್‌ಬೋರ್ಡ್">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="bg-blue-800 text-white rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-blue-200 text-sm">Welcome back / ಸ್ವಾಗತ</p>
            <h2 className="text-2xl font-bold mt-0.5">{teacherName}</h2>
            <p className="text-blue-200 text-xs mt-1">{new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
          </div>
          <BookOpen className="w-14 h-14 text-blue-400 opacity-60" />
        </div>

        {error && <div className="px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="Total Records / ಒಟ್ಟು ದಾಖಲೆಗಳು" value={loading ? "…" : records.length} Icon={BookOpen} color="blue" />
          <StatCard label="Completed / ಪೂರ್ಣಗೊಂಡಿದೆ" value={loading ? "…" : completedCount} Icon={CheckCircle} color="green" />
          <StatCard label="Incomplete / ಅಪೂರ್ಣ" value={loading ? "…" : incompleteCount} Icon={Clock} color="amber" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <ActionCard label="Add Record" sublabel="ದಾಖಲೆ ಸೇರಿಸಿ" Icon={PlusCircle} onClick={() => navigate("/add-record")} color="blue" />
          <ActionCard label="View Records" sublabel="ದಾಖಲೆಗಳನ್ನು ನೋಡಿ" Icon={List} onClick={() => navigate("/view-records")} color="indigo" />
          <ActionCard label="Print Report" sublabel="ವರದಿ ಮುದ್ರಿಸಿ" Icon={Printer} onClick={() => navigate("/print-report")} color="purple" />
        </div>

        {!loading && records.length > 0 && (
          <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">Recent Records / ಇತ್ತೀಚಿನ ದಾಖಲೆಗಳು</h3>
              <button onClick={() => navigate("/view-records")} className="text-sm text-blue-700 hover:underline">View all</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Date</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Subject</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Topic / Chapter</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Completed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {records.slice(0, 5).map(r => (
                    <tr key={r.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{r.record_date}</td>
                      <td className="px-4 py-3 text-gray-700">{r.subject || "-"}</td>
                      <td className="px-4 py-3 text-gray-700 max-w-xs truncate">{r.topic || "-"}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${r.chapter_completed === "Yes" ? "bg-green-100 text-green-700" : r.chapter_completed === "No" ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-600"}`}>
                          {r.chapter_completed || "—"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!loading && records.length === 0 && (
          <div className="bg-white rounded-xl border shadow-sm p-10 text-center">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No records yet</p>
            <p className="text-gray-400 text-sm mt-1">Start by adding your first teaching record.</p>
            <button onClick={() => navigate("/add-record")} className="mt-4 px-5 py-2 bg-blue-700 text-white rounded-lg text-sm hover:bg-blue-800 transition-colors">
              Add First Record
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}

function StatCard({ label, value, Icon, color }: { label: string; value: string | number; Icon: React.ElementType; color: string }) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    green: "bg-green-50 text-green-700 border-green-100",
    amber: "bg-amber-50 text-amber-700 border-amber-100",
  };
  return (
    <div className={`${colors[color]} border rounded-xl p-5`}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium opacity-80">{label}</p>
        <Icon className="w-5 h-5 opacity-60" />
      </div>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  );
}

function ActionCard({ label, sublabel, Icon, onClick, color }: { label: string; sublabel: string; Icon: React.ElementType; onClick: () => void; color: string }) {
  const colors: Record<string, string> = {
    blue: "bg-blue-700 hover:bg-blue-800",
    indigo: "bg-indigo-700 hover:bg-indigo-800",
    purple: "bg-purple-700 hover:bg-purple-800",
  };
  return (
    <button onClick={onClick} className={`${colors[color]} text-white rounded-xl p-5 text-left transition-colors group`}>
      <Icon className="w-8 h-8 mb-3 opacity-80 group-hover:opacity-100 transition-opacity" />
      <p className="font-semibold">{label}</p>
      <p className="text-xs opacity-70 mt-0.5">{sublabel}</p>
    </button>
  );
}
