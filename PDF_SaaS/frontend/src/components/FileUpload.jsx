import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, CheckCircle } from 'lucide-react';

export default function FileUpload({ onFileSelect, accept = ".pdf", multiple = false }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (multiple) {
      onFileSelect(files);
    } else {
      onFileSelect(files[0]);
    }
    setUploadComplete(true);
    setTimeout(() => setUploadComplete(false), 2000);
  }, [multiple, onFileSelect]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleFileInput = (e) => {
    const files = Array.from(e.target.files);
    if (multiple) {
      onFileSelect(files);
    } else {
      onFileSelect(files[0]);
    }
    setUploadComplete(true);
    setTimeout(() => setUploadComplete(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`
        relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300
        ${isDragging 
          ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 scale-105' 
          : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
        }
        ${uploadComplete ? 'border-green-500 bg-green-50' : ''}
      `}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500 opacity-0 hover:opacity-5 transition-opacity rounded-2xl"></div>
      
      <motion.div
        animate={isDragging ? { scale: 1.1 } : { scale: 1 }}
        className="relative"
      >
        {uploadComplete ? (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="flex flex-col items-center"
          >
            <CheckCircle className="w-16 h-16 text-green-500 mb-4" />
            <p className="text-lg font-semibold text-green-700">File Uploaded!</p>
          </motion.div>
        ) : (
          <>
            <motion.div
              animate={isDragging ? { y: -10 } : { y: 0 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              {isDragging ? (
                <FileText className="w-16 h-16 mx-auto mb-4 text-blue-500" />
              ) : (
                <Upload className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              )}
            </motion.div>
            
            <h3 className="text-xl font-semibold mb-2 text-gray-800">
              {isDragging ? 'Drop your files here' : `Upload PDF${multiple ? 's' : ''}`}
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              Drag & drop or click to browse
            </p>
            
            <label className="inline-block">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl cursor-pointer hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg shadow-blue-500/50 font-semibold"
              >
                Browse Files
              </motion.div>
              <input
                type="file"
                className="hidden"
                accept={accept}
                multiple={multiple}
                onChange={handleFileInput}
              />
            </label>
            
            <p className="text-xs text-gray-400 mt-4">
              Maximum file size: 10 MB
            </p>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}
