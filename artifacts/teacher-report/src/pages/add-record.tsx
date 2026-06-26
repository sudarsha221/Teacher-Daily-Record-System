import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { createRecord, updateRecord, getRecord, uploadSignature } from "@/lib/records";
import type { RecordInput } from "@/lib/types";
import { Upload, X } from "lucide-react";

function Field({ label, sublabel, children }: { label: string; sublabel?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {sublabel && <span className="font-normal text-gray-400">/ {sublabel}</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls = "w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";
const selectCls = `${inputCls} bg-white`;

export default function AddRecordPage() {
  const [location, navigate] = useLocation();
  const params = new URLSearchParams(location.split("?")[1] || "");
  const recordId = params.get("id");

  const [form, setForm] = useState<RecordInput>({
    academic_year: "",
    pu_year: "",
    college_name: "",
    lecturer_name: "",
    record_date: "",
    month: "",
    subject: "",
    hour: "",
    topic: "",
    chapter_completed: "",
    reason_not_completed: "",
    remarks: "",
    signature_url: null,
  });
  const [signatureFile, setSignatureFile] = useState<File | null>(null);
  const [signaturePreview, setSignaturePreview] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [loadingRecord, setLoadingRecord] = useState(!!recordId);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!recordId) return;
    getRecord(recordId).then(record => {
      if (!record) { setError("Record not found."); return; }
      setForm({
        academic_year: record.academic_year || "",
        pu_year: record.pu_year || "",
        college_name: record.college_name || "",
        lecturer_name: record.lecturer_name || "",
        record_date: record.record_date || "",
        month: record.month || "",
        subject: record.subject || "",
        hour: record.hour || "",
        topic: record.topic || "",
        chapter_completed: record.chapter_completed || "",
        reason_not_completed: record.reason_not_completed || "",
        remarks: record.remarks || "",
        signature_url: record.signature_url || null,
      });
      if (record.signature_url) setSignaturePreview(record.signature_url);
    }).catch(err => setError(err?.message || "Failed to load record."))
      .finally(() => setLoadingRecord(false));
  }, [recordId]);

  function setField(field: keyof RecordInput, value: string) {
    setForm(f => ({ ...f, [field]: value }));
    setError("");
  }

  function handleSignatureChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setError("Please upload a PNG or JPG image."); return; }
    if (file.size > 2 * 1024 * 1024) { setError("Signature file must be under 2MB."); return; }
    setSignatureFile(file);
    const reader = new FileReader();
    reader.onload = ev => setSignaturePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.record_date) { setError("Please enter the date."); return; }
    if (!form.subject.trim()) { setError("Please enter the subject."); return; }
    if (!form.topic.trim()) { setError("Please enter the completed chapter/topic."); return; }

    setLoading(true);
    try {
      let sigUrl = form.signature_url ?? null;
      if (signatureFile) {
        sigUrl = await uploadSignature(signatureFile);
      }
      const payload: RecordInput = { ...form, signature_url: sigUrl };
      if (recordId) {
        await updateRecord(recordId, payload);
        setSuccess("Record updated successfully!");
      } else {
        await createRecord(payload);
        setSuccess("Record saved successfully!");
      }
      setTimeout(() => navigate("/view-records"), 1000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save record.");
    } finally {
      setLoading(false);
    }
  }

  if (loadingRecord) {
    return <Layout title={recordId ? "Edit Record" : "Add Record"}><div className="text-center py-10 text-muted-foreground">Loading record...</div></Layout>;
  }

  return (
    <Layout title={recordId ? "Edit Teaching Record / ದಾಖಲೆ ಸಂಪಾದಿಸಿ" : "Add Teaching Record / ದಾಖಲೆ ಸೇರಿಸಿ"}>
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b bg-gray-50">
            <p className="text-sm text-gray-500">Fill in Kannada or English / ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್ನಲ್ಲಿ ತುಂಬಿ</p>
          </div>

          {error && <div className="mx-6 mt-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
          {success && <div className="mx-6 mt-4 px-4 py-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">{success}</div>}

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Academic Year" sublabel="ಶೈಕ್ಷಣಿಕ ವರ್ಷ">
                <input type="text" value={form.academic_year} onChange={e => setField("academic_year", e.target.value)} placeholder="e.g. 2026-27" className={inputCls} required />
              </Field>
              <Field label="PU Year" sublabel="ಪಿಯು ವರ್ಷ">
                <select value={form.pu_year} onChange={e => setField("pu_year", e.target.value)} className={selectCls} required>
                  <option value="">Select / ಆಯ್ಕೆ ಮಾಡಿ</option>
                  <option value="1st PU">1st PU / 1ನೇ ಪಿಯು</option>
                  <option value="2nd PU">2nd PU / 2ನೇ ಪಿಯು</option>
                </select>
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="College Name" sublabel="ಕಾಲೇಜಿನ ಹೆಸರು">
                <input type="text" value={form.college_name} onChange={e => setField("college_name", e.target.value)} placeholder="College name" className={inputCls} required />
              </Field>
              <Field label="Lecturer Name" sublabel="ಉಪನ್ಯಾಸಕರ ಹೆಸರು">
                <input type="text" value={form.lecturer_name} onChange={e => setField("lecturer_name", e.target.value)} placeholder="Lecturer name" className={inputCls} required />
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Date" sublabel="ದಿನಾಂಕ">
                <input type="date" value={form.record_date} onChange={e => setField("record_date", e.target.value)} className={inputCls} required />
              </Field>
              <Field label="Month" sublabel="ತಿಂಗಳು">
                <input type="text" value={form.month} onChange={e => setField("month", e.target.value)} placeholder="e.g. June 2026 / ಜೂನ್ 2026" className={inputCls} required />
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Subject" sublabel="ವಿಷಯ">
                <input type="text" value={form.subject} onChange={e => setField("subject", e.target.value)} placeholder="e.g. Physics / ಭೌತಶಾಸ್ತ್ರ" className={inputCls} />
              </Field>
              <Field label="Hours Studied" sublabel="ಕಲಿಸಿದ ಗಂಟೆಗಳು">
                <input type="text" value={form.hour} onChange={e => setField("hour", e.target.value)} placeholder="e.g. 2" className={inputCls} required />
              </Field>
            </div>

            <Field label="Completed Chapter / Topic" sublabel="ಪೂರ್ಣವಾದ ಅಂಕಣ / ವಿಷಯ">
              <textarea value={form.topic} onChange={e => setField("topic", e.target.value)} rows={4} placeholder="Describe the chapter or topic covered / ಅಂಕಣದ ವಿವರ" className={inputCls} required />
            </Field>

            <Field label="Is the chapter completed?" sublabel="ಅಂಕಣ ಪೂರ್ಣವಿದೆಯೇ?">
              <select value={form.chapter_completed} onChange={e => setField("chapter_completed", e.target.value)} className={selectCls} required>
                <option value="">Select status / ಸ್ಥಿತಿ ಆಯ್ಕೆ</option>
                <option value="Yes">Yes / ಹೌದು</option>
                <option value="No">No / ಇಲ್ಲ</option>
              </select>
            </Field>

            {form.chapter_completed === "No" && (
              <Field label="Reason if not completed" sublabel="ಪೂರ್ಣವಾಗಿಲ್ಲದಿದ್ದರೆ ಕಾರಣ">
                <textarea value={form.reason_not_completed} onChange={e => setField("reason_not_completed", e.target.value)} rows={3} placeholder="Reason / ಕಾರಣ" className={inputCls} />
              </Field>
            )}

            <Field label="Remarks" sublabel="ಟಿಪ್ಪಣಿಗಳು">
              <textarea value={form.remarks} onChange={e => setField("remarks", e.target.value)} rows={3} placeholder="Remarks in Kannada or English / ಟಿಪ್ಪಣಿಗಳು" className={inputCls} />
            </Field>

            <Field label="Lecturer Signature" sublabel="ಉಪನ್ಯಾಸಕರ ಸಹಿ">
              <div className="space-y-2">
                <label className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors w-fit">
                  <Upload className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600">Upload signature (PNG/JPG, max 2MB)</span>
                  <input type="file" accept="image/png,image/jpeg,image/jpg" onChange={handleSignatureChange} className="hidden" />
                </label>
                {signaturePreview && (
                  <div className="relative inline-block">
                    <img src={signaturePreview} alt="Signature preview" className="h-16 border rounded-lg object-contain bg-white p-1" />
                    <button type="button" onClick={() => { setSignaturePreview(""); setSignatureFile(null); setField("signature_url", ""); }} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center hover:bg-red-600">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </Field>

            <div className="flex flex-wrap gap-3 pt-2">
              <button type="submit" disabled={loading} className="px-6 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white font-medium rounded-lg text-sm transition-colors">
                {loading ? "Saving..." : (recordId ? "Update Record / ನವೀಕರಿಸಿ" : "Save Record / ಉಳಿಸಿ")}
              </button>
              <button type="button" onClick={() => navigate("/view-records")} className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg text-sm transition-colors">
                Cancel / ರದ್ದು
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
