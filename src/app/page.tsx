'use client';

import { useState, useEffect } from 'react';
import ImageGenerationForm from '@/components/ImageGenerationForm';
import ImageDisplay from '@/components/ImageDisplay';
import ImageGallery from '@/components/ImageGallery';
import { GeneratedImage } from '@/lib/types';

export default function Home() {
  const [generatedImage, setGeneratedImage] = useState<GeneratedImage | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showGallery, setShowGallery] = useState(false);

  const handleImageGenerated = (image: GeneratedImage) => {
    setGeneratedImage(image);
    setError(null);
    // Save to local storage
    const savedImages = JSON.parse(localStorage.getItem('generatedImages') || '[]');
    savedImages.unshift(image);
    localStorage.setItem('generatedImages', JSON.stringify(savedImages.slice(0, 50))); // Keep last 50 images
  };

  const handleGenerationError = (errorMessage: string) => {
    setError(errorMessage);
    setIsGenerating(false);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-4">
            AI Image Generator
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Transform your ideas into stunning images using advanced AI technology
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-lg p-1 shadow-lg">
            <button
              onClick={() => setShowGallery(false)}
              className={`px-6 py-2 rounded-md transition-all ${
                !showGallery
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-purple-600'
              }`}
            >
              Generate
            </button>
            <button
              onClick={() => setShowGallery(true)}
              className={`px-6 py-2 rounded-md transition-all ${
                showGallery
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-purple-600'
              }`}
            >
              Gallery
            </button>
          </div>
        </div>

        {!showGallery ? (
          <div className="max-w-4xl mx-auto">
            {/* Generation Form */}
            <ImageGenerationForm
              onImageGenerated={handleImageGenerated}
              onError={handleGenerationError}
              isGenerating={isGenerating}
              setIsGenerating={setIsGenerating}
            />

            {/* Error Display */}
            {error && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-700">{error}</p>
              </div>
            )}

            {/* Generated Image Display */}
            {generatedImage && (
              <div className="mt-8">
                <ImageDisplay image={generatedImage} />
              </div>
            )}
          </div>
        ) : (
          <ImageGallery />
        )}
      </div>
    </main>
  );
}
