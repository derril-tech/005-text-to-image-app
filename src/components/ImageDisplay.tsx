'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Download, Info, X, ExternalLink } from 'lucide-react';
import { GeneratedImage } from '@/lib/types';

interface ImageDisplayProps {
  image: GeneratedImage;
}

export default function ImageDisplay({ image }: ImageDisplayProps) {
  const [showMetadata, setShowMetadata] = useState(false);
  const [showFullSize, setShowFullSize] = useState(false);

  const handleDownload = async () => {
    try {
      const response = await fetch(image.imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ai-generated-${image.id}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Image Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">Generated Image</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowMetadata(!showMetadata)}
                className="p-2 text-gray-600 hover:text-purple-600 transition-colors"
                title="Show metadata"
              >
                <Info size={18} />
              </button>
              <button
                onClick={handleDownload}
                className="p-2 text-gray-600 hover:text-green-600 transition-colors"
                title="Download image"
              >
                <Download size={18} />
              </button>
              <button
                onClick={() => setShowFullSize(true)}
                className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
                title="View full size"
              >
                <ExternalLink size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Image Display */}
        <div className="relative">
          <div className="relative w-full h-96 md:h-[500px]">
            <Image
              src={image.imageUrl}
              alt={image.prompt}
              fill
              className="object-contain"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </div>
        </div>

        {/* Metadata Panel */}
        {showMetadata && (
          <div className="p-4 bg-gray-50 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h4 className="font-medium text-gray-800 mb-2">Generation Details</h4>
                <div className="space-y-1 text-gray-600">
                  <p><span className="font-medium">Prompt:</span> {image.prompt}</p>
                  {image.negativePrompt && (
                    <p><span className="font-medium">Negative Prompt:</span> {image.negativePrompt}</p>
                  )}
                  <p><span className="font-medium">Resolution:</span> {image.width}x{image.height}</p>
                  <p><span className="font-medium">Steps:</span> {image.steps}</p>
                  <p><span className="font-medium">Guidance Scale:</span> {image.guidanceScale}</p>
                  <p><span className="font-medium">Scheduler:</span> {image.scheduler}</p>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-800 mb-2">Technical Info</h4>
                <div className="space-y-1 text-gray-600">
                  <p><span className="font-medium">Generated:</span> {formatDate(image.generatedAt)}</p>
                  <p><span className="font-medium">Model:</span> Stable Diffusion</p>
                  <p><span className="font-medium">ID:</span> {image.id}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Full Size Modal */}
      {showFullSize && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="relative max-w-4xl max-h-full">
            <button
              onClick={() => setShowFullSize(false)}
              className="absolute top-4 right-4 z-10 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transition-all"
            >
              <X size={24} />
            </button>
            <div className="relative w-full h-full">
              <Image
                src={image.imageUrl}
                alt={image.prompt}
                width={1024}
                height={1024}
                className="max-w-full max-h-full object-contain"
              />
            </div>
            <div className="absolute bottom-4 left-4 right-4 bg-black bg-opacity-50 text-white p-3 rounded-lg">
              <p className="text-sm">{image.prompt}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
