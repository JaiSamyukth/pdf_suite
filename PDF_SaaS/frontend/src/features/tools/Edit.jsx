import { useState } from 'react';
import toast from 'react-hot-toast';
import FileUpload from '../../components/FileUpload';
import ProgressBar from '../../components/ProgressBar';
import ToolLayout from '../../components/ToolLayout';
import { upload, tools } from '../../services/api';

export default function Edit() {
  const [file, setFile] = useState(null);
  const [fileId, setFileId] = useState(null);
  const [operation, setOperation] = useState('rotate');
  const [rotatePages, setRotatePages] = useState('1');
  const [rotateAngle, setRotateAngle] = useState(90);
  const [watermarkText, setWatermarkText] = useState('');
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.3);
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

    setProcessing(true);
    setMessage('Processing PDF...');

    try {
      let response;

      if (operation === 'rotate') {
        const pages = rotatePages.split(',').map(p => parseInt(p.trim())).filter(p => !isNaN(p));
        response = await tools.rotate(fileId, pages, rotateAngle);
      } else if (operation === 'watermark') {
        if (!watermarkText) {
          toast.error('Please enter watermark text');
          setProcessing(false);
          setMessage('');
          return;
        }
        response = await tools.watermark(fileId, watermarkText, watermarkOpacity);
      }

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${operation}d.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('PDF processed successfully!');
      setMessage('');
      setFile(null);
      setFileId(null);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Processing failed');
      setMessage('');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <ToolLayout
      title="Edit PDF"
      description="Rotate pages or add watermark to your PDF"
    >
      {!file ? (
        <FileUpload onFileSelect={handleFileSelect} />
      ) : (
        <div className="space-y-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="font-medium">{file.name}</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-3">Operation</label>
            <div className="flex gap-4">
              <label className="flex-1 flex items-center justify-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="operation"
                  value="rotate"
                  checked={operation === 'rotate'}
                  onChange={(e) => setOperation(e.target.value)}
                  className="mr-2"
                />
                <span>Rotate Pages</span>
              </label>
              <label className="flex-1 flex items-center justify-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="operation"
                  value="watermark"
                  checked={operation === 'watermark'}
                  onChange={(e) => setOperation(e.target.value)}
                  className="mr-2"
                />
                <span>Add Watermark</span>
              </label>
            </div>
          </div>

          {operation === 'rotate' && (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">Pages to rotate (comma-separated, e.g., 1,3,5)</label>
                <input
                  type="text"
                  value={rotatePages}
                  onChange={(e) => setRotatePages(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg"
                  placeholder="1,2,3"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Rotation Angle</label>
                <select
                  value={rotateAngle}
                  onChange={(e) => setRotateAngle(parseInt(e.target.value))}
                  className="w-full px-4 py-2 border rounded-lg"
                >
                  <option value={90}>90° Clockwise</option>
                  <option value={180}>180°</option>
                  <option value={270}>270° (90° Counter-clockwise)</option>
                </select>
              </div>
            </>
          )}

          {operation === 'watermark' && (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">Watermark Text</label>
                <input
                  type="text"
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg"
                  placeholder="Enter watermark text"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Opacity: {watermarkOpacity}</label>
                <input
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.1"
                  value={watermarkOpacity}
                  onChange={(e) => setWatermarkOpacity(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
            </>
          )}

          {message && <ProgressBar progress={0} message={message} />}

          <div className="flex gap-4">
            <button
              onClick={handleProcess}
              disabled={processing}
              className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {processing ? 'Processing...' : 'Apply Changes'}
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
