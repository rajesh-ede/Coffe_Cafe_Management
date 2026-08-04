import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./ResetPasswordPage.css";

function ResetPasswordPage() {

  const navigate = useNavigate();
  const location = useLocation();
  const successMessage = location.state?.message || "";
  const [message, setMessage] = useState(successMessage);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    otp: "",
    newPassword: "",
    confirmPassword: ""
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const stateEmail = location.state?.email;
    const emailParam = params.get("email");
    const resolvedEmail = stateEmail || emailParam || "";

    if (resolvedEmail) {
      setFormData((prev) => ({
        ...prev,
        email: resolvedEmail
      }));
    }
  }, [location]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.newPassword !== formData.confirmPassword) {
      setError("Passwords do not match.");
      setMessage("");
      return;
    }

    try {
      const response = await fetch("http://localhost:8080/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          otp: formData.otp,   // ✅ FIXED (was tempPassword ❌)
          newPassword: formData.newPassword
        })
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.error || "We could not reset your password. Check the OTP and try again.");
        setMessage("");
        return;
      }

      setMessage("Password reset successfully. Redirecting you to login...");
      setError("");
      window.setTimeout(() => navigate("/login"), 1200);

    } catch (error) {
      console.error(error);
      setError("The service is unavailable right now. Please try again in a moment.");
      setMessage("");
    }
  };

  return (
    <div className="reset-page">
      <div className="reset-card">
        <h2>Reset Password</h2>

        {message && <p className="success-message">{message}</p>}
        {error && <p className="error-message" role="alert">{error}</p>}

        <form onSubmit={handleSubmit}>

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="otp"
            placeholder="Enter OTP"
            value={formData.otp}
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="newPassword"
            placeholder="New Password"
            value={formData.newPassword}
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />

          <button type="submit">Reset Password</button>
        </form>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
