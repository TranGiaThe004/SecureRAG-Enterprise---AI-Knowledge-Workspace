import axios from 'axios';
import toast from 'react-hot-toast';

// Đảm bảo cổng này khớp với cổng chạy Swagger Backend C# của em (VD: 5295)
const API_BASE_URL = 'http://localhost:5295/api';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 1. REQUEST INTERCEPTOR: Tự động đính kèm Token trước khi gửi API
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 2. RESPONSE INTERCEPTOR: Bắt lỗi tập trung (Global Error Handling)
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const status = error.response.status;
      
      switch (status) {
        case 401: // Unauthorized (Chưa đăng nhập hoặc Token hết hạn)
          toast.error("Phiên đăng nhập hết hạn! Vui lòng đăng nhập lại.");
          localStorage.removeItem('token');
          window.location.href = '/login'; // Ép văng ra trang đăng nhập
          break;
        case 403: // Forbidden (Không có quyền)
          toast.error("Bạn không có quyền (RBAC) để thực hiện hành động này!");
          break;
        case 413: // Payload Too Large
          toast.error("File tải lên quá lớn! Vui lòng chọn file nhỏ hơn.");
          break;
        default:
          // Bắt các lỗi do C# quăng ra bằng BadRequest (400) hoặc lỗi hệ thống (500)
          const errorMsg = typeof error.response.data === 'string' 
            ? error.response.data 
            : "Có lỗi xảy ra từ máy chủ!";
          toast.error(`Lỗi: ${errorMsg}`);
          break;
      }
    } else {
      toast.error("Không thể kết nối đến Máy chủ AI!");
    }
    return Promise.reject(error);
  }
);

export default axiosClient;