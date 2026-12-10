
import { useMutation } from "@tanstack/react-query";
import { useDispatch } from "react-redux";

import apis from "../apis";
import { logout, setUser, endSplashLoading } from "../redux/slices/authSlice";

export const useGetProfile = () => {
  const dispatch = useDispatch();

  const {
    mutate: getProfile,
    mutateAsync: getProfileAsync,
    isPending,
  } = useMutation({
    mutationFn: () => apis.getProfile(),

    onError: (error) => {
      console.error("Fetch profile error:", error);
      dispatch(logout());
    },

    onSuccess: ({ data }) => {
      if (data?.success) {
        dispatch(setUser(data.data));
        dispatch(endSplashLoading(true));
      } else {
        dispatch(logout());
      }
    },
  });

  return {
    getProfile,
    getProfileAsync,
    isFetchingProfile: isPending,
  };
};
