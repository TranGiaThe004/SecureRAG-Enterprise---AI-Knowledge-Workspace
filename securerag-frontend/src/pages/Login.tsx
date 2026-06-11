import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Lock, User, ArrowRight, Database, Bot, Zap } from "lucide-react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      toast.error("Vui lòng nhập đầy đủ tài khoản và mật khẩu!");
      return;
    }

    setIsLoading(true);
    const toastId = toast.loading("Đang thiết lập kết nối an toàn...");

    try {
      // GIẢ LẬP PHÂN QUYỀN (MOCK RBAC)
      if (username === "admin" && password === "admin") {
         localStorage.setItem("token", "mock_token_admin");
         localStorage.setItem("username", "Admin (Giám Đốc)");
         localStorage.setItem("role", "Admin"); // <-- Lưu Role là Admin
         
         toast.success("Xác thực thành công với quyền Admin!", { id: toastId });
         setTimeout(() => navigate("/"), 800);
      } 
      else if (username === "nhanvien" && password === "123") {
         localStorage.setItem("token", "mock_token_user");
         localStorage.setItem("username", "Nhân Viên A");
         localStorage.setItem("role", "User"); // <-- Lưu Role là User
         
         toast.success("Đăng nhập thành công!", { id: toastId });
         setTimeout(() => navigate("/"), 800);
      }
      else {
         toast.error("Sai tài khoản! (Dùng: admin/admin hoặc nhanvien/123)", { id: toastId });
      }
    } catch (error) {
      toast.error("Đăng nhập thất bại!", { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex w-full bg-white">
      {/* CỘT TRÁI: Form Đăng nhập (Chiếm 40%) */}
      <div className="w-full lg:w-[40%] flex flex-col justify-center px-8 sm:px-16 xl:px-24">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md mx-auto"
        >
          <div className="flex items-center mb-10">
            <ShieldCheck className="w-10 h-10 text-blue-600 mr-3" />
            <span className="text-2xl font-bold text-gray-900 tracking-tight">SecureRAG</span>
          </div>

          <h2 className="text-3xl font-bold text-gray-900 mb-2">Chào mừng trở lại</h2>
          <p className="text-gray-500 mb-8">Đăng nhập để truy cập Trợ lý AI và hệ thống tài liệu nội bộ của doanh nghiệp.</p>

          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tên đăng nhập</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                  <User className="h-5 w-5" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-gray-50 focus:bg-white"
                  placeholder="Nhập tài khoản của bạn (admin)"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mật khẩu</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-gray-50 focus:bg-white"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center cursor-pointer">
                <input type="checkbox" className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer" />
                <span className="ml-2 text-gray-600">Ghi nhớ đăng nhập</span>
              </label>
              <span className="text-blue-600 hover:text-blue-800 font-medium cursor-pointer transition-colors">Quên mật khẩu?</span>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full flex items-center justify-center py-3.5 px-4 rounded-xl text-white font-medium bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all shadow-lg hover:shadow-xl ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {isLoading ? (
                'Đang mã hóa & Kết nối...'
              ) : (
                <>
                  Đăng nhập hệ thống <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>

      {/* CỘT PHẢI: Branding & Graphic (Chiếm 60%) */}
      <div className="hidden lg:flex w-[60%] bg-gray-900 relative overflow-hidden flex-col justify-center items-center p-12">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute top-[20%] right-[-10%] w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative z-10 text-center max-w-2xl"
        >
          <div className="grid grid-cols-3 gap-6 mb-12">
            <div className="bg-gray-800/50 backdrop-blur-md p-6 rounded-2xl border border-gray-700/50 flex flex-col items-center shadow-2xl">
              <Database className="w-10 h-10 text-blue-400 mb-3" />
              <h3 className="text-white font-semibold">Qdrant Vector DB</h3>
              <p className="text-gray-400 text-xs mt-1 text-center">Lưu trữ phân tán</p>
            </div>
            <div className="bg-blue-600/20 backdrop-blur-md p-6 rounded-2xl border border-blue-500/30 flex flex-col items-center shadow-2xl transform scale-110">
              <Bot className="w-12 h-12 text-blue-300 mb-3" />
              <h3 className="text-white font-bold">RAG Engine</h3>
              <p className="text-blue-200 text-xs mt-1 text-center">Truy xuất ngữ cảnh</p>
            </div>
            <div className="bg-gray-800/50 backdrop-blur-md p-6 rounded-2xl border border-gray-700/50 flex flex-col items-center shadow-2xl">
              <Zap className="w-10 h-10 text-yellow-400 mb-3" />
              <h3 className="text-white font-semibold">Real-time</h3>
              <p className="text-gray-400 text-xs mt-1 text-center">Phản hồi tức thì</p>
            </div>
          </div>

          <h2 className="text-4xl font-extrabold text-white mb-6 leading-tight">
            Nền tảng Quản trị Tri thức <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Tích hợp Trí tuệ Nhân tạo</span>
          </h2>
          <p className="text-lg text-gray-300">
            Tìm kiếm, trích xuất và hỏi đáp trên hàng ngàn tài liệu nội bộ với độ chính xác cao nhờ kiến trúc Retrieval-Augmented Generation.
          </p>
        </motion.div>
      </div>
    </div>
  );
}