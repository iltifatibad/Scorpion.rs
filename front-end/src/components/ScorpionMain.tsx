import React, { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import * as echarts from "echarts";
import { SlSocialTwitter } from "react-icons/sl";
import { TiSocialGithub } from "react-icons/ti";
import { TiSocialLinkedin } from "react-icons/ti";
const MainPage: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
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
      let data = await fetch("http://127.0.0.1:8000/api/user/get/data", {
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

        data = await fetch("http://127.0.0.1:8000/api/user/get/data", {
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
  useEffect(() => {
    const chart = echarts.init(document.getElementById("apiChart"));
    const option = {
      animation: true,
      color: ["#DC2626", "#7F1D1D"],
      tooltip: {
        trigger: "axis",
      },
      xAxis: {
        type: "category",
        data: ["Free", "Premium", "Business"],
      },
      yAxis: {
        type: "value",
        name: "API Limit",
      },
      grid: {
        containLabel: true,
      },
      series: [
        {
          data: [100, 50000, 1000000],
          type: "bar",
          barWidth: "40%",
        },
      ],
    };
    chart.setOption(option);
  }, []);
  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-[200%] h-[1px] bg-gradient-to-r from-transparent via-red-600/30 to-transparent top-1/4 left-0 transform -rotate-6 animate-wave"></div>
        <div className="absolute w-[200%] h-[1px] bg-gradient-to-r from-transparent via-red-600/30 to-transparent top-2/4 left-0 transform rotate-3 animate-wave-slow"></div>
        <div className="absolute w-[200%] h-[1px] bg-gradient-to-r from-transparent via-red-600/30 to-transparent top-3/4 left-0 transform -rotate-2 animate-wave-slower"></div>
      </div>
      {/* Header */}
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
                Authub.tech
              </span>
            </a>
          </div>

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
            // <button className="!rounded-button bg-gradient-to-r from-gray-800 to-gray-950 hover:from-gray-700 hover:to-gray-900 px-6 py-2 cursor-pointer whitespace-nowrap shadow-lg shadow-gray-900/20 border border-gray-900/30">
            //   Login / Sign Up
            // </button>
            //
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
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-8 text-orange-500">
            Secure API Management
          </h1>
          <p className="text-xl md:text-2xl mb-12 text-gray-300 max-w-3xl mx-auto">
            Welcome to Scorpion.rs for modern and secure API token management.
            We offer the best solution for your projects.
          </p>
        </div>
      </section>
      {/* Services Section */}
      <section className="py-20 px-4 bg-black/30 border-t border-b border-red-900/30">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 text-orange-500">
            Our Services
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-black p-8 rounded-xl backdrop-blur-sm hover:scale-105 transition-transform cursor-pointer border border-orange-500/30">
              <i className="fas fa-key text-4xl text-orange-500 mb-4"></i>
              <h3 className="text-2xl font-bold mb-4">Token Service</h3>
              <p className="text-gray-300">
                Secure and scalable API token management solution.
              </p>
              <p className="text-orange-500"> Create A Secure Token </p>
              <p className="text-orange-500"> Manage Your Tokens </p>
              <p className="text-orange-500"> Daily Analytics </p>
              <p className="text-orange-500"> Easy User Interface </p>
              <br></br>
              <a href="TokenDocs">
                <button className="!rounded-button w-full bg-gradient-to-r from-[#ff8f00] to-[#ffb200] hover:from-[#0C5C7D] hover:to-[#023047] py-3 cursor-pointer whitespace-nowrap shadow-lg shadow-[#0B4F6C]/20">
                  Read Documentation
                </button>
              </a>
            </div>
            <div className="bg-black p-8 rounded-xl backdrop-blur-sm hover:scale-105 transition-transform cursor-pointer border border-orange-500/30">
              <i className="fas fa-sign-in-alt text-4xl text-gray-600 mb-4"></i>
              <h3 className="text-2xl font-bold mb-4">Login Service</h3>
              <p className="text-gray-300">Secure user Login system.</p>
              <br></br>
              <p className="text-orange-500">
                {" "}
                Create A Secure Login System For Ur Web{" "}
              </p>
              <p className="text-orange-500"> Manage Your Users </p>
              <p className="text-orange-500"> Daily Analytics </p>
              <p className="text-orange-500"> Easy User Interface </p>
              <br></br>
              <a href="LoginDocs">
                <button className="!rounded-button w-full bg-gradient-to-r from-[#ff8f00] to-[#ffb200] hover:from-[#0C5C7D] hover:to-[#023047] py-3 cursor-pointer whitespace-nowrap shadow-lg shadow-[#0B4F6C]/20">
                  Read Documentation
                </button>
              </a>
            </div>
            <div className="bg-black p-8 rounded-xl backdrop-blur-sm hover:scale-105 transition-transform cursor-pointer border border-orange-500/30">
              <i className="fas fa-user-plus text-4xl text-gray-600 mb-4"></i>
              <h3 className="text-2xl font-bold mb-4">SignUp Service</h3>
              <p className="text-gray-300">Easy and fast user SignUp system.</p>
              <br></br>
              <p className="text-orange-500">
                {" "}
                Create A Secure SignUp System For Ur Web{" "}
              </p>
              <p className="text-orange-500"> Manage Your Users </p>
              <p className="text-orange-500"> Daily Analytics </p>
              <p className="text-orange-500"> Easy User Interface </p>
              <br></br>
              <a href="SignUpDocs">
                <button className="!rounded-button w-full bg-gradient-to-r from-[#ff8f00] to-[#ffb200] hover:from-[#0C5C7D] hover:to-[#023047] py-3 cursor-pointer whitespace-nowrap shadow-lg shadow-[#0B4F6C]/20">
                  Read Documentation
                </button>
              </a>
            </div>
          </div>
        </div>
      </section>
      {/* API Usage Chart */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 text-orange-500">
            API Usage Limits
          </h2>
          <div className="w-full max-w-[90vw] h-[300px] sm:h-[400px] mx-auto relative">
            <div id="apiChart" className="w-full h-full min-w-[60px]"></div>
          </div>
        </div>
      </section>
      {/* Pricing Section */}
      <section className="py-20 px-4 bg-black/30 border-t border-b border-red-900/30">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 text-orange-500">
            Pricing
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-black p-8 rounded-xl backdrop-blur-sm border border-orange-500/30">
              <h3 className="text-2xl font-bold mb-4">Free</h3>
              <div className="text-4xl font-bold mb-8">
                $0<span className="text-xl text-gray-400">/month</span>
              </div>
              <ul className="space-y-4 mb-8">
                <li>
                  <i className="fas fa-check text-orange-500 mr-2"></i>100 API
                  Requests Per/Month
                </li>
                <li>
                  <i className="fas fa-check text-orange-500 mr-2"></i>Basic
                  Support
                </li>
                <li>
                  <i className="fas fa-check text-orange-500 mr-2"></i>Standard
                  Security
                </li>
              </ul>
              <button className="!rounded-button w-full bg-gradient-to-r from-[#0B4F6C] to-[#01273F] hover:from-[#0C5C7D] hover:to-[#023047] py-3 cursor-pointer whitespace-nowrap shadow-lg shadow-[#0B4F6C]/20">
                Start Now
              </button>
            </div>
            <div className="bg-gradient-to-br from-black/40 to-[#1B2735]/40 p-8 rounded-xl backdrop-blur-sm transform scale-105 border-2 border-gray-600">
              <h3 className="text-2xl font-bold mb-4">Premium</h3>
              <div className="text-4xl font-bold mb-8">
                $19.99<span className="text-xl text-gray-400">/month</span>
              </div>
              <ul className="space-y-4 mb-8">
                <li>
                  <i className="fas fa-check text-orange-500 mr-2"></i>10,000
                  API Requests Per/Month
                </li>
                <li>
                  <i className="fas fa-check text-orange-500 mr-2"></i>Priority
                  Support
                </li>
                <li>
                  <i className="fas fa-check text-orange-500 mr-2"></i>Advanced
                  Security
                </li>
              </ul>
              <button className="!rounded-button w-full bg-gradient-to-r from-[#0B4F6C] to-[#01273F] hover:from-[#0C5C7D] hover:to-[#023047] py-3 cursor-pointer whitespace-nowrap shadow-lg shadow-[#0B4F6C]/20">
                Start Now
              </button>
            </div>
            <div className="bg-black p-8 rounded-xl backdrop-blur-sm border border-orange-500/30">
              <h3 className="text-2xl font-bold mb-4">Enterprise</h3>
              <div className="text-4xl font-bold mb-8">
                $99.99<span className="text-xl text-gray-400">/month</span>
              </div>
              <ul className="space-y-4 mb-8">
                <li>
                  <i className="fas fa-check text-orange-500 mr-2"></i>Unlimited
                  API Requests
                </li>
                <li>
                  <i className="fas fa-check text-orange-500 mr-2"></i>24/7
                  Support
                </li>
                <li>
                  <i className="fas fa-check text-orange-500 mr-2"></i>
                  Enterprise Security
                </li>
              </ul>
              <button className="!rounded-button w-full bg-gradient-to-r from-[#0B4F6C] to-[#01273F] hover:from-[#0C5C7D] hover:to-[#023047] py-3 cursor-pointer whitespace-nowrap shadow-lg shadow-[#0B4F6C]/20">
                Contact Us
              </button>
            </div>
          </div>
        </div>
      </section>
      {/* Footer */}
      <footer className="bg-black/80 py-12 px-4 border-t border-red-900/30">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <img
                src="https://public.readdy.ai/ai/img_res/df13576421dc1cb8245dadad4ee61267.jpg"
                alt="Scorpion Logo"
                className="w-9 h-9 object-cover"
              />
              <span className="text-xl font-bold text-orange-500">
                Scorpion.rs
              </span>
            </div>
            <p className="text-gray-400">
              Modern And Secure API Management System.
            </p>
          </div>
          <div>
            <h4 className="text-lg font-bold mb-4">Services</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <a
                  href="#"
                  className="hover:text-gray-600 transition-colors cursor-pointer"
                >
                  Token Service
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="hover:text-gray-600 transition-colors cursor-pointer"
                >
                  Login Service
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="hover:text-gray-600 transition-colors cursor-pointer"
                >
                  SignUp Service
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-bold mb-4">Contact</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <i className="fas fa-envelope mr-2"></i>contact@scorpion.rs
              </li>
              <li>
                <i className="fas fa-map-marker-alt mr-2"></i>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-bold mb-4">Social Media</h4>

            <div className="flex gap-4">
              <a
                href="#"
                className="flex items-center gap-2 text-2xl hover:text-gray-600 transition-colors cursor-pointer"
              >
                <SlSocialTwitter />
                Twitter
                <i className="fab fa-twitter"></i>
              </a>
            </div>

            <a
              href="#"
              className="flex items-center gap-2 text-2xl hover:text-gray-600 transition-colors cursor-pointer"
            >
              <TiSocialGithub />
              Github
              <i className="fab fa-twitter"></i>
            </a>

            <a
              href="#"
              className="flex items-center gap-2 text-2xl hover:text-gray-600 transition-colors cursor-pointer"
            >
              <TiSocialLinkedin />
              LinkedIn
              <i className="fab fa-twitter"></i>
            </a>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-8 pt-8 border-t border-gray-800 text-center text-gray-400">
          <p>&copy; 2025 Scorpion.rs. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};
export default MainPage;
