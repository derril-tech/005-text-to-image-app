'use client';

import { useState } from 'react';
import { Wand2, Settings, Sparkles } from 'lucide-react';
import { GenerationOptions, GeneratedImage } from '@/lib/types';

interface ImageGenerationFormProps {
  onImageGenerated: (image: GeneratedImage) => void;
  onError: (error: string) => void;
  isGenerating: boolean;
  setIsGenerating: (generating: boolean) => void;
}

export default function ImageGenerationForm({
  onImageGenerated,
  onError,
  isGenerating,
  setIsGenerating,
}: ImageGenerationFormProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [formData, setFormData] = useState<GenerationOptions>({
    prompt: '',
    negativePrompt: '',
    width: 512,
    height: 512,
    steps: 50,
    guidanceScale: 7.5,
    scheduler: 'DPMSolverMultistep',
    numOutputs: 1,
  });

  const handleInputChange = (field: keyof GenerationOptions, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.prompt.trim()) {
      onError('Please enter a prompt');
      return;
    }

    setIsGenerating(true);
    
    try {
      const response = await fetch('/api/replicate/generate-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate image');
      }

      const data = await response.json();
      
      if (data.output && data.output.length > 0) {
        const generatedImage: GeneratedImage = {
          id: Date.now().toString(),
          imageUrl: data.output[0],
          prompt: formData.prompt,
          negativePrompt: formData.negativePrompt,
          width: formData.width,
          height: formData.height,
          steps: formData.steps,
          guidanceScale: formData.guidanceScale,
          scheduler: formData.scheduler,
          modelVersion: 'stability-ai/stable-diffusion:db21e45d3f7023abc2a46ee38a23973f6dce16bb082a930b0c49861f96d1e5bf',
          generatedAt: new Date().toISOString(),
        };
        
        onImageGenerated(generatedImage);
      } else {
        throw new Error('No image was generated');
      }
    } catch (error) {
      onError(error instanceof Error ? error.message : 'An unexpected error occurred');
    } finally {
      setIsGenerating(false);
    }
  };

  const presetPrompts = [
    'A majestic dragon flying over a medieval castle at sunset',
    'A futuristic cityscape with flying cars and neon lights',
    'A serene forest with magical glowing mushrooms',
    'A steampunk robot in a Victorian laboratory',
    'A beautiful portrait of a fantasy character with detailed armor',
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Main Prompt Input */}
        <div>
          <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-2">
            Describe your image
          </label>
          <textarea
            id="prompt"
            value={formData.prompt}
            onChange={(e) => handleInputChange('prompt', e.target.value)}
            placeholder="A beautiful sunset over mountains with dramatic clouds..."
            className="w-full h-24 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            disabled={isGenerating}
          />
          
          {/* Preset Prompts */}
          <div className="mt-3">
            <p className="text-sm text-gray-600 mb-2">Try these prompts:</p>
            <div className="flex flex-wrap gap-2">
              {presetPrompts.map((prompt, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleInputChange('prompt', prompt)}
                  className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
                  disabled={isGenerating}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Advanced Options Toggle */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-purple-600 transition-colors"
            disabled={isGenerating}
          >
            <Settings size={16} />
            Advanced Options
          </button>
        </div>

        {/* Advanced Options */}
        {showAdvanced && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
            {/* Negative Prompt */}
            <div>
              <label htmlFor="negativePrompt" className="block text-sm font-medium text-gray-700 mb-1">
                Negative Prompt
              </label>
              <input
                type="text"
                id="negativePrompt"
                value={formData.negativePrompt}
                onChange={(e) => handleInputChange('negativePrompt', e.target.value)}
                placeholder="blurry, low quality, distorted..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                disabled={isGenerating}
              />
            </div>

            {/* Resolution */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Resolution
              </label>
              <select
                value={`${formData.width}x${formData.height}`}
                onChange={(e) => {
                  const [width, height] = e.target.value.split('x').map(Number);
                  handleInputChange('width', width);
                  handleInputChange('height', height);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                disabled={isGenerating}
              >
                <option value="512x512">512x512</option>
                <option value="768x768">768x768</option>
                <option value="1024x1024">1024x1024</option>
                <option value="512x768">512x768</option>
                <option value="768x512">768x512</option>
              </select>
            </div>

            {/* Steps */}
            <div>
              <label htmlFor="steps" className="block text-sm font-medium text-gray-700 mb-1">
                Steps ({formData.steps})
              </label>
              <input
                type="range"
                id="steps"
                min="20"
                max="100"
                value={formData.steps}
                onChange={(e) => handleInputChange('steps', parseInt(e.target.value))}
                className="w-full"
                disabled={isGenerating}
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>20 (Fast)</span>
                <span>100 (Quality)</span>
              </div>
            </div>

            {/* Guidance Scale */}
            <div>
              <label htmlFor="guidanceScale" className="block text-sm font-medium text-gray-700 mb-1">
                Guidance Scale ({formData.guidanceScale})
              </label>
              <input
                type="range"
                id="guidanceScale"
                min="1"
                max="20"
                step="0.5"
                value={formData.guidanceScale}
                onChange={(e) => handleInputChange('guidanceScale', parseFloat(e.target.value))}
                className="w-full"
                disabled={isGenerating}
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>1 (Creative)</span>
                <span>20 (Precise)</span>
              </div>
            </div>

            {/* Scheduler */}
            <div>
              <label htmlFor="scheduler" className="block text-sm font-medium text-gray-700 mb-1">
                Scheduler
              </label>
              <select
                id="scheduler"
                value={formData.scheduler}
                onChange={(e) => handleInputChange('scheduler', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                disabled={isGenerating}
              >
                <option value="DPMSolverMultistep">DPM Solver Multistep</option>
                <option value="Euler">Euler</option>
                <option value="EulerA">Euler Ancestral</option>
                <option value="Heun">Heun</option>
                <option value="DPM2">DPM2</option>
              </select>
            </div>
          </div>
        )}

        {/* Generate Button */}
        <button
          type="submit"
          disabled={isGenerating || !formData.prompt.trim()}
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
        >
          {isGenerating ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Generating...
            </>
          ) : (
            <>
              <Wand2 size={20} />
              Generate Image
            </>
          )}
        </button>

        {/* Generation Status */}
        {isGenerating && (
          <div className="text-center text-sm text-gray-600">
            <Sparkles className="inline-block mr-2 animate-pulse" size={16} />
            Creating your masterpiece... This may take 10-30 seconds
          </div>
        )}
      </form>
    </div>
  );
}
