import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function MainLayout() {
  return (
    <div className="flex h-screen w-full bg-gray-50 overflow-hidden">
      {/* Cột trái: Menu điều hướng cố định */}
      <Sidebar />

      {/* Cột phải: Nội dung chính có thể cuộn */}
      <main className="flex-1 h-full overflow-y-auto">
        <Outlet /> {/* Nơi các trang con (Chat, Docs) sẽ được render */}
      </main>
    </div>
  );
}