/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { motion, AnimatePresence } from 'motion/react';
import { LightningBoltIcon, ChevronRightIcon, ArrowLeftIcon, DownloadIcon, SparklesIcon, LayersIcon, ImageIcon } from './components/Icons';
import { toPng } from 'html-to-image';
import { cn } from './lib/utils';

// --- Types ---
interface Slide {
  slide: number;
  text: string;
  imagePrompt: string;
  imageUrl?: string;
}

type Page = 'intro' | 'input' | 'results';

// --- Components ---

const Toast = ({ message, type = 'success', onClose }: { message: string, type?: 'success' | 'error', onClose: () => void }) => (
  <motion.div
    initial={{ y: 100, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    exit={{ y: 100, opacity: 0 }}
    className={cn(
      "fixed bottom-10 left-4 right-4 z-50 p-4 rounded-2xl glass-card text-white border-l-4 flex items-center justify-between",
      type === 'success' ? "border-primary" : "border-red-500"
    )}
  >
    <span className="font-medium">{message}</span>
    <button onClick={onClose} className="ml-4 text-text-secondary">✕</button>
  </motion.div>
);

interface IntroPageProps {
  onStart: () => void;
  key?: string;
}

const IntroPage = ({ onStart }: IntroPageProps) => (
  <motion.div 
    initial={{ opacity: 0 }} 
    animate={{ opacity: 1 }} 
    exit={{ opacity: 0 }}
    className="flex flex-col h-full overflow-y-auto hide-scrollbar p-5 sm:p-6 gap-6 sm:gap-8"
  >
    <div className="flex flex-col items-center text-center gap-2 mt-6 sm:mt-8">
      <motion.div 
        animate={{ scale: [1, 1.02, 1] }} 
        transition={{ duration: 4, repeat: Infinity }}
        className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/10 liquid-glass"
      >
        <LightningBoltIcon className="w-6 h-6 text-white" />
      </motion.div>
      <h1 className="text-2xl sm:text-3xl font-black tracking-tighter">Viral Post</h1>
      <p className="text-text-secondary text-[11px] sm:text-xs max-w-[200px]">High-conversion social slideshows powered by psychology.</p>
    </div>

    <div className="grid gap-3">
      <div className="glass-card p-4 rounded-xl flex flex-col gap-1.5">
        <div className="flex items-center gap-2 text-primary">
          <SparklesIcon className="w-4 h-4" />
          <h3 className="font-bold text-xs">Psychological Hooks</h3>
        </div>
        <p className="text-text-secondary text-[10px] leading-relaxed">Engineered using 6 proven frameworks to trigger curiosity and stop the scroll.</p>
      </div>

      <div className="glass-card p-4 rounded-xl flex flex-col gap-1.5">
        <div className="flex items-center gap-2 text-primary">
          <ImageIcon className="w-4 h-4" />
          <h3 className="font-bold text-xs">Artistic Visuals</h3>
        </div>
        <p className="text-text-secondary text-[10px] leading-relaxed">Custom AI masterpieces in European art styles, ensuring a premium, timeless aesthetic.</p>
      </div>

      <div className="glass-card p-4 rounded-xl flex flex-col gap-1.5">
        <div className="flex items-center gap-2 text-primary">
          <LayersIcon className="w-4 h-4" />
          <h3 className="font-bold text-xs">Seamless Flow</h3>
        </div>
        <p className="text-text-secondary text-[10px] leading-relaxed">6-8 correlated slides that tell a story, ending with a powerful call-to-action.</p>
      </div>
    </div>

    <div className="flex flex-col gap-3 mt-auto pb-6">
      <button 
        onClick={onStart}
        className="w-full py-3 bg-primary rounded-lg font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-primary/10 active:scale-95 transition-transform"
      >
        Start Creating <ChevronRightIcon className="w-3 h-3" />
      </button>
    </div>
  </motion.div>
);

interface InputPageProps {
  context: string;
  setContext: (v: string) => void;
  cta: string;
  setCta: (v: string) => void;
  onBack: () => void;
  onGenerate: () => Promise<void>;
  loading: boolean;
  loadingStep: string;
  key?: string;
}

const InputPage = ({ 
  context, 
  setContext, 
  cta, 
  setCta, 
  onBack, 
  onGenerate, 
  loading, 
  loadingStep 
}: InputPageProps) => (
  <motion.div 
    initial={{ x: 300, opacity: 0 }} 
    animate={{ x: 0, opacity: 1 }} 
    exit={{ x: -300, opacity: 0 }}
    className="flex flex-col h-full p-5 sm:p-6 gap-5 sm:gap-6 relative z-10"
  >
    <header className="flex items-center gap-2">
      <button onClick={onBack} className="w-7 h-7 glass rounded-full flex items-center justify-center">
        <ArrowLeftIcon className="w-3.5 h-3.5" />
      </button>
      <h2 className="text-lg font-bold tracking-tight">New Post</h2>
    </header>

    <div className="flex-1 flex flex-col gap-5 mt-1">
      <div className="flex flex-col gap-1.5">
        <label className="text-accent text-[9px] font-black uppercase tracking-widest ml-1">Context & Topic</label>
        <textarea
          value={context}
          onChange={(e) => setContext(e.target.value)}
          placeholder="E.g. The stoic philosophy on modern stress..."
          className="w-full h-28 sm:h-32 glass-card rounded-xl p-4 text-xs text-white placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all resize-none font-sans"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-accent text-[9px] font-black uppercase tracking-widest ml-1">Call to Action</label>
        <input
          type="text"
          value={cta}
          onChange={(e) => setCta(e.target.value)}
          placeholder="E.g. Follow for more wisdom"
          className="w-full glass-card rounded-lg px-4 py-2.5 text-xs text-white placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all font-sans"
        />
      </div>
    </div>

    <button 
      disabled={!context || !cta || loading}
      onClick={onGenerate}
      className={cn(
        "w-full py-3.5 rounded-lg font-bold text-xs flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all",
        loading ? "bg-white/5 text-white/30" : "bg-primary shadow-primary/10"
      )}
    >
      {loading ? (
        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          <span className="text-[11px]">{loadingStep}</span>
        </div>
      ) : (
        <>Generate Slideshow <SparklesIcon className="w-3.5 h-3.5" /></>
      )}
    </button>
  </motion.div>
);

interface ResultsPageProps {
  slides: Slide[];
  onBack: () => void;
  onDownload: () => Promise<void>;
  slideRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  key?: string;
}

const ResultsPage = ({ 
  slides, 
  onBack, 
  onDownload, 
  slideRefs 
}: ResultsPageProps) => (
  <motion.div 
    initial={{ opacity: 0 }} 
    animate={{ opacity: 1 }} 
    className="flex flex-col h-full"
  >
    <header className="p-4 sm:p-5 flex items-center justify-between shrink-0">
      <button onClick={onBack} className="w-7 h-7 glass rounded-full flex items-center justify-center">
        <ArrowLeftIcon className="w-3.5 h-3.5" />
      </button>
      <h2 className="text-sm font-bold tracking-tight">Your Slides</h2>
      <button onClick={onDownload} className="w-7 h-7 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/10">
        <DownloadIcon className="w-3.5 h-3.5" />
      </button>
    </header>

    <div className="flex-1 overflow-x-auto flex items-center gap-4 px-4 sm:px-5 snap-x snap-mandatory hide-scrollbar pb-4">
      {slides.map((slide, idx) => (
        <motion.div
          key={idx}
          ref={el => slideRefs.current[idx] = el}
          initial={{ scale: 0.98, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: idx * 0.1 }}
          className="shrink-0 w-[260px] sm:w-[280px] aspect-square rounded-[20px] overflow-hidden relative snap-center shadow-lg glass-card"
        >
          {slide.imageUrl ? (
            <img src={slide.imageUrl} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-white/5">
              <div className="w-5 h-5 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
            </div>
          )}
          
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/40 to-black/60 flex flex-col items-center justify-center p-5 text-center">
            <p className="text-sm sm:text-base font-bold leading-tight text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] font-sans">
              {slide.text}
            </p>
          </div>

          <div className="absolute bottom-3 right-4 glass px-1.5 py-0.5 rounded-full text-[7px] font-black tracking-widest opacity-40">
            {slide.slide}/{slides.length}
          </div>
        </motion.div>
      ))}
    </div>

    <div className="p-4 sm:p-5 pb-6 text-center">
      <p className="text-text-secondary text-[9px] font-medium">Swipe to preview all {slides.length} slides</p>
    </div>
  </motion.div>
);

// --- Main App ---

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('intro');
  const [context, setContext] = useState('');
  const [cta, setCta] = useState('');
  const [slides, setSlides] = useState<Slide[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
  
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const generateSlideshow = async () => {
    if (!context.trim() || !cta.trim()) return;

    setLoading(true);
    setSlides([]);
    setLoadingStep('Strategizing content...');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      
      // Step 1: Generate Text and Image Prompts
      const textResponse = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `You are a viral content strategist. Create a 6-8 slide viral slideshow based on this context: "${context}".
        The final slide must have this CTA: "${cta}".
        
        CRITICAL: Build a cohesive narrative across the slides that builds tension and leads logically to the final CTA slide.
        
        Use these psychological frameworks to structure the slides (mix and match for narrative flow):
        - FRAMEWORK A (FORBIDDEN KNOWLEDGE): '[X] doesn't want you to know about [Y]'
        - FRAMEWORK B (REALITY CHECK): 'You think [common belief]. Actually [opposite truth].'
        - FRAMEWORK C (PERSONAL BREAKTHROUGH): 'I wasted [TIME/MONEY]. Here's what actually worked.'
        - FRAMEWORK D (NUMBER SHOCK): '[NUMBER]% of people do [bad thing]. They don't know [good thing].'
        - FRAMEWORK E (AUTHORITY CONTRADICTION): 'Even [respected authority] got this wrong about [topic].'
        - FRAMEWORK F (INVERSE ADVICE): 'Everyone tells you [advice]. The opposite is true.'

        For each slide, provide:
        1. A punchy statement (10-20 words) using one of the frameworks above.
        2. A detailed image prompt for a masterpiece in European art style (oil painting, renaissance, baroque, or impressionist). 
           The prompt MUST ensure the art fills the entire square frame (no borders, full-bleed composition).
        
        Return ONLY a valid JSON array:
        [
          {"slide": 1, "text": "...", "imagePrompt": "..."},
          ...
        ]`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                slide: { type: Type.NUMBER },
                text: { type: Type.STRING },
                imagePrompt: { type: Type.STRING }
              },
              required: ["slide", "text", "imagePrompt"]
            }
          }
        }
      });

      const initialSlides: Slide[] = JSON.parse(textResponse.text || "[]");
      setSlides(initialSlides);
      setCurrentPage('results');

      // Step 2: Generate Images for each slide
      const updatedSlides = [...initialSlides];
      for (let i = 0; i < updatedSlides.length; i++) {
        setLoadingStep(`Painting slide ${i + 1} of ${updatedSlides.length}...`);
        
        const imageResponse = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: {
            parts: [{ text: `A masterpiece in European classical art style, oil on canvas, high detail, atmospheric lighting, full-frame composition filling the entire canvas: ${updatedSlides[i].imagePrompt}` }]
          },
          config: {
            imageConfig: { aspectRatio: "1:1" }
          }
        });

        const imagePart = imageResponse.candidates?.[0]?.content?.parts.find(p => p.inlineData);
        if (imagePart?.inlineData) {
          updatedSlides[i].imageUrl = `data:image/png;base64,${imagePart.inlineData.data}`;
          setSlides([...updatedSlides]); // Update UI incrementally
        }
      }

    } catch (error) {
      console.error(error);
      showToast("⚠️ Generation failed. Please try again.", "error");
      setCurrentPage('input');
    } finally {
      setLoading(false);
      setLoadingStep('');
    }
  };

  const handleDownload = async () => {
    showToast("✨ Exporting gallery...");
    try {
      for (let i = 0; i < slides.length; i++) {
        const node = slideRefs.current[i];
        if (node) {
          const dataUrl = await toPng(node, {
            canvasWidth: 1080,
            canvasHeight: 1080,
            pixelRatio: 1,
          });
          const link = document.createElement('a');
          link.download = `viral-post-slide-${i + 1}.png`;
          link.href = dataUrl;
          link.click();
          await new Promise(resolve => setTimeout(resolve, 400));
        }
      }
      showToast("✅ All slides saved!");
    } catch (error) {
      showToast("❌ Export failed.", "error");
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto relative overflow-hidden">
      <AnimatePresence mode="wait">
        {currentPage === 'intro' && (
          <IntroPage 
            key="intro" 
            onStart={() => setCurrentPage('input')} 
          />
        )}
        {currentPage === 'input' && (
          <InputPage 
            key="input" 
            context={context}
            setContext={setContext}
            cta={cta}
            setCta={setCta}
            onBack={() => setCurrentPage('intro')}
            onGenerate={generateSlideshow}
            loading={loading}
            loadingStep={loadingStep}
          />
        )}
        {currentPage === 'results' && (
          <ResultsPage 
            key="results" 
            slides={slides}
            onBack={() => setCurrentPage('input')}
            onDownload={handleDownload}
            slideRefs={slideRefs}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <Toast 
            message={toast.message} 
            type={toast.type} 
            onClose={() => setToast(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
