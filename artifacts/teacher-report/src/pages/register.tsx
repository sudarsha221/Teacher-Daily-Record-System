import { useState } from "react";
import { useLocation } from "wouter";
import { supabase } from "@/lib/supabase";
import { BookOpen, Eye, EyeOff } from "lucide-react";

export default function RegisterPage() {
  const [, navigate] = useLocation();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function setField(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }));
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.fullName.trim()) { setError("Enter your full name."); return; }
    if (!form.email.trim()) { setError("Enter your email address."); return; }
    if (!form.password) { setError("Enter a password."); return; }
    if (form.password.length < 6) { setError("Password must be at least 6 characters."); return; }
    if (form.password !== form.confirmPassword) { setError("Passwords do not match."); return; }

    setLoading(true);
    try {
      const { error: signUpError } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: { data: { full_name: form.fullName.trim() } },
      });
      if (signUpError) throw signUpError;
      setSuccess("Account created! Please check your email to confirm, then sign in.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-blue-800 px-8 py-6 text-white text-center">
            <div className="flex justify-center mb-3">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
            </div>
            <h1 className="text-2xl font-bold">Teacher Daily Record</h1>
            <p className="text-blue-200 text-sm mt-1">ಶಿಕ್ಷಕರ ದೈನಂದಿನ ದಾಖಲೆ ವ್ಯವಸ್ಥೆ</p>
          </div>

          <div className="px-8 py-7">
            <h2 className="text-xl font-semibold text-gray-800 mb-5">Register / ನೋಂದಣಿ</h2>

            {error && <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
            {success && (
              <div className="mb-4 px-4 py-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
                {success}
                <button onClick={() => navigate("/login")} className="block mt-2 text-blue-700 font-medium hover:underline text-sm">
                  Go to Login
                </button>
              </div>
            )}

            {!success && (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name / ಪೂರ್ಣ ಹೆಸರು</label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={e => setField("fullName", e.target.value)}
                    placeholder="Lecturer full name"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email / ಇಮೇಲ್</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => setField("email", e.target.value)}
                    placeholder="your@email.com"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                    autoComplete="email"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password / ಪಾಸ್‌ವರ್ಡ್</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={form.password}
                      onChange={e => setField("password", e.target.value)}
                      placeholder="Min. 6 characters"
                      className="w-full px-3 py-2.5 pr-10 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                    <button type="button" onClick={() => setShowPassword(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password / ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ</label>
                  <input
                    type="password"
                    value={form.confirmPassword}
                    onChange={e => setField("confirmPassword", e.target.value)}
                    placeholder="Repeat password"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white font-medium py-2.5 rounded-lg transition-colors text-sm"
                >
                  {loading ? "Creating account..." : "Create Account / ಖಾತೆ ರಚಿಸಿ"}
                </button>
              </form>
            )}

            <p className="mt-5 text-center text-sm text-gray-600">
              Already have an account?{" "}
              <button onClick={() => navigate("/login")} className="text-blue-700 font-medium hover:underline">
                Sign In / ಲಾಗಿನ್
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
