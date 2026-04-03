import { useState } from 'react';
import { Sparkles, Image as ImageIcon, Loader2 } from 'lucide-react';
import './App.css'; // even if empty, good to keep for consistency

function App() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState(null);

  const queryHuggingFace = async (data, retries = 3) => {
    const response = await fetch(
      "https://router.huggingface.co/hf-inference/models/stabilityai/stable-diffusion-xl-base-1.0",
      {
        headers: {
          Authorization: `Bearer ${import.meta.env.VITE_HF_TOKEN}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify(data),
      }
    );

    if (response.status === 503 && retries > 0) {
      console.warn(`Model is loading, retrying in 5 seconds... (${retries} retries left)`);
      await new Promise((resolve) => setTimeout(resolve, 5000));
      return queryHuggingFace(data, retries - 1);
    }

    if (!response.ok) {
      throw new Error(`Failed to generate image: ${response.statusText}`);
    }

    return await response.blob();
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setGeneratedImage(null);

    try {
      const blob = await queryHuggingFace({ inputs: prompt });
      const imageUrl = URL.createObjectURL(blob);
      setGeneratedImage(imageUrl);
    } catch (error) {
      console.error("Error generating image:", error);
      alert("Failed to generate image. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleGenerate();
    }
  };

  return (
    <div className="app-container">
      <div className="header">
        <h1>AI Image Generator</h1>
        <p>Turn your imagination into stunning visuals in seconds</p>
      </div>

      <div className="glass-panel">

        {/* Input Area */}
        <div className="input-wrapper">
          <input
            type="text"
            className="prompt-input"
            placeholder="Describe what you want to see... (e.g. A futuristic city at sunset)"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isGenerating}
          />
          <button
            className="generate-btn"
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
          >
            {isGenerating ? (
              <>
                <Loader2 className="loader-icon-small animate-spin" size={20} />
                <span>Generating</span>
              </>
            ) : (
              <>
                <Sparkles size={20} />
                <span>Generate</span>
              </>
            )}
          </button>
        </div>

        {/* Display Area */}
        <div className={`image-display ${generatedImage ? 'has-image' : ''}`}>

          {isGenerating && (
            <div className="loading-state">
              <div className="loader-container">
                <div className="loader-ring"></div>
                <div className="loader-ring"></div>
                <div className="loader-ring"></div>
                <Sparkles className="loader-icon" size={32} />
              </div>
              <span className="loading-text">Crafting your vision...</span>
            </div>
          )}

          {!isGenerating && !generatedImage && (
            <div className="empty-state">
              <ImageIcon size={48} strokeWidth={1.5} />
              <p>Your generated image will appear here</p>
            </div>
          )}

          {!isGenerating && generatedImage && (
            <img
              src={generatedImage}
              alt={prompt}
              className="generated-image"
              loading="lazy"
            />
          )}

        </div>
      </div>
    </div>
  );
}

export default App;
