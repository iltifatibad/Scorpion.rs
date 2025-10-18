// The exported code uses Tailwind CSS. Install Tailwind CSS in your dev environment to ensure all styles work.

import React, { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import * as echarts from "echarts";

const TokenDocs: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("quick-start");
  const [isToken, Token] = useState(false);
  const [User, setUser] = useState({
    id: "",
    name: "",
    surname: "",
    email: "",
    company: "",
    plan: "",
  });
 useEffect(() => {
  const fetchdata = async () => {
    if (window.sessionStorage.getItem("token") != null) {
      Token(true);
      let data = await fetch("https://api.authub.tech/user/get/data", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `${window.sessionStorage.getItem("token")}`,
        },
      });
      if (data.status == 401) {
        const new_token = await data.json();
        console.log(new_token.token)
        window.sessionStorage.setItem("token", new_token.token);

        data = await fetch("https://api.authub.tech/user/get/data", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `${window.sessionStorage.getItem("token")}`,
          },
        });
      }

      const result = await data.json();
           
      setUser({
        id: result.id || "",
        name: result.name || "",
        surname: result.surname || "",
        email: result.email || "",
        company: result.company || "",
        plan: result.plan || "",
      });
    }
  };
  fetchdata();
}, []);

  
  const documentationContent = {
    "quick-start": {
      title: "Quick Start",
      content: `
        <h3 class="text-2xl font-bold mb-4 hover:text-[#FF6B2B] transition-colors">1. Make Request For Create A Token / Tokens For User / Users </h3>
        <pre class="bg-gray-900 p-4 rounded-lg mb-6 hover:border-[#FF6B2B] hover:border transition-all duration-300">
curl -X POST https://api.authub.com/create/token/user 
-H " Content-Type: application/json" 
-H " Authorization: YOUR_TOKEN " 
-d '{"id": " { Your ID } ", " username ": " { Username } "}'

// For geting ur ID check personal profile
// ( Not : Don't Share ID With Others )
//
//              Value Types
// ID : Integrer
// Token : String
        </pre>

       
        <h3 class="text-2xl font-bold mb-4 hover:text-[#FF6B2B] transition-colors">2. Check Results</h3>
        <pre class="bg-gray-900 p-4 rounded-lg mb-6 hover:border-[#FF6B2B] hover:border transition-all duration-300">
// If Result Success       

{
  "result": "Success.",
  "data": " { Created Token } "
}

// If Result Isn't Success

{
  "result": "Error",
  "data": " Error Message "
}

        </pre>

        
      `,
    },
    authentication: {
      title: "Authentication",
      content: `
        <h3 class="text-2xl font-bold mb-4 hover:text-[#FF6B2B] transition-colors">Token-Based Authentication</h3>
        <p class="mb-4">The Authub.tech API uses own tokens for authentication. A valid token is required for each request.</p>

        <h4 class="text-xl font-bold mb-2 hover:text-[#FF6B2B] transition-colors"> Authentication Token </h4>
        <pre class="bg-gray-900 p-4 rounded-lg mb-6 hover:border-[#FF6B2B] hover:border transition-all duration-300">
curl -X POST http://api.authub.tech/auth/token
-H "Content-Type: application/json"
-H "Authorization: YOUR_TOKEN"
-d '{ "id": { Your ID }, "token": " { User Token } " }'

// For Getting ID Check Personal Profile
// ( Not : Don't Share ID With Others )
//
//              Value Types 
// ID : Integrer
// Token : String
        </pre>

        <h4 class="text-xl font-bold mb-2 hover:text-[#FF6B2B] transition-colors"> Check Result </h4>
        <pre class="bg-gray-900 p-4 rounded-lg mb-6 hover:border-[#FF6B2B] hover:border transition-all duration-300">
// If System Can't Decrypte Token
{
  "result": "Fail",
  "data": "Failed To Decrypte Token"
}
// If Token Type Isn't True
{
  result: "Fail",
  data: "False Token"
}
// If Token Is True But Experied
{
  result: "Succes. Token Experied And Updated",
  data: "Token"
}
// If Token Successfuly Verified
{
  result: "Succes. Token Verified",
  data: ""
}

        </pre>
      `,
    },
    endpoints: {
      title: "API Endpoints",
      content: `
        <h3 class="text-2xl font-bold mb-4 hover:text-[#FF6B2B] transition-colors">User Endpoints</h3>
        <div class="space-y-4 mb-6">
          <div class="border border-gray-700 rounded-lg p-4 hover:border-[#FF6B2B] hover:shadow-[0_0_10px_rgba(255,107,43,0.3)] transition-all duration-300">
            <h4 class="font-bold">GET /api/v1/users</h4>
            <p class="text-gray-400">Lists all users</p>
          </div>
          <div class="border border-gray-700 rounded-lg p-4 hover:border-[#FF6B2B] hover:shadow-[0_0_10px_rgba(255,107,43,0.3)] transition-all duration-300">
            <h4 class="font-bold">POST /api/v1/users</h4>
            <p class="text-gray-400">Creates a new user</p>
          </div>
          <div class="border border-gray-700 rounded-lg p-4 hover:border-[#FF6B2B] hover:shadow-[0_0_10px_rgba(255,107,43,0.3)] transition-all duration-300">
            <h4 class="font-bold">PUT /api/v1/users/:id</h4>
            <p class="text-gray-400">Updates user information</p>
          </div>
        </div>

        <h3 class="text-2xl font-bold mb-4 hover:text-[#FF6B2B] transition-colors">Token Endpoints</h3>
        <div class="space-y-4">
          <div class="border border-gray-700 rounded-lg p-4 hover:border-[#FF6B2B] hover:shadow-[0_0_10px_rgba(255,107,43,0.3)] transition-all duration-300">
            <h4 class="font-bold">POST /api/v1/tokens</h4>
            <p class="text-gray-400">Creates a new token</p>
          </div>
          <div class="border border-gray-700 rounded-lg p-4 hover:border-[#FF6B2B] hover:shadow-[0_0_10px_rgba(255,107,43,0.3)] transition-all duration-300">
            <h4 class="font-bold">DELETE /api/v1/tokens/:id</h4>
            <p class="text-gray-400">Revokes a token</p>
          </div>
        </div>
      `,
    },
    "rate-limiting": {
      title: "Rate Limits",
      content: `
        <h3 class="text-2xl font-bold mb-4 hover:text-[#FF6B2B] transition-colors">Plan-Based Limits</h3>
        <div class="overflow-x-auto">
          <table class="w-full mb-6">
            <thead>
              <tr class="border-b border-gray-700">
                <th class="py-2 px-4 text-left">Plan</th>
                <th class="py-2 px-4 text-left">Per Minute Limit</th>
                <th class="py-2 px-4 text-left">Daily Limit</th>
              </tr>
            </thead>
            <tbody>
              <tr class="border-b border-gray-700 hover:bg-red-900/20 transition-colors">
                <td class="py-2 px-4">Free</td>
                <td class="py-2 px-4">60 requests</td>
                <td class="py-2 px-4">1,000 requests</td>
              </tr>
              <tr class="border-b border-gray-700 hover:bg-red-900/20 transition-colors">
                <td class="py-2 px-4">Premium</td>
                <td class="py-2 px-4">300 requests</td>
                <td class="py-2 px-4">10,000 requests</td>
              </tr>
              <tr class="hover:bg-red-900/20 transition-colors">
                <td class="py-2 px-4">Business</td>
                <td class="py-2 px-4">1,000 requests</td>
                <td class="py-2 px-4">50,000 requests</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3 class="text-2xl font-bold mb-4 hover:text-[#FF6B2B] transition-colors">Rate Limit Response</h3>
        <pre class="bg-gray-900 p-4 rounded-lg hover:border-[#FF6B2B] hover:border transition-all duration-300">
{
  "error": "rate_limit_exceeded",
  "message": "Rate limit exceeded. Please try again in 60 seconds.",
  "reset_time": "2025-03-17T12:00:00Z"
}
        </pre>
      `,
    },
  };

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      <header className="fixed w-full top-0 z-50 bg-black/80 backdrop-blur-md border-b border-red-900/30">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          {/* Logo ve Başlık */}
          <div className="flex items-center gap-2">
            <a href="/">
              <span className="text-2xl font-bold text-orange-500">
                Authub.tech
              </span>
            </a>
          </div>

          {/* Sağ Menü ve Butonlar */}
          <div className="flex items-center gap-6">
                 <a className="hidden md:block">
              {!isToken ? (
                <a href="LOS">
                  <button className="!rounded-button bg-gradient-to-r from-gray-800 to-gray-950 hover:from-gray-700 hover:to-gray-900 px-6 py-2 cursor-pointer whitespace-nowrap shadow-lg shadow-gray-900/20 border border-gray-900/30">
                    Login / SignUp
                  </button>
                </a>
              ) : (
                <a href="Account">
                  <button className="!rounded-button bg-gradient-to-r from-gray-800 to-gray-950 hover:from-gray-700 hover:to-gray-900 px-6 py-2 cursor-pointer whitespace-nowrap shadow-lg shadow-gray-900/20 border border-gray-900/30">
                    {User.name}
                  </button>
                </a>
              )}
            </a>


            {/* Mobil Menü Butonu */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-2xl cursor-pointer p-2 bg-gray-800 text-white rounded"
            >
              ☰
            </button>
          </div>
        </div>
      </header>

            {isMenuOpen && (
        <div className="fixed top-16 left-0 w-full bg-black/95 backdrop-blur-md z-40 md:hidden !block">
          <div className="flex flex-col items-center gap-4 py-6">
            {!isToken ? (
                <a href="LOS">
                  <button className="!rounded-button bg-gradient-to-r from-gray-800 to-gray-950 hover:from-gray-700 hover:to-gray-900 px-6 py-2 cursor-pointer whitespace-nowrap shadow-lg shadow-gray-900/20 border border-gray-900/30">
                    Login / SignUp
                  </button>
                </a>
              ) : (
                <a href="Account">
                  <button className="!rounded-button bg-gradient-to-r from-gray-800 to-gray-950 hover:from-gray-700 hover:to-gray-900 px-6 py-2 cursor-pointer whitespace-nowrap shadow-lg shadow-gray-900/20 border border-gray-900/30">
                    {User.name}
                  </button>
                </a>
              )}

          </div>
        </div>
      )}

    
      <br></br>
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 bg-gradient-to-r from-[#FF6B2B] to-[#1B2735] text-transparent bg-clip-text hover:scale-105 transition-transform">
            Documentation Of Token Service.
          </h2>

          <div className="grid md:grid-cols-4 gap-8">
            <div className="md:col-span-1 space-y-2">
              {Object.entries(documentationContent).map(([key, { title }]) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`w-full text-left px-4 py-2 rounded-lg transition-all duration-300 cursor-pointer whitespace-nowrap hover:shadow-[0_0_15px_rgba(255,107,43,0.3)] ${
                    activeTab === key
                      ? "bg-red-900/30 text-[#FF6B2B] shadow-[0_0_20px_rgba(255,107,43,0.4)]"
                      : "hover:bg-red-900/20"
                  }`}
                >
                  {title}
                </button>
              ))}
            </div>

            <div className="md:col-span-3 bg-black/30 rounded-xl p-6 border border-red-900/30 hover:border-[#FF6B2B] transition-colors duration-300 hover:shadow-[0_0_30px_rgba(255,107,43,0.2)]">
              <h3 className="text-3xl font-bold mb-6 hover:text-[#FF6B2B] transition-colors">
                {documentationContent[activeTab].title}
              </h3>
              <div
                className="prose prose-invert max-w-none"
                dangerouslySetInnerHTML={{
                  __html: documentationContent[activeTab].content,
                }}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-black border-t border-b border-red-900/30">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 bg-gradient-to-r from-[#FF6B2B] to-[#1B2735] text-transparent bg-clip-text hover:scale-105 transition-transform">
            Example Applications
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-black p-8 rounded-xl backdrop-blur-sm border border-red-900/30 hover:border-[#FF6B2B] hover:shadow-[0_0_30px_rgba(255,107,43,0.3)] transition-all duration-300">
              <img
                src="https://public.readdy.ai/ai/img_res/ab02fe97be37b8a2ed43a1ef495d226b.jpg"
                alt="Mobile App"
                className="w-full h-48 object-cover rounded-lg mb-6 hover:opacity-80 transition-opacity"
              />
              <h3 className="text-2xl font-bold mb-4 hover:text-[#FF6B2B] transition-colors">
                Mobile SDK
              </h3>
              <p className="text-gray-300 mb-4">
                Quickly integrate your mobile application with ready-to-use SDKs
                for iOS and Android.
              </p>
              <button className="!rounded-button bg-gradient-to-r from-[#0B4F6C] to-[#01273F] hover:from-[#0C5C7D] hover:to-[#023047] px-6 py-2 cursor-pointer whitespace-nowrap hover:shadow-[0_0_15px_rgba(11,79,108,0.5)] transition-shadow">
                Explore SDK
              </button>
            </div>

            <div className="bg-black p-8 rounded-xl backdrop-blur-sm border border-red-900/30 hover:border-[#FF6B2B] hover:shadow-[0_0_30px_rgba(255,107,43,0.3)] transition-all duration-300">
              <img
                src="https://public.readdy.ai/ai/img_res/3b167791ee7ac8305a1e7a28e81f783e.jpg"
                alt="Web Dashboard"
                className="w-full h-48 object-cover rounded-lg mb-6 hover:opacity-80 transition-opacity"
              />
              <h3 className="text-2xl font-bold mb-4 hover:text-[#FF6B2B] transition-colors">
                Web Dashboard
              </h3>
              <p className="text-gray-300 mb-4">
                Track your usage statistics with our ready-to-use web dashboard
                component.
              </p>
              <button className="!rounded-button bg-gradient-to-r from-[#0B4F6C] to-[#01273F] hover:from-[#0C5C7D] hover:to-[#023047] px-6 py-2 cursor-pointer whitespace-nowrap hover:shadow-[0_0_15px_rgba(11,79,108,0.5)] transition-shadow">
                See Demo
              </button>
            </div>

            <div className="bg-black p-8 rounded-xl backdrop-blur-sm border border-red-900/30 hover:border-[#FF6B2B] hover:shadow-[0_0_30px_rgba(255,107,43,0.3)] transition-all duration-300">
              <img
                src="https://public.readdy.ai/ai/img_res/0222c2b217c23c32d0587118d192aecd.jpg"
                alt="CLI Tool"
                className="w-full h-48 object-cover rounded-lg mb-6 hover:opacity-80 transition-opacity"
              />
              <h3 className="text-2xl font-bold mb-4 hover:text-[#FF6B2B] transition-colors">
                CLI Tool
              </h3>
              <p className="text-gray-300 mb-4">
                Manage your APIs through the terminal with our command line
                tool.
              </p>
              <button className="!rounded-button bg-gradient-to-r from-[#0B4F6C] to-[#01273F] hover:from-[#0C5C7D] hover:to-[#023047] px-6 py-2 cursor-pointer whitespace-nowrap hover:shadow-[0_0_15px_rgba(11,79,108,0.5)] transition-shadow">
                Download CLI
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TokenDocs;
