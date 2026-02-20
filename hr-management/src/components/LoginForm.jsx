import { useState } from "react";
import axios from "axios";
import { GoogleLogin } from "@react-oauth/google";
import "./Login.css";

export default function LoginForm() {
  const [isRegister, setIsRegister] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  const [form, setForm] = useState({
    username: "",
    password: "",
    otp: "",
  });
  const [newPassword, setNewPassword] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSendOtp = async () => {
    try {
      const res = await axios.post("http://localhost:5000/api/auth/send-otp", {
        username: form.username,
        password: form.password,
      });
      if (res.data.success) setOtpSent(true);
      alert(res.data.message);
    } catch (err) {
      alert(err.response?.data?.message || "Server error");
    }
  };

  const handleVerifyOtp = async () => {
    try {
      const res = await axios.post("http://localhost:5000/api/auth/verify-otp", {
        username: form.username,
        otp: form.otp,
      });
      if (res.data.success) {
        setOtpSent(false);
        setIsRegister(false);
      }
      alert(res.data.message);
    } catch (err) {
      alert(err.response?.data?.message || "Server error");
    }
  };

  const handleLogin = async () => {
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        username: form.username,
        password: form.password,
      });
      if (res.data.success) {
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", form.username);
        window.location.href = "/dashboard";
      }
    } catch (err) {
      alert(err.response?.data?.message || "Server error");
    }
  };

  const handleForgotSendOtp = async () => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/forgot-password/send-otp",
        { username: form.username }
      );
      if (res.data.success) setOtpSent(true);
      alert(res.data.message);
    } catch (err) {
      alert(err.response?.data?.message || "Server error");
    }
  };

  const handleResetPassword = async () => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/forgot-password/reset",
        {
          username: form.username,
          otp: form.otp,
          newPassword,
        }
      );
      alert(res.data.message);
      setForgotMode(false);
      setOtpSent(false);
    } catch (err) {
      alert(err.response?.data?.message || "Server error");
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const res = await axios.post("http://localhost:5000/api/auth/google", {
        token: credentialResponse.credential,
      });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", res.data.email);
      window.location.href = "/dashboard";
    } catch {
      alert("Google login failed");
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>
          {forgotMode
            ? otpSent
              ? "Reset Password"
              : "Forgot Password"
            : isRegister
            ? otpSent
              ? "Verify OTP"
              : "Register"
            : "Login"}
        </h2>

        
        <div className="field">
          <input
            type="text"
            name="username"
            value={form.username}
            onChange={handleChange}
            required
          />
          <span>Email / Username</span>
        </div>

        
        {!otpSent && !forgotMode && (
          <div className="field">
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
            />
            <span>Password</span>
          </div>
        )}

        
        {otpSent && (
          <div className="field">
            <input
              type="text"
              name="otp"
              value={form.otp}
              onChange={handleChange}
              required
            />
            <span>Enter OTP</span>
          </div>
        )}

        {forgotMode && otpSent && (
          <div className="field">
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <span>New Password</span>
          </div>
        )}

        <div className="button-group">
          {!forgotMode &&
            (isRegister ? (
              otpSent ? (
                <button onClick={handleVerifyOtp}>Verify OTP</button>
              ) : (
                <button onClick={handleSendOtp}>Send OTP</button>
              )
            ) : (
              <button onClick={handleLogin}>Login</button>
            ))}

          {forgotMode &&
            (otpSent ? (
              <button onClick={handleResetPassword}>Reset Password</button>
            ) : (
              <button onClick={handleForgotSendOtp}>Send OTP</button>
            ))}

          {forgotMode && (
            <button
              className="cancel-btn"
              onClick={() => {
                setForgotMode(false);
                setOtpSent(false);
                setForm({ username: "", password: "", otp: "" });
                setNewPassword("");
              }}
            >
              Cancel
            </button>
          )}
        </div>

        {!otpSent && !forgotMode && (
          <div className="google-login-wrapper">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => alert("Google Sign-in Failed")}
              useOneTap
              width="100%"
              size="large"
              shape="rectangular"
              text={isRegister ? "signup_with" : "signin_with"}
              theme="filled_blue"
            />
          </div>
        )}

        {!otpSent && !forgotMode && (
          <>
            <p onClick={() => setIsRegister(!isRegister)} className="toggle">
              {isRegister
                ? "Already have an account? Login"
                : "Don't have an account? Register"}
            </p>
            <p onClick={() => setForgotMode(true)} className="toggle">
              Forgot Password?
            </p>
          </>
        )}
      </div>
    </div>
  );
}





