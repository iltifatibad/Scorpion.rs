import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import MainPage from "../src/components/ScorpionMain.tsx";
import LogSign from "../src/components/ScorpionLoginSignUp.tsx";
import TokenDocs from "../src/components/ScorpionTokenDocs.tsx";
import Account from "../src/components/ScorpionAccount.tsx";
import TFA from "../src/components/Scorpion2FA.tsx";
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/LOS" element={<LogSign />} />
        <Route path="/TokenDocs" element={<TokenDocs />} />
        <Route path="/Account" element={<Account />} />
        <Route path="/2FA" element={<TFA />} />
      </Routes>
    </Router>
  );
}

export default App;
