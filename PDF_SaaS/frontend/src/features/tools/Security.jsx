import { useState } from 'react';
import toast from 'react-hot-toast';
import FileUpload from '../../components/FileUpload';
import ProgressBar from '../../components/ProgressBar';
import ToolLayout from '../../components/ToolLayout';
import { upload, tools } from '../../services/api';

export default function Security() {
  const [file, setFile] = useState(null);
  const [fileId, setFileId] = useState(null);
  const [action, setAction] = useState('encrypt');
  const [password, setPassword] = useState('');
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

  const handleProcess = async () => {
    if (!fileId) {
      toast.error('Please upload a file first');
      return;
    }

    if (!password || password.length < 4) {
      toast.error('Password must be at least 4 characters');
      return;
    }

    setProcessing(true);
    setMessage(`${action === 'encrypt' ? 'Encrypting' : 'Decrypting'} PDF...`);

    try {
      const response = await tools.security(fileId, action, password);
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${action}ed.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success(`PDF ${action}ed successfully!`);
      setMessage('');
      setFile(null);
      setFileId(null);
      setPassword('');
    } catch (error) {
      toast.error(error.response?.data?.detail || `${action} failed`);
      setMessage('');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <ToolLayout
      title="PDF Security"
      description="Encrypt or decrypt your PDF files with password protection"
    >
      {!file ? (
        <FileUpload onFileSelect={handleFileSelect} />
      ) : (
        <div className="space-y-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="font-medium">{file.name}</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-3">Action</label>
            <div className="flex gap-4">
              <label className="flex-1 flex items-center justify-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="action"
                  value="encrypt"
                  checked={action === 'encrypt'}
                  onChange={(e) => setAction(e.target.value)}
                  className="mr-2"
                />
                <span>Encrypt (Add Password)</span>
              </label>
              <label className="flex-1 flex items-center justify-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="action"
                  value="decrypt"
                  checked={action === 'decrypt'}
                  onChange={(e) => setAction(e.target.value)}
                  className="mr-2"
                />
                <span>Decrypt (Remove Password)</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              {action === 'encrypt' ? 'Set Password' : 'Enter Password'}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg"
              placeholder="Minimum 4 characters"
              minLength={4}
            />
          </div>

          {message && <ProgressBar progress={0} message={message} />}

          <div className="flex gap-4">
            <button
              onClick={handleProcess}
              disabled={processing}
              className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {processing ? 'Processing...' : `${action === 'encrypt' ? 'Encrypt' : 'Decrypt'} PDF`}
            </button>
            <button
              onClick={() => { setFile(null); setFileId(null); setPassword(''); }}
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
