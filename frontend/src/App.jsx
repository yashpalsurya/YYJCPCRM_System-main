import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Login from "./Componets/Login";
import Signup from "./Componets/Signup";
import AdminPane from "./Componets/Admin";

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/si" element={<AdminPane/>} />
        
      </Routes>
    </Router>
  );
};

export default App;
