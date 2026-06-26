import { useEffect, useState } from "react";
import { Layout } from "@/components/layout";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/lib/types";
import { User } from "lucide-react";

const inputCls = "w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";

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

export default function ProfilePage() {
  const [form, setForm] = useState({ fullName: "", email: "", employeeId: "", department: "", phone: "", password: "", confirmPassword: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle<Profile>();
      setForm(f => ({
        ...f,
        fullName: profile?.full_name || "",
        email: profile?.email || user.email || "",
        employeeId: profile?.employee_id || "",
        department: profile?.department || "",
        phone: profile?.phone || "",
      }));
      setLoading(false);
    }
    load().catch(err => { setError(err?.message || "Failed to load profile."); setLoading(false); });
  }, []);

  function setField(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }));
    setError(""); setSuccess("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!form.fullName.trim()) { setError("Enter your full name."); return; }
    if (!form.email.trim()) { setError("Enter email address."); return; }
    if (form.password && form.password !== form.confirmPassword) { setError("Passwords do not match."); return; }
    if (form.password && form.password.length < 6) { setError("Password must be at least 6 characters."); return; }
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      if (form.password) {
        const { error: pwErr } = await supabase.auth.updateUser({ password: form.password });
        if (pwErr) throw pwErr;
      }

      const { error: profileErr } = await supabase.from("profiles").upsert({
        id: user.id,
        full_name: form.fullName.trim(),
        email: form.email.trim(),
        employee_id: form.employeeId.trim(),
        department: form.department,
        phone: form.phone.trim(),
      }, { onConflict: "id" });
      if (profileErr) throw profileErr;

      setSuccess("Profile updated successfully! / ಪ್ರೊಫೈಲ್ ನವೀಕರಿಸಲಾಗಿದೆ!");
      setForm(f => ({ ...f, password: "", confirmPassword: "" }));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Layout title="Profile"><div className="text-center py-10 text-muted-foreground text-sm">Loading...</div></Layout>;

  return (
    <Layout title="Profile / ಪ್ರೊಫೈಲ್">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b bg-gray-50 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <User className="w-5 h-5 text-blue-700" />
            </div>
            <div>
              <p className="font-semibold text-gray-800">{form.fullName || "Teacher"}</p>
              <p className="text-xs text-gray-500">{form.email}</p>
            </div>
          </div>

          {error && <div className="mx-6 mt-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
          {success && <div className="mx-6 mt-4 px-4 py-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">{success}</div>}

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Full Name" sublabel="ಪೂರ್ಣ ಹೆಸರು">
                <input type="text" value={form.fullName} onChange={e => setField("fullName", e.target.value)} className={inputCls} required />
              </Field>
              <Field label="Email" sublabel="ಇಮೇಲ್">
                <input type="email" value={form.email} onChange={e => setField("email", e.target.value)} className={inputCls} required />
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Employee ID" sublabel="ಉದ್ಯೋಗಿ ಐಡಿ">
                <input type="text" value={form.employeeId} onChange={e => setField("employeeId", e.target.value)} className={inputCls} />
              </Field>
              <Field label="Department" sublabel="ವಿಭಾಗ">
                <select value={form.department} onChange={e => setField("department", e.target.value)} className={`${inputCls} bg-white`}>
                  <option value="">Select Department</option>
                  <option value="Science">Science / ವಿಜ್ಞಾನ</option>
                  <option value="Commerce">Commerce / ವಾಣಿಜ್ಯ</option>
                  <option value="Arts">Arts / ಕಲೆ</option>
                  <option value="Mathematics">Mathematics / ಗಣಿತ</option>
                  <option value="Languages">Languages / ಭಾಷೆಗಳು</option>
                </select>
              </Field>
            </div>

            <Field label="Phone" sublabel="ಫೋನ್">
              <input type="tel" value={form.phone} onChange={e => setField("phone", e.target.value)} className={inputCls} />
            </Field>

            <div className="border-t pt-4">
              <p className="text-sm font-medium text-gray-600 mb-3">Change Password / ಪಾಸ್‌ವರ್ಡ್ ಬದಲಾಯಿಸಿ (optional)</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="New Password">
                  <input type="password" value={form.password} onChange={e => setField("password", e.target.value)} placeholder="Leave blank to keep current" className={inputCls} />
                </Field>
                <Field label="Confirm Password">
                  <input type="password" value={form.confirmPassword} onChange={e => setField("confirmPassword", e.target.value)} className={inputCls} />
                </Field>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={saving} className="px-6 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white font-medium rounded-lg text-sm transition-colors">
                {saving ? "Saving..." : "Update Profile / ನವೀಕರಿಸಿ"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
