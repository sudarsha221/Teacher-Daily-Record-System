import { useLocation } from "wouter";

export default function NotFound() {
  const [, navigate] = useLocation();
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-200">404</h1>
        <p className="mt-2 text-gray-600 font-medium">Page not found</p>
        <button onClick={() => navigate("/dashboard")} className="mt-4 px-5 py-2 bg-blue-700 text-white rounded-lg text-sm hover:bg-blue-800 transition-colors">
          Go to Dashboard
        </button>
      </div>
    </div>
  );
}
