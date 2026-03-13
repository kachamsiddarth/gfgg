import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { FiUploadCloud, FiFile, FiCheck } from 'react-icons/fi';

export default function UploadScreen({ onUploadSuccess, apiBase }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragIn = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragOut = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      if (files[0].name.endsWith('.csv')) {
        setSelectedFile(files[0]);
        setError('');
      } else {
        setError('Please upload a CSV file.');
      }
    }
  };

  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      if (files[0].name.endsWith('.csv')) {
        setSelectedFile(files[0]);
        setError('');
      } else {
        setError('Please upload a CSV file.');
      }
    }
  };

  const handleUploadClick = () => {
    if (selectedFile) {
      uploadFile(selectedFile);
    }
  };

  const uploadFile = async (file) => {
    setUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${apiBase}/upload-csv`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || 'Upload failed');
      }

      const result = await response.json();
      onUploadSuccess(result);
    } catch (err) {
      setError(err.message || 'Failed to upload file. Make sure the backend is running.');
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-lg w-full text-center"
      >
        {/* Logo */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center text-3xl font-bold text-dark-900 mb-4 glow-orange">
            BI
          </div>
          <h1 className="text-3xl font-bold gradient-text mb-2">
            Conversational Business Intelligence
          </h1>
          <p className="text-white/50 text-sm max-w-md mx-auto">
            Upload your marketing campaign dataset to get started. Ask questions in plain English and get instant visual insights.
          </p>
        </motion.div>

        {/* Upload Zone */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className={`upload-zone p-10 cursor-pointer ${isDragging ? 'drag-over' : ''} ${selectedFile ? 'border-orange-500/50 bg-orange-500/5' : ''}`}
          onClick={() => !selectedFile && fileInputRef.current?.click()}
          onDragEnter={handleDragIn}
          onDragLeave={handleDragOut}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileSelect}
            className="hidden"
          />

          {uploading ? (
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
              <p className="text-white/70 text-sm">Processing {selectedFile?.name || 'File'}...</p>
            </div>
          ) : selectedFile ? (
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                <FiCheck className="text-emerald-400 text-2xl" />
              </div>
              <div>
                <p className="text-white/80 font-medium mb-1">
                  {selectedFile.name}
                </p>
                <p className="text-white/40 text-sm mb-4">
                  File ready for analysis
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUploadClick();
                    }}
                    className="px-6 py-2.5 rounded-xl bg-orange-500 text-white font-bold text-sm hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/20"
                  >
                    Analyze Data
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                    }}
                    className="px-6 py-2.5 rounded-xl bg-white/5 text-white/60 font-medium text-sm hover:bg-white/10 transition-colors"
                  >
                    Change File
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-orange-500/10 flex items-center justify-center">
                <FiUploadCloud className="text-orange-400 text-2xl" />
              </div>
              <div>
                <p className="text-white/80 font-medium mb-1">
                  Drop your CSV file here
                </p>
                <p className="text-white/40 text-sm">
                  or click to browse • CSV files only
                </p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Error */}
        {error && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2"
          >
            {error}
          </motion.p>
        )}

        {/* Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-8 glass-card p-4"
        >
          <p className="text-white/40 text-xs mb-2 font-medium uppercase tracking-wider">Expected Columns</p>
          <p className="text-white/30 text-xs leading-relaxed">
            Campaign_ID, Campaign_Type, Target_Audience, Duration, Channel_Used, Impressions, Clicks, Leads, Conversions, Revenue, Acquisition_Cost, ROI, Language, Engagement_Score, Customer_Segment, Date
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
