import { Navigate, Route, Routes } from "react-router-dom";
import Auth from "../../pages/Auth";

export const AuthLayout = () => {
  return (
    <Routes>
      <Route path="/login" element={<Auth />} />
      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />
    </Routes>
  );
};