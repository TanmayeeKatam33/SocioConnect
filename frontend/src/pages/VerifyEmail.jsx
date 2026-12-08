
import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const { verifyOtp, resendOtp } = useContext(AuthContext);

  const email = searchParams.get("email") || "";

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setTimeout(() => {
      setCountdown((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");

    if (otp.length !== 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const result = await verifyOtp(email, otp);
      if (!result?.registrationToken) throw new Error("Email verification succeeded but the temporary registration session was not returned. Please try again.");
      setVerified(true);
      navigate("/onboarding", { replace: true });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "OTP verification failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");

    try {
      setResending(true);

      await resendOtp(email);

      setCountdown(60);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to resend OTP."
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.icon}>✉️</div>

        <h2 style={styles.heading}>Verify Your Email</h2>

        <p style={styles.description}>
          Enter the 6-digit verification code sent to:
        </p>

        <p style={styles.email}>{email}</p>

        <form onSubmit={handleVerify}>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            maxLength={6}
            style={styles.input}
            disabled={loading || verified}
          />

          <button
            type="submit"
            disabled={loading || verified || !email}
            style={styles.button}
          >
            {loading ? "Verifying..." : "Verify Email"}
          </button>
        </form>

        {error && <p style={styles.error}>{error}</p>}

        {!verified && (
          <div style={styles.resendSection}>
            <p>Didn't receive the OTP?</p>

            <button
              type="button"
              onClick={handleResend}
              disabled={countdown > 0 || resending || !email}
              style={styles.resendButton}
            >
              {resending
                ? "Sending..."
                : countdown > 0
                ? `Resend OTP in ${countdown}s`
                : "Resend OTP"}
            </button>
          </div>
        )}

        <p style={styles.footer}>
          <Link to="/signup" style={styles.link}>
            Back to Registration
          </Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f5f6fa",
    padding: "20px",
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    background: "#fff",
    padding: "35px",
    borderRadius: "14px",
    textAlign: "center",
    boxShadow: "0 5px 25px rgba(0,0,0,0.08)",
  },
  icon: {
    fontSize: "42px",
    marginBottom: "12px",
  },
  heading: {
    fontSize: "25px",
    marginBottom: "12px",
    color: "#222",
  },
  description: {
    color: "#666",
    fontSize: "14px",
  },
  email: {
    fontWeight: "600",
    color: "#333",
    marginBottom: "25px",
    wordBreak: "break-word",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "14px",
    fontSize: "20px",
    letterSpacing: "8px",
    textAlign: "center",
    border: "1px solid #ccc",
    borderRadius: "8px",
    marginBottom: "18px",
  },
  button: {
    width: "100%",
    padding: "14px",
    background: "#4f46e5",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    cursor: "pointer",
  },
  resendSection: {
    marginTop: "22px",
    color: "#666",
    fontSize: "14px",
  },
  resendButton: {
    border: "none",
    background: "none",
    color: "#4f46e5",
    fontWeight: "600",
    cursor: "pointer",
    fontSize: "14px",
  },
  error: {
    color: "#dc2626",
    fontSize: "14px",
    marginTop: "15px",
  },
  footer: {
    marginTop: "25px",
  },
  link: {
    color: "#4f46e5",
    textDecoration: "none",
  },
};

export default VerifyEmail;
