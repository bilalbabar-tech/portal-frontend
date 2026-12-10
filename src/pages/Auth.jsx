import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ArrowLeft,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { toast } from "react-toastify";

import apis from "../apis";
import { setUser, logout, endSplashLoading } from "../redux/slices/authSlice";

export default function Auth() {
  const [step, setStep] = useState("login");

  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [challengeId, setChallengeId] = useState("");
  const [otp, setOtp] = useState("");

  const [resendTimer, setResendTimer] = useState(60);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Countdown for resend OTP
  useEffect(() => {
    if (step !== "otp" || resendTimer <= 0) return;

    const timer = setTimeout(() => {
      setResendTimer((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [step, resendTimer]);

  // Extract backend response data
  const getResponseData = (response) => {
    return response?.data?.data ?? response?.data ?? {};
  };

  // Login mutation
  const {
    mutate: mutateLogin,
    isPending: loginLoading,
  } = useMutation({
    mutationFn: (body) => apis.loginUser(body),

    onSuccess: (response) => {
      const result = getResponseData(response);

      if (!result?.requiresOTP || !result?.challengeId) {
        toast.error(result?.message || "Unable to start OTP verification.");
        return;
      }

      setChallengeId(result.challengeId);
      setOtp("");
      setResendTimer(60);
      setStep("otp");

      toast.success(result.message || "OTP sent to your email.");
    },

    onError: (error) => {
      toast.error(
        typeof error === "string"
          ? error
          : error?.response?.data?.message ||
          error?.message ||
          "Unable to sign in. Please try again."
      );
    },
  });

  // Verify OTP mutation
  const {
    mutate: mutateVerifyOTP,
    isPending: verifyLoading,
  } = useMutation({
    mutationFn: (body) => apis.verifyLoginOTP(body),

    onSuccess: async (response) => {
      const result = getResponseData(response);

      if (result?.success === false) {
        toast.error(result?.message || "OTP verification failed.");
        return;
      }

      try {
        // HTTP-only accessToken cookie is automatically sent
        // after successful OTP verification.

        const profileResponse = await apis.getProfile();
        const profileResult = getResponseData(profileResponse);

        if (
          !profileResult?.user ||
          profileResult?.success === false
        ) {
          dispatch(logout());
          toast.error("Unable to verify your session.");
          return;
        }

        dispatch(setUser(profileResult));
        dispatch(endSplashLoading());

        setChallengeId("");
        setOtp("");

        toast.success("Login successful!");

        navigate("/", { replace: true });
      } catch (error) {
        dispatch(logout());

        toast.error(
          typeof error === "string"
            ? error
            : error?.message || "Unable to verify your session."
        );
      }
    },

    onError: (error) => {
      toast.error(
        typeof error === "string"
          ? error
          : error?.response?.data?.message ||
          error?.message ||
          "Invalid OTP. Please try again."
      );
    },
  });

  // Resend OTP mutation
  const {
    mutate: mutateResendOTP,
    isPending: resendLoading,
  } = useMutation({
    mutationFn: (body) => apis.resendLoginOTP(body),

    onSuccess: (response) => {
      const result = getResponseData(response);

      if (result?.success === false) {
        toast.error(result?.message || "Unable to resend OTP.");
        return;
      }

      setOtp("");
      setResendTimer(60);

      toast.success(
        result?.message || "A new OTP has been sent to your email."
      );
    },

    onError: (error) => {
      toast.error(
        typeof error === "string"
          ? error
          : error?.response?.data?.message ||
          error?.message ||
          "Unable to resend OTP."
      );
    },
  });

  // Login form submission
  const handleLogin = (event) => {
    event.preventDefault();

    if (!email.trim() || !password) {
      toast.error("Please enter your email and password.");
      return;
    }

    mutateLogin({
      email: email.trim(),
      password,
    });
  };

  // OTP verification
  const handleVerifyOTP = (event) => {
    event.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      toast.error("Please enter a valid 6-digit OTP.");
      return;
    }

    mutateVerifyOTP({
      challengeId,
      otp,
    });
  };

  // Resend OTP
  const handleResendOTP = () => {
    if (!challengeId || resendTimer > 0 || resendLoading) return;

    mutateResendOTP({
      challengeId,
    });
  };

  // Back to login
  const handleBackToLogin = () => {
    setStep("login");
    setChallengeId("");
    setOtp("");
    setResendTimer(60);
  };

  const loading = loginLoading || verifyLoading;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f6f7f9] px-4 py-10 font-sans text-[#191b1f]">

      {/* Background decorations */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-36 h-[360px] w-[360px] rounded-full bg-white blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -right-24 h-[360px] w-[360px] rounded-full bg-[#eceef1] blur-3xl"
      />

      <section className="relative z-10 w-full max-w-[410px]">

        <div className="overflow-hidden rounded-[20px] border border-white bg-white shadow-[0_20px_60px_rgba(24,31,42,0.08),0_2px_8px_rgba(24,31,42,0.03)]">

          <div className="p-6 sm:p-8">

            {/* ================= LOGIN SCREEN ================= */}

            {step === "login" && (
              <>
                <header className="mb-7 text-center">

                  <h1 className="text-[27px] font-semibold tracking-[-0.04em] text-[#191b1f]">
                    Welcome back
                  </h1>

                  <p className="mt-2 text-sm text-[#777d87]">
                    Login to access your portal
                  </p>

                </header>

                <form
                  onSubmit={handleLogin}
                  autoComplete="on"
                  className="space-y-5"
                >

                  {/* Email */}
                  <div>

                    <label
                      htmlFor="email"
                      className="mb-2 block text-[13px] font-medium text-[#343840]"
                    >
                      Email or ID
                    </label>

                    <div className="group relative">

                      <Mail
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#969ba4] transition-colors group-focus-within:text-[#454a53]"
                      />

                      <input
                        id="email"
                        name="email"
                        type="text"
                        value={email}
                        onChange={(event) =>
                          setEmail(event.target.value)
                        }
                        placeholder="Enter your email or ID"
                        required
                        autoComplete="username"
                        disabled={loading}
                        className="w-full rounded-[10px] border border-[#e1e4e8] bg-white py-[13px] pl-10 pr-3.5 text-sm text-[#191b1f] outline-none transition placeholder:text-[#a3a8b0] hover:border-[#c8ccd2] focus:border-[#8b919b] focus:ring-4 focus:ring-[#252a33]/[0.045] disabled:bg-gray-50"
                      />

                    </div>

                  </div>

                  {/* Password */}
                  <div>

                    <label
                      htmlFor="password"
                      className="mb-2 block text-[13px] font-medium text-[#343840]"
                    >
                      Password
                    </label>

                    <div className="group relative">

                      <LockKeyhole
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#969ba4] transition-colors group-focus-within:text-[#454a53]"
                      />

                      <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(event) =>
                          setPassword(event.target.value)
                        }
                        placeholder="Enter your password"
                        required
                        autoComplete="current-password"
                        disabled={loading}
                        className="w-full rounded-[10px] border border-[#e1e4e8] bg-white py-[13px] pl-10 pr-11 text-sm text-[#191b1f] outline-none transition placeholder:text-[#a3a8b0] hover:border-[#c8ccd2] focus:border-[#8b919b] focus:ring-4 focus:ring-[#252a33]/[0.045] disabled:bg-gray-50"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowPassword((current) => !current)
                        }
                        aria-label={
                          showPassword
                            ? "Hide password"
                            : "Show password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[#858b95] transition hover:bg-[#f3f4f6] hover:text-[#252a33]"
                      >
                        {showPassword ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>

                    </div>

                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="group flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#202329] px-4 py-[13px] text-sm font-semibold text-white shadow-[0_4px_10px_rgba(20,24,32,0.12)] transition duration-200 hover:-translate-y-px hover:bg-[#30343b] hover:shadow-[0_7px_16px_rgba(20,24,32,0.16)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#202329]/15 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
                  >

                    {loginLoading && (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    )}

                    {loginLoading ? "Sending OTP..." : "Sign In"}

                  </button>

                </form>
              </>
            )}

            {/* ================= OTP SCREEN ================= */}

            {step === "otp" && (
              <>

                <header className="mb-7 text-center">

                  <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f1f3f6] text-[#303640]">
                    <ShieldCheck size={28} />
                  </div>

                  <h1 className="text-[27px] font-semibold tracking-[-0.04em] text-[#191b1f]">
                    Verify your email
                  </h1>

                  <p className="mt-2 text-sm leading-6 text-[#777d87]">
                    We've sent a 6-digit verification code to
                  </p>

                  <p className="mt-1 break-all text-sm font-semibold text-[#343840]">
                    {email}
                  </p>

                </header>

                <form
                  onSubmit={handleVerifyOTP}
                  className="space-y-6"
                >

                  {/* OTP input */}
                  <div>

                    <label
                      htmlFor="otp"
                      className="mb-3 block text-center text-[13px] font-medium text-[#343840]"
                    >
                      Enter verification code
                    </label>

                    <input
                      id="otp"
                      name="otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      value={otp}
                      onChange={(event) => {
                        const value = event.target.value.replace(
                          /\D/g,
                          ""
                        );

                        setOtp(value.slice(0, 6));
                      }}
                      placeholder="000000"
                      autoFocus
                      required
                      disabled={verifyLoading}
                      className="w-full rounded-[12px] border border-[#e1e4e8] bg-white px-4 py-4 text-center text-[26px] font-semibold tracking-[12px] text-[#202329] outline-none transition placeholder:tracking-[12px] placeholder:text-[#d1d5db] focus:border-[#8b919b] focus:ring-4 focus:ring-[#252a33]/[0.045] disabled:bg-gray-50"
                    />

                    <p className="mt-2 text-center text-xs text-[#9297a0]">
                      Enter the 6-digit code received in your email.
                    </p>

                  </div>

                  {/* Verify button */}
                  <button
                    type="submit"
                    disabled={verifyLoading || otp.length !== 6}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#202329] px-4 py-[13px] text-sm font-semibold text-white shadow-[0_4px_10px_rgba(20,24,32,0.12)] transition duration-200 hover:-translate-y-px hover:bg-[#30343b] disabled:cursor-not-allowed disabled:opacity-60"
                  >

                    {verifyLoading && (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    )}

                    {verifyLoading
                      ? "Verifying..."
                      : "Verify & Sign In"}

                  </button>

                </form>

                {/* Resend OTP */}
                <div className="mt-6 text-center">

                  <p className="text-sm text-[#777d87]">
                    Didn't receive the code?
                  </p>

                  <button
                    type="button"
                    onClick={handleResendOTP}
                    disabled={
                      resendTimer > 0 ||
                      resendLoading ||
                      verifyLoading
                    }
                    className="mt-2 inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#303640] transition hover:text-black disabled:cursor-not-allowed disabled:text-[#a3a8b0]"
                  >

                    {resendLoading && (
                      <RefreshCw
                        size={14}
                        className="animate-spin"
                      />
                    )}

                    {resendLoading
                      ? "Sending..."
                      : resendTimer > 0
                        ? `Resend OTP in ${resendTimer}s`
                        : "Resend OTP"}

                  </button>

                </div>

                {/* Back to login */}
                <button
                  type="button"
                  onClick={handleBackToLogin}
                  disabled={verifyLoading || resendLoading}
                  className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 border-t border-[#f0f1f3] pt-5 text-sm font-medium text-[#777d87] transition hover:text-[#202329] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ArrowLeft size={16} />
                  Back to login
                </button>

              </>
            )}

          </div>

          {/* Footer */}
          <div className="border-t border-[#f0f1f3] bg-[#fcfcfd] px-6 py-3.5 text-center sm:px-8">

            <p className="text-[11px] text-[#9297a0]">
              Authorized company access only
            </p>

          </div>

        </div>

      </section>
    </main>
  );
}
