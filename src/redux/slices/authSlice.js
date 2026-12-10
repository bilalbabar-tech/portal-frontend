import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  splashLoading: true,
  isAuthenticated: false,
  user: null,
  permissions: [],
  role: "",
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    endSplashLoading: (state) => {
      state.splashLoading = false;
    },

    setUser: (state, action) => {
      const data = action.payload;

      state.user = data?.user || null;
      state.permissions = data.permissions;
      state.role = data?.user?.role || "";
      // state.permissions =
      //   data?.user?.additionalRole?.[0]?.assignedPermissions ||
      //   data?.permissions ||
      //   [];
      state.isAuthenticated = !!data?.user;
    },

    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.permissions = [];
      state.role = "";
      state.splashLoading = false;
    },
  },
});

export const { logout, setUser, endSplashLoading } = authSlice.actions;

export default authSlice.reducer;