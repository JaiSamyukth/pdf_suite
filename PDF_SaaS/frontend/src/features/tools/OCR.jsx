import { useState } from 'react';
import toast from 'react-hot-toast';
import FileUpload from '../../components/FileUpload';
import ProgressBar from '../../components/ProgressBar';
import ToolLayout from '../../components/ToolLayout';
import { upload, tools } from '../../services/api';

export default function OCR() {
  const [file, setFile] = useState(null);
  const [fileId, setFileId] = useState(null);
  const [language, setLanguage] = useState('eng');
  const [extractedText, setExtractedText] = useState('');
  const [message, setMessage] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleFileSelect = async (selectedFile) => {
    setFile(selectedFile);
    setMessage('Uploading...');
    setExtractedText('');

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

  const handleOCR = async () => {
    if (!fileId) {
      toast.error('Please upload a file first');
      return;
    }

    setProcessing(true);
    setMessage('Extracting text with OCR... This may take a while.');

    try {
      const response = await tools.ocr(fileId, language);
      setExtractedText(response.data.text);
      toast.success('Text extracted successfully!');
      setMessage('');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'OCR failed');
      setMessage('');
    } finally {
      setProcessing(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(extractedText);
    toast.success('Text copied to clipboard!');
  };

  const handleDownload = () => {
    const blob = new Blob([extractedText], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'extracted_text.txt');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout
      title="OCR - Text Recognition"
      description="Extract text from scanned PDFs using optical character recognition"
    >
      {!file ? (
        <FileUpload onFileSelect={handleFileSelect} />
      ) : (
        <div className="space-y-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="font-medium">{file.name}</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg"
            >
              <option value="eng">English</option>
              <option value="spa">Spanish</option>
              <option value="fra">French</option>
              <option value="deu">German</option>
              <option value="chi_sim">Chinese (Simplified)</option>
            </select>
          </div>

          {message && <ProgressBar progress={0} message={message} />}

          {!extractedText ? (
            <div className="flex gap-4">
              <button
                onClick={handleOCR}
                disabled={processing}
                className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
              >
                {processing ? 'Extracting...' : 'Extract Text'}
              </button>
              <button
                onClick={() => { setFile(null); setFileId(null); }}
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">Extracted Text</label>
                <textarea
                  value={extractedText}
                  readOnly
                  className="w-full h-64 px-4 py-2 border rounded-lg font-mono text-sm"
                />
              </div>
              <div className="flex gap-4">
                <button
                  onClick={handleCopy}
                  className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Copy to Clipboard
                </button>
                <button
                  onClick={handleDownload}
                  className="flex-1 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  Download as TXT
                </button>
                <button
                  onClick={() => { setFile(null); setFileId(null); setExtractedText(''); }}
                  className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  New File
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </ToolLayout>
  );
}
