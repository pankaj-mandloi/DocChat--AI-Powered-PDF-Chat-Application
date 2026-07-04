import { useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Loader2, AlertCircle, Eye, EyeOff } from "lucide-react";

const validate = (form) => {
  const errors = {};
  if (!form.email.trim()) errors.email = "Email is required";
  else if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = "Enter a valid email address";
  if (!form.password) errors.password = "Password is required";
  else if (form.password.length < 6) errors.password = "Password must be at least 6 characters";
  return errors;
};

export default function LoginForm({ onSubmit, loading, serverError }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validate(form));
  };

  const handleChange = (field, value) => {
    const updated = { ...form, [field]: value };
    setForm(updated);
    if (touched[field]) setErrors(validate(updated));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    onSubmit(form);
  };

  return (
    <div className="w-full max-w-md bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-200 p-6 sm:p-8">
      <div className="text-center mb-8">
        <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center mx-auto shadow-sm">
          <FileText size={22} className="text-white" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mt-4">Welcome back</h1>
        <p className="text-sm text-gray-500 mt-1">Login to your DocChat account</p>
      </div>

      {serverError && (
        <div className="flex items-start gap-2 bg-red-50 text-red-600 px-4 py-3 rounded-xl mb-5 text-sm border border-red-100 animate-[fadeIn_0.15s_ease-out]">
          <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => handleChange("email", e.target.value)}
            onBlur={() => handleBlur("email")}
            className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 text-sm transition-colors duration-150
              ${touched.email && errors.email
                ? "border-red-400 focus:ring-red-100 focus:border-red-400 bg-red-50"
                : "border-gray-200 focus:ring-green-100 focus:border-green-500"
              }`}
            placeholder="you@example.com"
          />
          {touched.email && errors.email && (
            <p className="flex items-center gap-1 text-red-500 text-xs mt-1.5 animate-[fadeIn_0.15s_ease-out]">
              <AlertCircle size={11} /> {errors.email}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={(e) => handleChange("password", e.target.value)}
              onBlur={() => handleBlur("password")}
              className={`w-full px-4 py-3 pr-11 border rounded-xl focus:outline-none focus:ring-2 text-sm transition-colors duration-150
                ${touched.password && errors.password
                  ? "border-red-400 focus:ring-red-100 focus:border-red-400 bg-red-50"
                  : "border-gray-200 focus:ring-green-100 focus:border-green-500"
                }`}
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {touched.password && errors.password && (
            <p className="flex items-center gap-1 text-red-500 text-xs mt-1.5 animate-[fadeIn_0.15s_ease-out]">
              <AlertCircle size={11} /> {errors.password}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none mt-2"
        >
          {loading ? <><Loader2 size={16} className="animate-spin" /> Logging in...</> : "Login"}
        </button>
      </form>

      <p className="text-center text-gray-500 mt-6 text-sm">
        Don't have an account?{" "}
        <Link to="/register" className="text-green-600 font-medium hover:text-green-700 hover:underline transition-colors">
          Sign up
        </Link>
      </p>
    </div>
  );
}