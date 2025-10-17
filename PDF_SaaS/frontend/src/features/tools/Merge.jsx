import { useState } from 'react';
import toast from 'react-hot-toast';
import FileUpload from '../../components/FileUpload';
import ProgressBar from '../../components/ProgressBar';
import ToolLayout from '../../components/ToolLayout';
import { upload, tools } from '../../services/api';
import { X } from 'lucide-react';

export default function Merge() {
  const [files, setFiles] = useState([]);
  const [fileIds, setFileIds] = useState([]);
  const [message, setMessage] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleFilesSelect = async (selectedFiles) => {
    if (files.length + selectedFiles.length > 20) {
      toast.error('Maximum 20 files allowed');
      return;
    }

    for (const file of selectedFiles) {
      try {
        setMessage(`Uploading ${file.name}...`);
        const response = await upload.uploadFile(file);
        setFiles(prev => [...prev, file]);
        setFileIds(prev => [...prev, response.data.file_id]);
      } catch (error) {
        toast.error(`Failed to upload ${file.name}`);
      }
    }
    setMessage('');
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    setFileIds(prev => prev.filter((_, i) => i !== index));
  };

  const handleMerge = async () => {
    if (fileIds.length < 2) {
      toast.error('Please upload at least 2 files');
      return;
    }

    setProcessing(true);
    setMessage('Merging PDFs...');

    try {
      const response = await tools.merge(fileIds);
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'merged.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('PDFs merged successfully!');
      setFiles([]);
      setFileIds([]);
      setMessage('');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Merge failed');
      setMessage('');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <ToolLayout
      title="Merge PDFs"
      description="Combine multiple PDF files into one document"
    >
      <div className="space-y-6">
        <FileUpload onFileSelect={handleFilesSelect} multiple />

        {files.length > 0 && (
          <div className="space-y-2">
            <p className="font-medium">{files.length} file(s) selected:</p>
            {files.map((file, index) => (
              <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                <span>{file.name}</span>
                <button
                  onClick={() => removeFile(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {message && <ProgressBar progress={0} message={message} />}

        {files.length >= 2 && (
          <button
            onClick={handleMerge}
            disabled={processing}
            className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {processing ? 'Merging...' : 'Merge PDFs'}
          </button>
        )}
      </div>
    </ToolLayout>
  );
}
