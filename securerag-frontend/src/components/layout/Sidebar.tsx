import { NavLink, useNavigate } from "react-router-dom";
import { MessageSquare, FolderKanban, ShieldCheck, LogOut } from "lucide-react";

export default function Sidebar() {
  const navigate = useNavigate();
  const username = localStorage.getItem("username") || "User";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    navigate("/login");
  };

  return (
    <aside className="w-64 h-screen bg-gray-900 text-gray-300 flex flex-col justify-between">
      <div>
        <div className="h-16 flex items-center px-6 border-b border-gray-800">
          <ShieldCheck className="w-8 h-8 text-blue-500 mr-3" />
          <h1 className="text-xl font-bold text-white tracking-wide">SecureRAG</h1>
        </div>

        <nav className="flex-1 py-6 px-3 space-y-2">
          <NavLink to="/" className={({ isActive }) => `flex items-center px-4 py-3 rounded-lg transition-colors ${isActive ? "bg-blue-600 text-white" : "hover:bg-gray-800 hover:text-white"}`}>
            <MessageSquare className="w-5 h-5 mr-3" /> <span className="font-medium">AI Assistant</span>
          </NavLink>

          <NavLink to="/documents" className={({ isActive }) => `flex items-center px-4 py-3 rounded-lg transition-colors ${isActive ? "bg-blue-600 text-white" : "hover:bg-gray-800 hover:text-white"}`}>
            <FolderKanban className="w-5 h-5 mr-3" /> <span className="font-medium">Document Manager</span>
          </NavLink>
        </nav>
      </div>

      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center justify-between bg-gray-800 p-3 rounded-lg">
           <div className="text-sm">
             <p className="text-gray-400 text-xs">Logged in as</p>
             <p className="font-bold text-white truncate max-w-[100px]">{username}</p>
           </div>
           <button onClick={handleLogout} className="p-2 bg-gray-700 hover:bg-red-600 text-gray-300 hover:text-white rounded-md transition-colors" title="Logout">
             <LogOut className="w-4 h-4" />
           </button>
        </div>
      </div>
    </aside>
  );
}