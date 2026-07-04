import { useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Loader2, AlertCircle, Eye, EyeOff } from "lucide-react";

const validate = (form) => {
  const errors = {};
  if (!form.name.trim()) errors.name = "Name is required";
  else if (form.name.trim().length < 2)
    errors.name = "Name must be at least 2 characters";
  if (!form.email.trim()) errors.email = "Email is required";
  else if (!/^\S+@\S+\.\S+$/.test(form.email))
    errors.email = "Enter a valid email address";
  if (!form.password) errors.password = "Password is required";
  else if (form.password.length < 6)
    errors.password = "Password must be at least 6 characters";
  return errors;
};

const PasswordStrength = ({ password }) => {
  if (!password) return null;
  const strength =
    password.length >= 10 && /[A-Z]/.test(password) && /[0-9]/.test(password)
      ? 3
      : password.length >= 6
        ? 2
        : 1;
  const labels = ["", "Weak", "Good", "Strong"];
  const colors = ["", "bg-red-400", "bg-yellow-400", "bg-green-500"];
  const textColors = ["", "text-red-500", "text-yellow-600", "text-green-600"];
  return (
    <div className="mt-1.5">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= strength ? colors[strength] : "bg-gray-200"}`}
          />
        ))}
      </div>
      <p className={`text-xs font-medium ${textColors[strength]}`}>
        {labels[strength]}
      </p>
    </div>
  );
};

export default function RegisterForm({ onSubmit, loading, serverError }) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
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
    setTouched({ name: true, email: true, password: true });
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
        <h1 className="text-2xl font-bold text-gray-900 mt-4">
          Create account
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Start chatting with your PDFs
        </p>
      </div>

      {serverError && (
        <div className="flex items-start gap-2 bg-red-50 text-red-600 px-4 py-3 rounded-xl mb-5 text-sm border border-red-100 animate-[fadeIn_0.15s_ease-out]">
          <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Name
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => handleChange("name", e.target.value)}
            onBlur={() => handleBlur("name")}
            className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 text-sm transition-colors duration-150
              ${
                touched.name && errors.name
                  ? "border-red-400 focus:ring-red-100 focus:border-red-400 bg-red-50"
                  : "border-gray-200 focus:ring-green-100 focus:border-green-500"
              }`}
            placeholder="Your name"
          />
          {touched.name && errors.name && (
            <p className="flex items-center gap-1 text-red-500 text-xs mt-1.5 animate-[fadeIn_0.15s_ease-out]">
              <AlertCircle size={11} /> {errors.name}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Email
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => handleChange("email", e.target.value)}
            onBlur={() => handleBlur("email")}
            className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 text-sm transition-colors duration-150
              ${
                touched.email && errors.email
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
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={(e) => handleChange("password", e.target.value)}
              onBlur={() => handleBlur("password")}
              className={`w-full px-4 py-3 pr-11 border rounded-xl focus:outline-none focus:ring-2 text-sm transition-colors duration-150
                ${
                  touched.password && errors.password
                    ? "border-red-400 focus:ring-red-100 focus:border-red-400 bg-red-50"
                    : "border-gray-200 focus:ring-green-100 focus:border-green-500"
                }`}
              placeholder="Min 6 characters"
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
          {touched.password && errors.password ? (
            <p className="flex items-center gap-1 text-red-500 text-xs mt-1.5 animate-[fadeIn_0.15s_ease-out]">
              <AlertCircle size={11} /> {errors.password}
            </p>
          ) : (
            <PasswordStrength password={form.password} />
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none mt-2"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Creating account...
            </>
          ) : (
            "Create Account"
          )}
        </button>
      </form>

      <p className="text-center text-gray-500 mt-6 text-sm">
        Already have an account?{" "}
        <Link
          to="/login"
          className="text-green-600 font-medium hover:text-green-700 hover:underline transition-colors"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
