// The exported code uses Tailwind CSS. Install Tailwind CSS in your dev environment to ensure all styles work.
import React, { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import * as echarts from "echarts";
import { createUserToken } from "../middleware/createtoken.js";
const App: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [currentView, setCurrentView] = useState<"profile" | "docs" | "token">(
    "profile",
  );
  const [userData, setUserData] = useState({
    id: 0,
    firstName: "",
    lastName: "",
    email: "",
    company: "",
    token: "",
    tfa: "",
    tokenusage: 0,
  });

  

  const handleButtonToken = async () => {
    const id = window.sessionStorage.getItem("id");
    const token = window.sessionStorage.getItem("token");
    if (!id) return;

    try {
      const newToken = await createUserToken(id,token);
      // Token hem generatedToken yerine userData.token olarak güncelleniyor
      setUserData((prev) => ({
        ...prev,
        token: newToken,
      }));
      console.log(newToken);
    } catch (err) {
      console.error("Error", err);
    }
  };

  const handleButtonClickForTfa = async () => {
    sessionStorage.setItem("email", userData.email);
    const email = window.sessionStorage.getItem("email");
    const token = window.sessionStorage.getItem("token");
    if (userData.tfa === "Activate Profile") {
      const sendOtp = await fetch(
        "https://api.authub.tech/sendotp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: token,
          },
          body: JSON.stringify({ email: email }),
        },
      );

      setTimeout(() => {
      window.location.href = "/2FA";
    }, 1000);
      // window.location.href = "/2FA";
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      const token = window.sessionStorage.getItem("token");
      const id = window.sessionStorage.getItem("id");
      if (!token) {
        setTimeout(() => {
          window.location.href = "/";
        }, 1000);
        return;
      }

      let dataResponse = await fetch(
        "https://api.authub.tech/user/get/data",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: token,
          },
        },
      );

       if (dataResponse.status == 401) {
        const new_token = await dataResponse.json();
        console.log(new_token.token)
        window.sessionStorage.setItem("token", new_token.token);

        dataResponse = await fetch("https://api.authub.tech/user/get/data", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `${window.sessionStorage.getItem("token")}`,
          },
        });
      }


      const result = await dataResponse.json();

      setUserData({
        id: result.id || 0,
        firstName: result.name || "",
        lastName: result.surname || "",
        email: result.email || "",
        company: result.company || "",
        token: "", // Tokenı boş bırakıyoruz, fetchStatistics içinde güncellenecek
        tfa: result.tfa || "",
        tokenusage: result.tokenusage,
      });

      // Token istatistiklerini çek ve userData.token'ı güncelle
      await fetchStatistics();
      };
        fetchData();
  }, []);

  
  const userProfile = {
    apiUsage: {
      today: {
        "Data API": userData.tokenusage,
        "Login API": 0,
        "Auth API": 0,
      },
      // thisWeek: {
      //   "Data API": 15678,
      //   "Analytics API": 9876,
      //   "Auth API": 5432,
      // },
      // thisMonth: {
      //   "Data API": 45678,
      //   "Analytics API": 34567,
      //   "Auth API": 23456,
      // },
    },
  };

  const fetchStatistics = async () => {
    const id = window.sessionStorage.getItem("id");
    if (!id) return;

    const statisticsResponse = await fetch(
      "https://api.authub.tech/user/get/tokendata",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: id,
        },
             },
    );

    if (!statisticsResponse.ok) {
      console.error("Statistics fetch failed");
      return;
    }

    const statistics_result = await statisticsResponse.json();

    setUserData((prev) => ({
      ...prev,
      token: statistics_result.token || "",
    }));
  };

  useEffect(() => {
    if (currentView === "docs") {
      const chart = echarts.init(document.getElementById("apiChart"));
      const option = {
        animation: false,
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
        series: [
          {
            data: [100, 10000, 50000],
            type: "bar",
            barWidth: "40%",
          },
        ],
      };
      chart.setOption(option);
    }
    if (currentView === "profile") {
      const usageChart = echarts.init(document.getElementById("usageChart"));
      const usageOption = {
        animation: false,
        tooltip: {
          trigger: "axis",
          axisPointer: {
            type: "shadow",
          },
        },
        legend: {
          data: ["Today", "This Week", "This Month"],
          textStyle: {
            color: "#fff",
          },
        },
        grid: {
          left: "3%",
          right: "4%",
          bottom: "3%",
          containLabel: true,
        },
        xAxis: {
          type: "category",
          data: ["Token API", "Login API", "SignUp API"],
          axisLabel: {
            color: "#fff",
          },
        },
        yAxis: {
          type: "value",
          axisLabel: {
            color: "#fff",
          },
        },
        series: [
          {
            name: "Today",
            type: "bar",
            data: [userData.tokenusage, 0, 0],
            color: "#FF6B2B",
          },
         {/* {
            name: "This Week",
            type: "bar",
            data: [0, 0, 0],
            color: "#0B4F6C",
          },
          {
            name: "This Month",
            type: "bar",
            data: [0, 0, 0],
            color: "#7F1D1D",
          }, */}
        ],
      };
      usageChart.setOption(usageOption);
    }
  }, [currentView, userData.tokenusage]);

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      <nav className="bg-black/50 backdrop-blur-lg border-b border-red-900/30 fixed w-full z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-8">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-[#FF6B2B] to-[#1B2735] text-transparent bg-clip-text">
              <a href="/">Authub Analytics</a>
            </h1>
            <div className="space-x-4">
              <button
                onClick={() => setCurrentView("profile")}
                className={`!rounded-button px-4 py-2 cursor-pointer whitespace-nowrap ${
                  currentView === "profile"
                    ? "bg-red-900/30 text-[#FF6B2B]"
                    : "hover:text-[#FF6B2B]"
                } transition-colors`}
              >
                My Profile
              </button>

              <button
                onClick={() => setCurrentView("token")}
                className={`!rounded-button px-4 py-2 cursor-pointer whitespace-nowrap ${
                  currentView === "token"
                    ? "bg-red-900/30 text-[#FF6B2B]"
                    : "hover:text-[#FF6B2B]"
                } transition-colors`}
              >
                Token API
              </button>
            </div>
          </div>
        </div>
      </nav>
      <div className="pt-20">
        {currentView === "profile" && (
          <section className="py-20 px-4">
            <div className="max-w-7xl mx-auto">
              <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-1">
                  <div className="bg-black p-8 rounded-xl border border-red-900/30 hover:border-[#FF6B2B] transition-all duration-300">
                    <div className="text-center mb-6">
                    {/*  <img
                        src="https://public.readdy.ai/ai/img_res/fa4b564308119c94026b72cc7d49c0b0.jpg"
                        alt="Profile"
                        className="w-32 h-32 rounded-full mx-auto mb-4 border-4 border-[#FF6B2B]/20 hover:border-[#FF6B2B] transition-colors"
                      /> */}
                      <h2 className="text-2xl font-bold">{userData.id}</h2>

                      <h2 className="text-2xl font-bold">
                        {userData.firstName} {userData.lastName}
                      </h2>
                      <p className="text-gray-400">{userData.company}</p>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center space-x-3">
                        <i className="fas fa-envelope text-[#FF6B2B]"></i>
                        <span>{userData.email}</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <i className="fas fa-building text-[#FF6B2B]"></i>
                        <span>{userData.company}</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <i className="fas fa-clock text-[#FF6B2B]"></i>
                        <span>Member since March 2025</span>
                      </div>
                    </div>
                  </div>

                   <div className="bg-black mt-8 rounded-xl border border-red-900/30 hover:border-[#FF6B2B] transition-all duration-300">
                    <div className="text-center ">
                       <button className="w-full h-full bg-[#FF6B2B] hover:bg-[#e65a24] text-white font-bold py-5 rounded-xl transition-colors duration-300"
                         onClick={handleButtonClickForTfa}>
                                  {userData.tfa}
                        </button>
                    </div>
                  </div>




                
                </div>
                <div className="md:col-span-2">
                  <div className="bg-black p-8 rounded-xl border border-red-900/30 hover:border-[#FF6B2B] transition-all duration-300 mb-8">
                    <h3 className="text-2xl font-bold mb-6">
                      API Usage Statistics
                    </h3>
                    <div id="usageChart" className="w-full h-[400px]"></div>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="bg-black p-6 rounded-xl border border-red-900/30 hover:border-[#FF6B2B] transition-all duration-300">
                      <h4 className="text-lg font-semibold mb-2">
                        Today's Usage
                      </h4>
                      <div className="space-y-2">
                        {Object.entries(userProfile.apiUsage.today).map(
                          ([api, count]) => (
                            <div
                              key={api}
                              className="flex justify-between items-center"
                            >
                              <span className="text-gray-400">{api}</span>
                              <span className="font-bold">{count}</span>
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                 {/*   <div className="bg-black p-6 rounded-xl border border-red-900/30 hover:border-[#FF6B2B] transition-all duration-300">
                      <h4 className="text-lg font-semibold mb-2">This Week</h4>
                      <div className="space-y-2">
                        {Object.entries(userProfile.apiUsage.thisWeek).map(
                          ([api, count]) => (
                            <div
                              key={api}
                              className="flex justify-between items-center"
                            >
                              <span className="text-gray-400">{api}</span>
                              <span className="font-bold">{count}</span>
                            </div>
                          ),
                        )}
                      </div>
                    </div> 
                    <div className="bg-black p-6 rounded-xl border border-red-900/30 hover:border-[#FF6B2B] transition-all duration-300">
                      <h4 className="text-lg font-semibold mb-2">This Month</h4>
                      <div className="space-y-2">
                        {Object.entries(userProfile.apiUsage.thisMonth).map(
                          ([api, count]) => (
                            <div
                              key={api}
                              className="flex justify-between items-center"
                            >
                              <span className="text-gray-400">{api}</span>
                              <span className="font-bold">{count}</span>
                            </div>
                          ),
                        )}
                      </div>
                    </div> */}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {currentView === "token" && (
          <section className="py-20 px-4">
            <div className="max-w-7xl mx-auto">
              <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-1">
                  <div className="bg-black p-8 rounded-xl border border-red-900/30 text-center text-white">
                    <h2 className="text-xl font-bold"> WARNING !</h2>
                    <p className="text-gray-400 mt-2"> Don't Share Token With Anyone </p>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <div className="bg-black p-8 rounded-xl border border-red-900/30 hover:border-[#FF6B2B] transition-all duration-300 text-white">
                    <h3 className="text-2xl font-bold mb-6">Create Token</h3>

                    {userData.token && (
                      <p className="mt-4 text-lg overflow-auto">
                        <span className="text-gray-400">Token:</span>{" "}
                        <span className="font-mono inline-block whitespace-nowrap">
                          {userData.token}
                        </span>
                      </p>
                    )}

                    <button
                      onClick={handleButtonToken}
                      className="bg-[#FF6B2B] hover:bg-orange-600 text-white font-bold py-2 px-4 rounded transition"
                    >
                      Create Token
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
export default App;
