import { useState } from 'react';
import toast from 'react-hot-toast';
import FileUpload from '../../components/FileUpload';
import ProgressBar from '../../components/ProgressBar';
import ToolLayout from '../../components/ToolLayout';
import { upload, tools } from '../../services/api';

export default function Split() {
  const [file, setFile] = useState(null);
  const [fileId, setFileId] = useState(null);
  const [numSplits, setNumSplits] = useState(2);
  const [splits, setSplits] = useState([{ start: 1, end: 2 }, { start: 3, end: 4 }]);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleFileSelect = async (selectedFile) => {
    setFile(selectedFile);
    setProgress(0);
    setMessage('Uploading...');

    try {
      const response = await upload.uploadFile(selectedFile, setProgress);
      setFileId(response.data.file_id);
      setMessage('');
      toast.success('File uploaded successfully!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Upload failed');
      setFile(null);
      setMessage('');
    }
  };

  const handleNumSplitsChange = (num) => {
    setNumSplits(num);
    const newSplits = Array.from({ length: num }, (_, i) => ({
      start: i * 2 + 1,
      end: i * 2 + 2
    }));
    setSplits(newSplits);
  };

  const handleSplitChange = (index, field, value) => {
    const newSplits = [...splits];
    newSplits[index][field] = parseInt(value) || 1;
    setSplits(newSplits);
  };

  const handleSplit = async () => {
    if (!fileId) {
      toast.error('Please upload a file first');
      return;
    }

    setProcessing(true);
    setMessage('Splitting PDF...');

    try {
      const response = await tools.split(fileId, splits);
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'split_result.zip');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('PDF split successfully!');
      setMessage('');
      setFile(null);
      setFileId(null);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Split failed');
      setMessage('');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <ToolLayout
      title="Split PDF"
      description="Split your PDF into multiple files based on page ranges"
    >
      {!file ? (
        <FileUpload onFileSelect={handleFileSelect} />
      ) : (
        <div className="space-y-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="font-medium">{file.name}</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Number of splits</label>
            <input
              type="number"
              min="2"
              max="20"
              value={numSplits}
              onChange={(e) => handleNumSplitsChange(parseInt(e.target.value) || 2)}
              className="w-full px-4 py-2 border rounded-lg"
            />
          </div>

          <div className="space-y-3">
            {splits.map((split, index) => (
              <div key={index} className="flex gap-4 items-center">
                <span className="text-sm font-medium w-20">Split {index + 1}:</span>
                <input
                  type="number"
                  min="1"
                  value={split.start}
                  onChange={(e) => handleSplitChange(index, 'start', e.target.value)}
                  className="flex-1 px-4 py-2 border rounded-lg"
                  placeholder="Start"
                />
                <span>to</span>
                <input
                  type="number"
                  min="1"
                  value={split.end}
                  onChange={(e) => handleSplitChange(index, 'end', e.target.value)}
                  className="flex-1 px-4 py-2 border rounded-lg"
                  placeholder="End"
                />
              </div>
            ))}
          </div>

          {message && <ProgressBar progress={progress} message={message} />}

          <div className="flex gap-4">
            <button
              onClick={handleSplit}
              disabled={processing}
              className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {processing ? 'Processing...' : 'Split PDF'}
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
