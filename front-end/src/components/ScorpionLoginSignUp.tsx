import React, { useState, useEffect } from "react";

const LogSign: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEmail, setIsEmail] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    company: "",
    password: "",
    name: "",
    surname: "",
    confirmPassword: "",
    resetEmail: "",
    rememberMe: false,
    terms: false,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const url = isLogin
      ? "http://127.0.0.1:8000/api/user/login"
      : "http://127.0.0.1:8000/api/user/create";

      

    const payload = isLogin
      ? {
          email: formData.email,
          password: formData.password,
        }
      : {
          name: formData.name,
          surname: formData.surname,
          email: formData.email,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
          company: formData.company,
        };

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      console.log("HTTP Durumu:", response.status, response.statusText);
      const result = await response.json();
      console.log("Ham yanıt:", result);
      if (!response.ok) {
        console.log(result);
        setIsEmail(true);
      } else if (isLogin) {
        setTimeout(() => {
          window.sessionStorage.setItem("id", result.id);
          window.sessionStorage.setItem("token", result.token);
          window.location.href = "/";
        }, 1000);
      } else {
        setTimeout(() => {
          window.sessionStorage.setItem("id", result.Ok.id)
          window.sessionStorage.setItem("token", result.Ok.token);
          window.location.href = "2FA";
        }, 1000);
      }
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const response = await fetch("http:/127.0.0.1:8000/api/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.resetEmail }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Email can't send, sorry");
      }

      alert("Password Recovery Gmail Send");
      setShowForgotPassword(false);
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  return (
    <div>
      <header className="fixed w-full top-0 z-50 bg-black/80 backdrop-blur-md border-b border-red-900/30">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <img
              src="https://public.readdy.ai/ai/img_res/4347aebf464a7288bb9b5e0791344110.jpg"
              alt="Scorpion Logo"
              className="w-12 h-12 object-cover"
            />
            <a href="/">
              <span className="text-2xl font-bold text-orange-500">
                Scorpion.rs
              </span>
            </a>
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-2xl cursor-pointer p-2 bg-gray-800 text-white rounded"
            >
              ☰
            </button>
          </div>
        </div>
      </header>

      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-zinc-900 rounded-lg p-8 shadow-2xl">
          <div className="text-center mb-8">
            <h2 className="text-[#FF6B00] text-3xl font-bold">
              {isLogin ? "Sign In" : "Sign Up"}
            </h2>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <>
                <input
                  type="text"
                  name="name"
                  placeholder="Name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-zinc-800 text-white border border-zinc-700 focus:border-[#FF6B00] focus:outline-none transition-colors"
                />
                <input
                  type="text"
                  name="surname"
                  placeholder="Surname"
                  value={formData.surname}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-zinc-800 text-white border border-zinc-700 focus:border-[#FF6B00] focus:outline-none transition-colors"
                />
              </>
            )}

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full px-4 py-3 rounded-lg bg-zinc-800 text-white border border-zinc-700 focus:border-[#FF6B00] focus:outline-none transition-colors"
            />
            {!isLogin && isEmail && (
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  className="text-[#FF6B00] text-sm hover:text-[#FF8533] transition-colors"
                >
                  Email Already Registered
                </button>
              </div>
            )}

            {!isLogin && (
              <input
                type="text"
                name="company"
                placeholder="Company Name (Optional)"
                value={formData.company}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-zinc-800 text-white border border-zinc-700 focus:border-[#FF6B00] focus:outline-none transition-colors"
              />
            )}

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-zinc-800 text-white border border-zinc-700 focus:border-[#FF6B00] focus:outline-none transition-colors"
              />
              <i
                className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"} absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 cursor-pointer`}
                onClick={() => setShowPassword(!showPassword)}
              />
            </div>

            {!isLogin && (
              <input
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-zinc-800 text-white border border-zinc-700 focus:border-[#FF6B00] focus:outline-none transition-colors"
              />
            )}

            {isLogin && (
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  className="text-[#FF6B00] text-sm hover:text-[#FF8533] transition-colors"
                >
                  Forgot Password
                </button>
              </div>
            )}

            <button
              type="submit"
              className="!rounded-button w-full py-3 bg-[#FF6B00] text-white font-bold hover:bg-[#FF8533] transition-colors"
            >
              {isLogin ? "Sign In" : "Sign Up"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-zinc-400 hover:text-[#FF6B00] transition-colors"
            >
              {isLogin
                ? "Don't have an account? Sign Up"
                : "Already have an account? Sign In"}
            </button>
          </div>
        </div>

        {/* Forgot Password Modal */}
        {showForgotPassword && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <header className="fixed w-full top-0 z-50 bg-black/80 backdrop-blur-md border-b border-red-900/30">
              <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <img
                    src="https://public.readdy.ai/ai/img_res/4347aebf464a7288bb9b5e0791344110.jpg"
                    alt="Scorpion Logo"
                    className="w-12 h-12 object-cover"
                  />
                  <a href="/">
                    <span className="text-2xl font-bold text-orange-500">
                      Scorpion.rs
                    </span>
                  </a>
                </div>

                <div className="flex items-center gap-6">
                  <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className="md:hidden text-2xl cursor-pointer p-2 bg-gray-800 text-white rounded"
                  >
                    ☰
                  </button>
                </div>
              </div>
            </header>

            <div className="bg-zinc-900 p-8 rounded-lg w-full max-w-md relative">
              <button
                onClick={() => setShowForgotPassword(false)}
                className="absolute top-4 right-4 text-zinc-400 hover:text-[#FF6B00]"
              >
                <i className="fas fa-times"></i>
              </button>
              <h2 className="text-[#FF6B00] text-2xl font-bold mb-6 text-center">
                Reset Password
              </h2>
              <p className="text-zinc-400 mb-6 text-center">
                Enter your email address and we'll send you instructions to
                reset your password.
              </p>
              <form onSubmit={handleForgotPassword}>
                <input
                  type="email"
                  name="resetEmail"
                  placeholder="Enter your email"
                  value={formData.resetEmail}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-zinc-800 text-white border border-zinc-700 focus:border-[#FF6B00] focus:outline-none transition-colors mb-6"
                />
                <button
                  type="submit"
                  className="!rounded-button w-full py-3 bg-[#FF6B00] text-white font-bold hover:bg-[#FF8533] transition-colors"
                >
                  Send Reset Instructions
                </button>
                <div className="mt-6 text-center">
                  <a
                    type="button"
                    href="/LOS"
                    className="text-[#FF6B00] text-sm hover:text-[#FF8533] transition-colors"
                  >
                    Return To Login
                  </a>
                </div>
              </form>
            </div>
          </div>
        )}


             </div>
    </div>
  );
};

export default LogSign;
