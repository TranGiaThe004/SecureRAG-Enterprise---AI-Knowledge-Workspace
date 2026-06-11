import { useState, useEffect, useMemo } from "react";
import { UploadCloud, FileText, CheckCircle2, Clock, ShieldAlert, Database, Trash2, Search, Lock } from "lucide-react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import axiosClient from "../api/axiosClient";

export default function DocumentManager() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetRoles, setTargetRoles] = useState("");
  const [documents, setDocuments] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  
  // STATE TÌM KIẾM
  const [searchQuery, setSearchQuery] = useState("");

  // LẤY QUYỀN CỦA USER TỪ LOCALSTORAGE
  const userRole = localStorage.getItem("role") || "User";
  const isAdmin = userRole === "Admin";

  const fetchDocuments = async () => {
    try {
      const response = await axiosClient.get("/Documents");
      setDocuments(response.data);
    } catch (error) {
      toast.error("Error loading documents from Server!");
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) setSelectedFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("targetRoles", targetRoles);

    setIsUploading(true);
    const toastId = toast.loading("Processing & Vectorizing Document...");

    try {
      await axiosClient.post("/Documents/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("System has successfully learned the document!", { id: toastId });
      setSelectedFile(null);
      setTargetRoles("");
      fetchDocuments();
    } catch (error: any) {
      console.error(error);
      const errorMsg = typeof error.response?.data === 'string' 
          ? error.response.data 
          : "An error occurred during upload! Please check again.";
      toast.error(errorMsg, { id: toastId });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to delete the document "${title}"? This will also wipe it from the AI's memory.`)) {
      return;
    }
    const toastId = toast.loading("Deleting document and purging AI vectors...");
    try {
      await axiosClient.delete(`/Documents/${id}`);
      toast.success("Document completely removed!", { id: toastId });
      fetchDocuments();
    } catch (error) {
      toast.error("Failed to delete document.", { id: toastId });
    }
  };

  // LỌC TÀI LIỆU THEO TỪ KHÓA TÌM KIẾM
  const filteredDocs = useMemo(() => {
    return documents.filter(doc => 
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (doc.roles && doc.roles.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [documents, searchQuery]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="p-8 max-w-7xl mx-auto space-y-8"
    >
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-indigo-700 flex items-center">
          <Database className="w-8 h-8 mr-3 text-blue-600" />
          Enterprise Knowledge Base
        </h1>
        <p className="text-gray-500 mt-2 font-medium">Manage internal documents and configure Role-Based Access Control (RBAC) for AI RAG.</p>
      </div>

      {/* CHỈ HIỂN THỊ KHU VỰC UPLOAD NẾU LÀ ADMIN */}
      {isAdmin ? (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
          {/* Background Decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full mix-blend-multiply filter blur-3xl opacity-50 transform translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>

          <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center relative z-10">
            <UploadCloud className="w-6 h-6 mr-2 text-blue-600" /> Upload New Document
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative z-10">
            {/* Left Column: Drag & Drop */}
            <div className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-all cursor-pointer relative ${selectedFile ? 'border-blue-400 bg-blue-50/50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'}`}>
              <input type="file" accept=".pdf" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" disabled={isUploading}/>
              
              {!selectedFile ? (
                <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4 shadow-inner">
                    <UploadCloud className="w-8 h-8" />
                  </div>
                  <p className="text-gray-700 font-semibold text-lg">Drag and drop PDF file here</p>
                  <p className="text-sm text-gray-500 mt-1">or click to browse (Max 50MB)</p>
                </motion.div>
              ) : (
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center">
                  <FileText className="w-16 h-16 text-blue-600 mb-4" />
                  <span className="font-bold text-gray-800 truncate max-w-[250px]">{selectedFile.name}</span>
                  <span className="text-sm text-green-600 font-medium mt-2 flex items-center"><CheckCircle2 className="w-4 h-4 mr-1"/> File received</span>
                </motion.div>
              )}
            </div>

            {/* Right Column: Form Config */}
            <div className="flex flex-col justify-center space-y-6">
              <div className="bg-orange-50 p-5 rounded-xl border border-orange-100">
                <label className="block text-sm font-bold text-gray-800 mb-2 flex items-center">
                  <ShieldAlert className="w-5 h-5 mr-2 text-orange-500" /> Configure Access Roles (RBAC)
                </label>
                <input 
                  type="text" 
                  placeholder="Ex: HR, IT, Admin (Leave blank = Public)" 
                  value={targetRoles} 
                  onChange={(e) => setTargetRoles(e.target.value)} 
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white transition-all shadow-sm" 
                  disabled={isUploading}
                />
                <p className="text-xs text-gray-500 mt-2 font-medium">Only users belonging to these roles can query this document.</p>
              </div>

              <button 
                onClick={handleUpload} 
                disabled={!selectedFile || isUploading} 
                className={`w-full py-4 rounded-xl font-bold text-white transition-all shadow-lg flex justify-center items-center ${selectedFile && !isUploading ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl transform hover:-translate-y-0.5" : "bg-gray-300 cursor-not-allowed shadow-none"}`}
              >
                {isUploading ? (
                  <><Clock className="w-5 h-5 mr-2 animate-spin" /> Processing Document...</>
                ) : (
                  <><UploadCloud className="w-5 h-5 mr-2" /> Vectorize & Save</>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex items-center">
           <div className="bg-blue-100 p-3 rounded-full mr-4"><Lock className="w-6 h-6 text-blue-600" /></div>
           <div>
             <h3 className="font-bold text-blue-900">Restricted Upload Access</h3>
             <p className="text-sm text-blue-700 mt-1">Only Administrators have permission to upload and delete documents. You can still chat with the allowed AI knowledge base.</p>
           </div>
        </div>
      )}

      {/* TÍNH NĂNG TÌM KIẾM TRONG BẢNG */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mt-8">
        <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row justify-between items-center gap-4">
          <h2 className="text-lg font-bold text-gray-800 flex items-center">
            <FileText className="w-5 h-5 mr-2 text-gray-500"/> Stored Documents
          </h2>
          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input 
              type="text" 
              placeholder="Search document name or role..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wider font-bold">
                <th className="px-6 py-4">Document Name</th>
                <th className="px-6 py-4">Access Roles</th>
                <th className="px-6 py-4">AI Status</th>
                <th className="px-6 py-4">Uploaded By</th>
                <th className="px-6 py-4">Date</th>
                {/* CHỈ HIỂN THỊ CỘT ACTIONS NẾU LÀ ADMIN */}
                {isAdmin && <th className="px-6 py-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredDocs.length > 0 ? filteredDocs.map((doc, idx) => (
                <motion.tr 
                  initial={{ opacity: 0, y: 10 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  transition={{ delay: idx * 0.05 }}
                  key={doc.id} 
                  className="hover:bg-blue-50/30 transition-colors group"
                >
                  <td className="px-6 py-4 flex items-center">
                    <div className="w-8 h-8 rounded bg-red-100 flex items-center justify-center mr-3 group-hover:scale-110 transition-transform">
                      <FileText className="w-4 h-4 text-red-600" />
                    </div>
                    <span className="font-semibold text-gray-800">{doc.title}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-md text-xs font-semibold border border-gray-200">
                      {doc.roles || "Public"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {doc.vectorStatus === "Indexed" ? (
                      <span className="flex items-center text-emerald-600 text-sm font-bold bg-emerald-50 px-2 py-1 rounded-md w-fit">
                        <CheckCircle2 className="w-4 h-4 mr-1.5" /> Ready
                      </span>
                    ) : (
                      <span className="flex items-center text-amber-600 text-sm font-bold bg-amber-50 px-2 py-1 rounded-md w-fit">
                        <Clock className="w-4 h-4 mr-1.5 animate-spin" /> Processing
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-500">{doc.uploadedBy}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-500">{doc.createdAt}</td>
                  
                  {/* CHỈ HIỂN THỊ NÚT XÓA NẾU LÀ ADMIN */}
                  {isAdmin && (
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleDelete(doc.id, doc.title)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors focus:outline-none"
                        title="Delete document"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  )}
                </motion.tr>
              )) : (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="px-6 py-8 text-center text-gray-500 font-medium">
                    No documents found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}