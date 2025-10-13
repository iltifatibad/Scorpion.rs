import React, { useState } from "react";
import { Link } from "react-router-dom";

const App: React.FC = () => {
  const [formData, setFormData] = useState({
    otp: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handle2FAVerification = async (e: React.FormEvent<HTMLFormElement>) => {
    let id = window.sessionStorage.getItem("id");
    e.preventDefault();
    try {
      const response = await fetch("http://127.0.0.1:8000/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: parseInt(id), otp: parseInt(formData.otp) }),
      });

      // const result = await response.json();

      if (!response.ok) {
          console.error(" Incorrect OTP ");
          // window.location.href = "/2FA";
      } else {
        
     alert("2FA Verification Successful");
      setFormData({ otp: "" });
        window.location.href = "/Account";
      }

     } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <header className="fixed w-full top-0 z-50 bg-black/80 backdrop-blur-md border-b border-red-900/30">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <img
              src="https://public.readdy.ai/ai/img_res/4347aebf464a7288bb9b5e0791344110.jpg"
              alt="Scorpion Logo"
              className="w-12 h-12 object-cover"
            />
            <Link to="/">
              <span className="text-2xl font-bold text-orange-500">
                Authub.tech
              </span>
            </Link>
          </div>
        </div>
      </header>

      <div className="bg-zinc-900 p-8 rounded-lg w-full max-w-md relative">
        <button
          className="absolute top-4 right-4 text-zinc-400 hover:text-[#FF6B00]"
        >
        </button>
        <h2 className="text-[#FF6B00] text-2xl font-bold mb-6 text-center">
          Two-Factor Authentication
        </h2>
        <p className="text-zinc-400 mb-6 text-center">
          Enter the verification code sent to your email
        </p>
        <form onSubmit={handle2FAVerification}>
          <input
            type="text"
            name="otp"
            placeholder="Enter 2FA code"
            value={formData.otp}
            onChange={handleInputChange}
            className="w-full px-4 py-3 rounded-lg bg-zinc-800 text-white border border-zinc-700 focus:border-[#FF6B00] focus:outline-none transition-colors mb-6"
          />
          <button
            type="submit"
            className="w-full py-3 bg-[#FF6B00] text-white font-bold hover:bg-[#FF8533] transition-colors rounded-lg"
          >
            Verify Code
          </button>
          <div className="mt-6 text-center">
            <Link
              to="/LOS"
              className="text-[#FF6B00] text-sm hover:text-[#FF8533] transition-colors"
            >
              Return to Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default App;
