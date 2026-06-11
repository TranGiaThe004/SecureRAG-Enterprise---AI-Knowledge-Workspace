import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import MainLayout from "./components/layout/MainLayout";
import ChatWorkspace from "./pages/ChatWorkspace";
import DocumentManager from "./pages/DocumentManager";
import Login from "./pages/Login";

// Component bảo vệ: Kẻ gác cổng
const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem("token");
  // Nếu không có token, điều hướng ép về trang đăng nhập
  return token ? <>{children}</> : <Navigate to="/login" replace />;
};

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" reverseOrder={false} />

      <Routes>
        {/* Route public không cần đăng nhập */}
        <Route path="/login" element={<Login />} />

        {/* Các Route cần bảo mật được bọc trong PrivateRoute */}
        <Route path="/" element={<PrivateRoute><MainLayout /></PrivateRoute>}>
          <Route index element={<ChatWorkspace />} />
          <Route path="documents" element={<DocumentManager />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;