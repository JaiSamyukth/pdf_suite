import { useState } from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import FileUpload from './components/FileUpload';
import SplitForm from './components/SplitForm';
import ProgressBar from './components/ProgressBar';

function App() {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [fileInfo, setFileInfo] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSplitting, setIsSplitting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');

  const handleFileUpload = async (file) => {
    setIsUploading(true);
    setProgress(0);
    setProgressMessage('Uploading PDF...');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('/api/v1/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setProgress(percentCompleted);
        },
      });

      setFileInfo(response.data);
      setUploadedFile(file);
      setProgress(100);
      setProgressMessage('');
      toast.success(`PDF uploaded successfully! Total pages: ${response.data.total_pages}`);
    } catch (error) {
      const errorMsg = error.response?.data?.detail || 'Failed to upload PDF';
      toast.error(errorMsg);
      setProgress(0);
      setProgressMessage('');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSplit = async (splits) => {
    setIsSplitting(true);
    setProgress(0);
    setProgressMessage('Splitting PDF...');

    try {
      setProgress(30);
      
      const response = await axios.post(
        '/api/v1/split',
        {
          file_id: fileInfo.file_id,
          splits: splits,
        },
        {
          responseType: 'blob',
          onDownloadProgress: (progressEvent) => {
            if (progressEvent.total) {
              const percentCompleted = 30 + Math.round(
                (progressEvent.loaded * 70) / progressEvent.total
              );
              setProgress(percentCompleted);
            }
          },
        }
      );

      setProgress(100);
      setProgressMessage('Download starting...');

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'All_Units.zip');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success(`Successfully split PDF into ${splits.length} parts!`);
      
      setTimeout(() => {
        setProgress(0);
        setProgressMessage('');
      }, 2000);
    } catch (error) {
      const errorMsg = error.response?.data?.detail || 'Failed to split PDF';
      if (error.response?.data instanceof Blob) {
        const text = await error.response.data.text();
        try {
          const jsonError = JSON.parse(text);
          toast.error(jsonError.detail || 'Failed to split PDF');
        } catch {
          toast.error('Failed to split PDF');
        }
      } else {
        toast.error(errorMsg);
      }
      setProgress(0);
      setProgressMessage('');
    } finally {
      setIsSplitting(false);
    }
  };

  const handleReset = () => {
    setUploadedFile(null);
    setFileInfo(null);
    setProgress(0);
    setProgressMessage('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <Toaster position="top-right" />
      
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              PDF Splitter
            </h1>
            <p className="text-gray-600">
              Upload a PDF, specify page ranges, and download split files as a ZIP
            </p>
          </div>

          <div className="space-y-6">
            {!fileInfo ? (
              <>
                <FileUpload
                  onFileUpload={handleFileUpload}
                  disabled={isUploading}
                />
                {isUploading && (
                  <ProgressBar progress={progress} message={progressMessage} />
                )}
              </>
            ) : (
              <>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-green-900">
                        {fileInfo.filename}
                      </p>
                      <p className="text-sm text-green-700">
                        Total Pages: {fileInfo.total_pages} | Size: {(fileInfo.file_size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <button
                      onClick={handleReset}
                      className="text-sm text-green-700 hover:text-green-900 font-medium"
                      disabled={isSplitting}
                    >
                      Upload Different File
                    </button>
                  </div>
                </div>

                <SplitForm
                  totalPages={fileInfo.total_pages}
                  onSplit={handleSplit}
                  disabled={isSplitting}
                />

                {isSplitting && (
                  <ProgressBar progress={progress} message={progressMessage} />
                )}
              </>
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
              <div className="p-4">
                <div className="text-2xl font-bold text-blue-600 mb-1">1</div>
                <div className="text-sm text-gray-600">Upload PDF</div>
              </div>
              <div className="p-4">
                <div className="text-2xl font-bold text-blue-600 mb-1">2</div>
                <div className="text-sm text-gray-600">Set Page Ranges</div>
              </div>
              <div className="p-4">
                <div className="text-2xl font-bold text-blue-600 mb-1">3</div>
                <div className="text-sm text-gray-600">Download ZIP</div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-gray-600">
          <p>Files are automatically deleted after 10 minutes for your security</p>
        </div>
      </div>
    </div>
  );
}

export default App;
