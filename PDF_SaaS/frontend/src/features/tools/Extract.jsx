import { useState } from 'react';
import toast from 'react-hot-toast';
import FileUpload from '../../components/FileUpload';
import ProgressBar from '../../components/ProgressBar';
import ToolLayout from '../../components/ToolLayout';
import { upload, tools } from '../../services/api';

export default function Extract() {
  const [file, setFile] = useState(null);
  const [fileId, setFileId] = useState(null);
  const [extractType, setExtractType] = useState('text');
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

  const handleExtract = async () => {
    if (!fileId) {
      toast.error('Please upload a file first');
      return;
    }

    setProcessing(true);
    setMessage(`Extracting ${extractType}...`);

    try {
      const response = await tools.extract(fileId, extractType);

      if (extractType === 'text') {
        setExtractedText(response.data.text);
        toast.success('Text extracted successfully!');
        setMessage('');
      } else {
        const filename = extractType === 'images' ? 'extracted_images.zip' : 'extracted_tables.zip';
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);

        toast.success(`${extractType} extracted successfully!`);
        setMessage('');
        setFile(null);
        setFileId(null);
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Extraction failed');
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
      title="Extract from PDF"
      description="Extract text, images, or tables from your PDF"
    >
      {!file ? (
        <FileUpload onFileSelect={handleFileSelect} />
      ) : (
        <div className="space-y-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="font-medium">{file.name}</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-3">Extract Type</label>
            <div className="space-y-2">
              {[
                { value: 'text', label: 'Text', desc: 'Extract all text content' },
                { value: 'images', label: 'Images', desc: 'Extract all embedded images' },
                { value: 'tables', label: 'Tables', desc: 'Extract tables as CSV files' }
              ].map((option) => (
                <label key={option.value} className="flex items-start p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="extractType"
                    value={option.value}
                    checked={extractType === option.value}
                    onChange={(e) => setExtractType(e.target.value)}
                    className="mr-3 mt-1"
                  />
                  <div>
                    <div className="font-medium">{option.label}</div>
                    <div className="text-sm text-gray-600">{option.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {message && <ProgressBar progress={0} message={message} />}

          {!extractedText ? (
            <div className="flex gap-4">
              <button
                onClick={handleExtract}
                disabled={processing}
                className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
              >
                {processing ? 'Extracting...' : `Extract ${extractType}`}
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
