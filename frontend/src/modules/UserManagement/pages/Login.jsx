//login page
import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { AppContext } from "../../../shared/context/AppContext";
import { toast } from "react-toastify";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useContext(AppContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    // Hardcoded login for testing
    if (email === "adminins@gmail.com" && password === "admin@12345") {
      const userData = {
        id: 1,
        email: "adminins@gmail.com",
        name: "Admin Instructor",
        role: "Instructor"
      };
      login(userData);
      toast.success("Login successful!");
      navigate("/instructor-home");
    } else if (email === "adminstu@gmail.com" && password === "admin@12345") {
      const userData = {
        id: 2,
        email: "adminstu@gmail.com",
        name: "Admin Student",
        role: "Student"
      };
      login(userData);
      toast.success("Login successful!");
      navigate("/student-home");
    } else {
      toast.error("Invalid email or password");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 border rounded-lg shadow bg-white">
      <h2 className="text-2xl font-bold mb-4">Login</h2>

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border p-2 rounded-md"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border p-2 rounded-md"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700"
        >
          Login
        </button>
      </form>
    </div>
  );
};

export default Login;
