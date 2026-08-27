import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

const VoiceGuidance: React.FC = () => {
  const [isActive, setIsActive] = useState(false);

  const speakText = (text: string) => {
    if (!isActive) return;
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (isActive) {
      speakText("Voice Guidance Activated. Hover or focus on elements to read them aloud.");
    } else {
      window.speechSynthesis.cancel();
    }
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [isActive]);

  useEffect(() => {
    if (!isActive) return;

    // Listener for hover and focus events
    const handleFocus = (event: FocusEvent) => {
      const element = event.target as HTMLElement;
      const textToRead = element.getAttribute('aria-label') || element.innerText || (element as HTMLInputElement).placeholder;
      if (textToRead && textToRead.trim().length > 0) {
        speakText(textToRead);
      }
    };

    const handleMouseOver = (event: MouseEvent) => {
      const element = event.target as HTMLElement;
      // Only speak if marked with a dataset attribute to prevent speaking everything on general hover
      if (element.hasAttribute('data-speak')) {
        const textToRead = element.getAttribute('data-speak') || element.innerText;
        speakText(textToRead);
      }
    };

    document.addEventListener('focus', handleFocus, true);
    document.addEventListener('mouseover', handleMouseOver, true);

    return () => {
      document.removeEventListener('focus', handleFocus, true);
      document.removeEventListener('mouseover', handleMouseOver, true);
    };
  }, [isActive]);

  return (
    <div className="fixed bottom-6 left-6 z-50">
      <button
        onClick={() => setIsActive(!isActive)}
        className={`flex items-center justify-center w-12 h-12 rounded-full shadow-lg transition-all duration-300 hover:scale-105 ${
          isActive 
            ? 'bg-tricolor-green text-white hover:bg-emerald-700' 
            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
        }`}
        title="Toggle Voice Guidance (Aria-Aloud)"
        aria-label="Toggle Voice-guided assistant"
      >
        {isActive ? <Volume2 size={20} className="animate-bounce" /> : <VolumeX size={20} />}
      </button>
    </div>
  );
};

export default VoiceGuidance;
