'use client';

import { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { ReactCompareSlider, ReactCompareSliderImage } from 'react-compare-slider';

export default function Home() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB');
      return;
    }

    setError(null);
    setOriginalImage(URL.createObjectURL(file));
    setProcessedImage(null);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch('/api/remove-bg', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Processing failed');
      }

      const blob = await response.blob();
      setProcessedImage(URL.createObjectURL(blob));
    } catch (err) {
      setError('Failed to process image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxFiles: 1,
  });

  const handleDownload = () => {
    if (!processedImage) return;
    const a = document.createElement('a');
    a.href = processedImage;
    a.download = 'removed-bg.png';
    a.click();
  };

  const handleReset = () => {
    setOriginalImage(null);
    setProcessedImage(null);
    setError(null);
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Remove Image Background in Seconds
          </h1>
          <p className="text-xl text-gray-600">
            Free online tool powered by AI
          </p>
        </div>

        {!originalImage ? (
          <div
            {...getRootProps()}
            className={`max-w-2xl mx-auto border-4 border-dashed rounded-2xl p-16 text-center cursor-pointer transition ${
              isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400'
            }`}
          >
            <input {...getInputProps()} />
            <div className="text-6xl mb-4">📸</div>
            <p className="text-xl font-semibold text-gray-700 mb-2">
              {isDragActive ? 'Drop your image here' : 'Drag & drop an image'}
            </p>
            <p className="text-gray-500">or click to select</p>
            <p className="text-sm text-gray-400 mt-4">
              Supports JPG, PNG, WEBP (max 10MB)
            </p>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
            {loading ? (
              <div className="text-center py-20">
                <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent"></div>
                <p className="mt-4 text-gray-600">Processing your image...</p>
              </div>
            ) : processedImage ? (
              <div>
                <div className="mb-6 rounded-xl overflow-hidden shadow-2xl" style={{ background: 'repeating-conic-gradient(#e5e7eb 0% 25%, #fff 0% 50%) 50% / 20px 20px' }}>
                  <ReactCompareSlider
                    itemOne={<ReactCompareSliderImage src={originalImage} alt="Original" />}
                    itemTwo={<ReactCompareSliderImage src={processedImage} alt="Processed" />}
                  />
                </div>
                <div className="flex gap-4 justify-center">
                  <button
                    onClick={handleDownload}
                    className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
                  >
                    Download PNG
                  </button>
                  <button
                    onClick={handleReset}
                    className="px-8 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition"
                  >
                    Upload Another
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {error && (
          <div className="max-w-2xl mx-auto mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-center">
            {error}
          </div>
        )}
      </div>
    </main>
  );
}
