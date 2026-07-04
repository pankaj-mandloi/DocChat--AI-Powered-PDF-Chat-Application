import { useState } from "react";
import { useNavigate } from "react-router-dom";
import RegisterForm from "../../features/auth/RegisterForm";
import { registerUser } from "../../services/auth.service";
import useAuthStore from "../../store/authStore";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const handleSubmit = async (form) => {
    setServerError("");
    setLoading(true);
    try {
      const data = await registerUser(form);
      login(data.user, data.token);
      toast.success(`Account created! Welcome, ${data.user.name}!`);
      navigate("/dashboard");
    } catch (err) {
      const msg = err.response?.data?.message || "Registration failed. Please try again.";
      setServerError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-8">
      <RegisterForm
        onSubmit={handleSubmit}
        loading={loading}
        serverError={serverError}
      />
    </div>
  );
}