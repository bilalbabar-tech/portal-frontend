const createAuthApi = (api) => {
  const loginUser = async (body) => api.post("/api/auth/login", body);
  const verifyLoginOTP = async (body) => api.post("/api/auth/verify-otp", body);
  const resendLoginOTP = async (body) => api.post("/api/auth/resend-otp", body);
  const getProfile = async (token) =>
    api.get(
      "/api/auth/fetch-profile",
      token && {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );
  const logOut = async () => {
    return api.post(
      "/api/auth/logout",
      {},
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  };

  return {
    loginUser,
    verifyLoginOTP,
    resendLoginOTP,
    getProfile,
    logOut
  };
};

export default createAuthApi;
