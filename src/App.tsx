/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";
import { 
  Download, 
  Image as ImageIcon, 
  Layout, 
  Moon, 
  Plus, 
  RefreshCw, 
  Sun, 
  Upload, 
  Zap,
  Sparkles,
  Camera,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import React, { useState, useRef, useEffect } from "react";

// --- Types ---

type AppMode = 'poster' | 'product';
type Theme = 'light' | 'dark';

interface GenerationResult {
  id: string;
  url: string;
  prompt: string;
}

// --- Constants ---

const GEMINI_MODEL = "gemini-2.5-flash-image";

// --- Components ---

export default function App() {
  const [theme, setTheme] = useState<Theme>('light');
  const [activeTab, setActiveTab] = useState<AppMode>('poster');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<GenerationResult[]>([]);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  // Form States
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [price, setPrice] = useState("");
  const [prompt, setPrompt] = useState("");
  const [isAutoPrompt, setIsAutoPrompt] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize Theme
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const generatePosters = async () => {
    if (!previewImage) return;
    setLoading(true);
    setResults([]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const base64Data = previewImage.split(',')[1];
      const mimeType = previewImage.split(';')[0].split(':')[1];

      const newResults: GenerationResult[] = [];

      // We generate 3 alternatives
      for (let i = 0; i < 3; i++) {
        let finalPrompt = "";
        if (activeTab === 'poster') {
          const style = i === 0 ? "modern and minimalist" : i === 1 ? "vibrant and energetic" : "elegant and luxury";
          finalPrompt = isAutoPrompt 
            ? `Create a professional promotional poster for this product. 
               Style: ${style}. 
               Include the following text clearly: 
               Main Title: "${title}", 
               Subtitle: "${subtitle}", 
               Price: "${price}". 
               The product from the image should be the centerpiece. Square layout.`
            : `${prompt}. Include Title: "${title}", Subtitle: "${subtitle}", Price: "${price}". Square layout.`;
        } else {
          const style = i === 0 ? "studio lighting with soft shadows" : i === 1 ? "natural outdoor lifestyle setting" : "minimalist geometric background";
          finalPrompt = isAutoPrompt
            ? `Place this product in a professional ${style}. High-end commercial photography style. Square layout.`
            : `${prompt}. Professional product photography style. Square layout.`;
        }

        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: {
            parts: [
              { inlineData: { data: base64Data, mimeType } },
              { text: finalPrompt }
            ]
          },
          config: {
            imageConfig: {
              aspectRatio: "1:1"
            }
          }
        });

        const imagePart = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
        if (imagePart?.inlineData) {
          newResults.push({
            id: Math.random().toString(36).substr(2, 9),
            url: `data:image/png;base64,${imagePart.inlineData.data}`,
            prompt: finalPrompt
          });
        }
      }

      setResults(newResults);
    } catch (error) {
      console.error("Generation failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = (url: string, id: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `instaposter-${id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 font-sans text-slate-900 dark:text-slate-100">
      {/* Background Gradient */}
      <div className="fixed inset-0 bg-gradient-to-br from-blue-100/50 via-white to-blue-50/30 dark:from-blue-900/20 dark:via-slate-950 dark:to-slate-900 -z-10" />

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/70">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Zap className="text-white w-6 h-6 fill-current" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              INSTAPOSTER
            </h1>
          </div>
          
          <button 
            onClick={toggleTheme}
            className="p-2.5 rounded-full hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors"
            id="theme-toggle"
          >
            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Navigation Tabs */}
        <div className="flex justify-center mb-12">
          <div className="bg-white dark:bg-slate-900 p-1.5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex gap-1">
            <button
              onClick={() => { setActiveTab('poster'); setResults([]); }}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl transition-all ${
                activeTab === 'poster' 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500'
              }`}
            >
              <Layout className="w-4 h-4" />
              <span className="font-medium">Poster Maker</span>
            </button>
            <button
              onClick={() => { setActiveTab('product'); setResults([]); }}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl transition-all ${
                activeTab === 'product' 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500'
              }`}
            >
              <Camera className="w-4 h-4" />
              <span className="font-medium">Product Photo</span>
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Input Section */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <section className="bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-xl shadow-blue-500/5 border border-slate-200 dark:border-slate-800">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                {activeTab === 'poster' ? <Sparkles className="w-5 h-5 text-blue-500" /> : <Camera className="w-5 h-5 text-blue-500" />}
                {activeTab === 'poster' ? 'Buat Poster Promosi' : 'Foto Produk Profesional'}
              </h2>

              <div className="space-y-6">
                {/* Image Upload Area */}
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative aspect-video rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center gap-3 overflow-hidden
                    ${previewImage ? 'border-blue-500 bg-blue-50/30 dark:bg-blue-900/10' : 'border-slate-300 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500'}
                  `}
                >
                  {previewImage ? (
                    <>
                      <img src={previewImage} alt="Preview" className="absolute inset-0 w-full h-full object-contain p-2" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Plus className="text-white w-8 h-8" />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                        <Upload className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="text-center">
                        <p className="font-medium">Klik untuk unggah foto produk</p>
                        <p className="text-sm text-slate-500">PNG, JPG up to 10MB</p>
                      </div>
                    </>
                  )}
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleImageUpload} 
                    className="hidden" 
                    accept="image/*"
                  />
                </div>

                {activeTab === 'poster' && (
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-500 mb-1.5 ml-1">Judul Utama</label>
                      <input 
                        type="text" 
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Contoh: Diskon Akhir Tahun"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-500 mb-1.5 ml-1">Subjudul</label>
                      <input 
                        type="text" 
                        value={subtitle}
                        onChange={(e) => setSubtitle(e.target.value)}
                        placeholder="Contoh: Koleksi Terbaru 2024"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-500 mb-1.5 ml-1">Harga</label>
                      <input 
                        type="text" 
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="Contoh: Mulai Rp 99.000"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      />
                    </div>
                  </div>
                )}

                {/* Prompt Section */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-medium text-slate-500 ml-1">Instruksi AI (Prompt)</label>
                    <button 
                      onClick={() => setIsAutoPrompt(!isAutoPrompt)}
                      className={`text-xs font-semibold px-2 py-1 rounded-md transition-colors ${isAutoPrompt ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/40' : 'bg-slate-100 text-slate-600 dark:bg-slate-800'}`}
                    >
                      {isAutoPrompt ? 'Otomatis Aktif' : 'Manual'}
                    </button>
                  </div>
                  
                  {!isAutoPrompt && (
                    <textarea 
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Jelaskan gaya atau latar belakang yang diinginkan..."
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all min-h-[100px] resize-none"
                    />
                  )}
                  
                  {isAutoPrompt && (
                    <div className="p-4 rounded-xl bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 text-sm text-blue-700 dark:text-blue-300 flex gap-3">
                      <Sparkles className="w-5 h-5 shrink-0" />
                      <p>AI akan secara otomatis menentukan desain terbaik untuk produk Anda dengan 3 variasi gaya yang berbeda.</p>
                    </div>
                  )}
                </div>

                <button 
                  onClick={generatePosters}
                  disabled={loading || !previewImage}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white rounded-2xl font-bold text-lg shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 group"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      <span>Sedang Merancang...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-5 h-5 group-hover:scale-110 transition-transform" />
                      <span>Generate 3 Alternatif</span>
                    </>
                  )}
                </button>
              </div>
            </section>

            <div className="flex gap-3 p-4 rounded-2xl bg-slate-100 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-sm">
              <Info className="w-5 h-5 shrink-0 text-blue-500" />
              <p>
                Ukuran poster / foto produk menyesuaikan dengan ukuran foto/gambar yang diupload, sesuai kebutuhan anda. Rekomendasi 1:1, 4:5, 16:9.
              </p>
            </div>
          </motion.div>

          {/* Results Section */}
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-semibold">Hasil Karya AI</h2>
              {results.length > 0 && (
                <span className="text-sm text-blue-600 font-medium">3 Alternatif Siap</span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-8">
              <AnimatePresence mode="popLayout">
                {loading ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="aspect-square rounded-3xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center p-12 text-center gap-6"
                  >
                    <div className="relative">
                      <div className="w-20 h-20 border-4 border-blue-100 dark:border-blue-900 rounded-full animate-pulse" />
                      <RefreshCw className="absolute inset-0 m-auto w-8 h-8 text-blue-600 animate-spin" />
                    </div>
                    <div className="space-y-2">
                      <p className="text-lg font-semibold">Menganalisis Foto Produk...</p>
                      <p className="text-slate-500 text-sm">Gemini sedang meracik desain poster yang memukau untuk Anda.</p>
                    </div>
                  </motion.div>
                ) : results.length > 0 ? (
                  results.map((result, idx) => (
                    <motion.div
                      key={result.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="group relative bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-xl border border-slate-200 dark:border-slate-800"
                    >
                      <div className="aspect-square relative">
                        <img 
                          src={result.url} 
                          alt={`Result ${idx + 1}`} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                          <button 
                            onClick={() => downloadImage(result.url, result.id)}
                            className="w-full py-3 bg-white text-slate-900 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-50 transition-colors"
                          >
                            <Download className="w-5 h-5" />
                            Unduh Poster
                          </button>
                        </div>
                      </div>
                      <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-500">Alternatif #{idx + 1}</span>
                        <div className="flex gap-1">
                          {[1, 2, 3].map(i => (
                            <div key={i} className={`w-1.5 h-1.5 rounded-full ${i === idx + 1 ? 'bg-blue-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="aspect-square rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center p-12 text-center text-slate-400">
                    <ImageIcon className="w-16 h-16 mb-4 opacity-20" />
                    <p className="text-lg font-medium">Belum ada hasil</p>
                    <p className="text-sm">Isi formulir dan klik Generate untuk melihat keajaiban AI.</p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-20 py-12 border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-blue-600" />
            <span className="font-bold tracking-tight">INSTAPOSTER AI</span>
          </div>
          <p className="text-slate-500 text-sm">
            © 2026 INSTAPOSTER. Ditenagai oleh Google Gemini AI.
          </p>
        </div>
      </footer>
    </div>
  );
}
