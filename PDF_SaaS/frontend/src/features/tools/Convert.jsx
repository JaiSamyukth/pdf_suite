import { useState } from 'react';
import toast from 'react-hot-toast';
import FileUpload from '../../components/FileUpload';
import ProgressBar from '../../components/ProgressBar';
import ToolLayout from '../../components/ToolLayout';
import { upload, tools } from '../../services/api';

export default function Convert() {
  const [file, setFile] = useState(null);
  const [fileId, setFileId] = useState(null);
  const [format, setFormat] = useState('png');
  const [message, setMessage] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleFileSelect = async (selectedFile) => {
    setFile(selectedFile);
    setMessage('Uploading...');

    try {
      const response = await upload.uploadFile(selectedFile);
      setFileId(response.data.file_id);
      setMessage('');
      toast.success('File uploaded successfully!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Upload failed');
      setFile(null);
      setMessage('');
    }
  };

  const handleConvert = async () => {
    if (!fileId) {
      toast.error('Please upload a file first');
      return;
    }

    setProcessing(true);
    setMessage('Converting PDF...');

    try {
      const response = await tools.convert(fileId, format);
      
      const filename = format === 'word' ? 'converted.docx' : `converted_${format}.zip`;
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('PDF converted successfully!');
      setMessage('');
      setFile(null);
      setFileId(null);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Conversion failed');
      setMessage('');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <ToolLayout
      title="Convert PDF"
      description="Convert PDF to images or Word document"
    >
      {!file ? (
        <FileUpload onFileSelect={handleFileSelect} />
      ) : (
        <div className="space-y-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="font-medium">{file.name}</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-3">Convert to</label>
            <div className="space-y-2">
              {[
                { value: 'png', label: 'PNG Images' },
                { value: 'jpg', label: 'JPG Images' },
                { value: 'word', label: 'Word Document (.docx)' }
              ].map((option) => (
                <label key={option.value} className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="format"
                    value={option.value}
                    checked={format === option.value}
                    onChange={(e) => setFormat(e.target.value)}
                    className="mr-3"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </div>

          {message && <ProgressBar progress={0} message={message} />}

          <div className="flex gap-4">
            <button
              onClick={handleConvert}
              disabled={processing}
              className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {processing ? 'Converting...' : 'Convert PDF'}
            </button>
            <button
              onClick={() => { setFile(null); setFileId(null); }}
              className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </ToolLayout>
  );
}
