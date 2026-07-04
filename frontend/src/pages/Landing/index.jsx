import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  LogIn,
  UserPlus,
  Upload,
  MessageCircle,
  Search,
  Menu,
  X,
} from "lucide-react";

export default function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="px-4 sm:px-6 lg:px-10">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                <FileText size={18} className="text-white" />
              </div>
              <span className="text-xl font-bold text-green-600">DocChat</span>
            </div>

            {/* Desktop Buttons */}
            <div className="hidden sm:flex items-center gap-3">
              <button
                onClick={() => navigate("/login")}
                className="px-4 py-2 text-green-600 border border-green-200 rounded-lg hover:bg-green-50 hover:border-green-300 transition-all duration-150 text-sm font-medium"
              >
                Login
              </button>
              <button
                onClick={() => navigate("/register")}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 text-sm font-medium shadow-sm"
              >
                Get Started
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="sm:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>

          {/* Mobile Dropdown */}
          {mobileMenuOpen && (
            <div className="sm:hidden border-t border-gray-100 bg-white px-4 py-4 space-y-3">
              <button
                onClick={() => navigate("/login")}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 text-green-600 border border-green-200 rounded-xl hover:bg-green-50 transition text-sm font-medium"
              >
                <LogIn size={16} />
                Login
              </button>
              <button
                onClick={() => navigate("/register")}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition text-sm font-medium"
              >
                <UserPlus size={16} />
                Get Started
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative px-4 sm:px-6 lg:px-10 py-14 sm:py-20 overflow-hidden">
        {/* Subtle background glow behind the headline */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[300px] rounded-full opacity-50 blur-3xl pointer-events-none"
          style={{ background: "radial-gradient(circle, #BBF0D6 0%, transparent 70%)" }}
        />

        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 text-green-700 text-sm font-medium border border-green-100 mb-6">
            <FileText size={14} />
            AI Powered PDF Chat
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold text-gray-900 leading-tight">
            Chat With Your <span className="text-green-600">PDF Documents</span>
          </h1>

          <p className="text-gray-500 text-base sm:text-lg mt-4 max-w-2xl mx-auto">
            Upload any PDF and ask questions in natural language. Get fast,
            accurate and source-aware answers powered by AI.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
            <button
              onClick={() => navigate("/register")}
              className="w-full sm:w-auto px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-150 text-sm font-medium shadow-sm"
            >
              Start for Free
            </button>
            <button
              onClick={() => navigate("/login")}
              className="w-full sm:w-auto px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-150 text-sm font-medium"
            >
              Login
            </button>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="relative max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 mt-14 sm:mt-20">
          {[
            {
              icon: <Upload size={22} className="text-green-600" />,
              title: "Upload PDF",
              desc: "Upload any PDF document and let DocChat process it for you.",
            },
            {
              icon: <MessageCircle size={22} className="text-green-600" />,
              title: "Ask Questions",
              desc: "Chat naturally with your document and get relevant responses.",
            },
            {
              icon: <Search size={22} className="text-green-600" />,
              title: "Get Answers",
              desc: "Receive AI-powered answers with helpful context from your PDF.",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-green-100 transition-all duration-200 p-5 sm:p-6"
            >
              <div className="w-11 h-11 bg-green-50 rounded-xl flex items-center justify-center mb-4 transition-colors duration-200 group-hover:bg-green-100">
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-gray-500 leading-6">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}