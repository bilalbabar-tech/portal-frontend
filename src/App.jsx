import { useEffect, useRef } from "react";
import { Route, Routes } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useMutation } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";

import { AuthLayout } from "./layout/AuthLayout";
import { DashboardLayout } from "./layout/Dashboard";
import apis from "./apis";

import {
  logout,
  setUser,
  endSplashLoading,
} from "./redux/slices/authSlice";

import logo from "./assets/pasl-logo.png";
import bnslogo from "./assets/bns-logo.png";

const Root = () => {
  const dispatch = useDispatch();
  const started = useRef(false);

  const { isAuthenticated, splashLoading } = useSelector(
    (state) => state.auth
  );

  const { mutate: mutateProfile } = useMutation({
    mutationFn: () => apis.getProfile(),

    onSuccess: (response) => {
      const result = response?.data;
      if (result?.success && result?.data?.user) {
        dispatch(setUser(result.data));
      } else {
        dispatch(logout());
      }
      dispatch(endSplashLoading());
    },
    onError: () => {
      dispatch(logout());
      dispatch(endSplashLoading());
    },
  });

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    mutateProfile();
  }, [mutateProfile]);

  if (splashLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#0b1120]">
        <div className="flex flex-col items-center gap-8 px-6">
          <div className="flex items-center justify-center gap-6 sm:gap-10">
            <img
              src={logo}
              alt="App Logo"
              className="h-14 w-auto object-contain sm:h-16"
            />

            <div className="ml-7 h-10 w-px bg-slate-700" />

            <img
              src={bnslogo}
              alt="Brand Logo"
              className="w-32 object-contain"
            />
          </div>

          <div className="flex flex-col items-center gap-3">
            <LoaderCircle
              className="animate-spin text-white"
              size={28}
            />

            <p className="text-sm font-medium tracking-wide text-slate-400">
              Loading...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/*"
        element={
          isAuthenticated ? <DashboardLayout /> : <AuthLayout />
        }
      />
    </Routes>
  );
};

export default Root;
