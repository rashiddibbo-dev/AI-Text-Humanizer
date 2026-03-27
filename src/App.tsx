import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Sparkles, Copy, Check, AlertCircle, ArrowRightLeft } from 'lucide-react';
import { motion } from 'motion/react';

const TONES = [
  { id: 'casual', label: 'Casual & Friendly' },
  { id: 'formal', label: 'Professional & Formal' },
  { id: 'academic', label: 'Academic & Objective' },
  { id: 'persuasive', label: 'Persuasive & Engaging' },
  { id: 'storytelling', label: 'Storytelling & Narrative' }
];

export default function App() {
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [selectedTone, setSelectedTone] = useState(TONES[0].id);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleHumanize = async () => {
    if (!inputText.trim()) return;

    setIsProcessing(true);
    setError(null);
    setOutputText('');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are an expert human copywriter and editor. Your task is to rewrite the provided text so that it reads 100% like a human and completely bypasses AI detection tools.

Tone requested: ${selectedTone}

CRITICAL INSTRUCTIONS TO BYPASS AI DETECTION:
1. High Burstiness: Vary sentence length drastically. Mix very short, punchy sentences (2-5 words) with longer, flowing, complex sentences.
2. High Perplexity: Avoid predictable word choices. Use unique, conversational, and slightly unconventional vocabulary.
3. Human Nuance: Write like a real person. Use colloquialisms, idioms, and natural phrasing. Don't over-polish. It should feel organic.
4. Banned Words: NEVER use typical AI vocabulary such as: delve, tapestry, testament, crucial, vital, moreover, furthermore, additionally, in conclusion, ultimately, it is important to note, landscape, realm, beacon, embark.
5. Formatting: Do not use perfectly symmetrical paragraphs. Vary paragraph lengths.
6. Voice: Inject a distinct, conversational voice appropriate for the tone. Use active voice.

Original Text:
${inputText}

Output ONLY the rewritten text. No introductory or concluding remarks.`,
        config: {
          temperature: 0.9,
        }
      });

      if (response.text) {
        setOutputText(response.text.trim());
      } else {
        throw new Error('No text generated.');
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An error occurred while processing the text.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopy = async () => {
    if (!outputText) return;
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="text-center space-y-4 pt-4 md:pt-8 pb-4">
          <div className="inline-flex items-center justify-center p-3 bg-indigo-100 text-indigo-600 rounded-2xl mb-2 shadow-sm">
            <Sparkles className="w-8 h-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
            AI Text Humanizer
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Transform robotic, AI-generated text into natural, engaging human writing.
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-6 items-center">
          {/* Input Section */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[550px]">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h2 className="font-semibold text-slate-700">Input Text</h2>
              <span className="text-xs font-medium text-slate-400 uppercase tracking-wider bg-slate-100 px-2 py-1 rounded-md">AI Generated</span>
            </div>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste your AI-generated text here..."
              className="flex-1 w-full p-6 resize-none outline-none text-slate-700 leading-relaxed focus:ring-inset focus:ring-2 focus:ring-indigo-50/50 transition-shadow"
            />
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <select
                value={selectedTone}
                onChange={(e) => setSelectedTone(e.target.value)}
                className="bg-white border border-slate-200 text-slate-700 text-sm rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 block p-2.5 outline-none shadow-sm cursor-pointer"
              >
                {TONES.map(tone => (
                  <option key={tone.id} value={tone.id}>{tone.label}</option>
                ))}
              </select>
              <button
                onClick={handleHumanize}
                disabled={!inputText.trim() || isProcessing}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                {isProcessing ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  >
                    <Sparkles className="w-4 h-4" />
                  </motion.div>
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                Humanize
              </button>
            </div>
          </div>

          {/* Center Arrow (Desktop) */}
          <div className="hidden lg:flex items-center justify-center">
            <div className="p-3 bg-white rounded-full shadow-sm border border-slate-200 text-slate-400">
              <ArrowRightLeft className="w-6 h-6" />
            </div>
          </div>

          {/* Output Section */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[550px]">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h2 className="font-semibold text-slate-700">Humanized Result</h2>
              <button
                onClick={handleCopy}
                disabled={!outputText}
                className="text-slate-400 hover:text-indigo-600 transition-colors disabled:opacity-50 p-1 rounded-md hover:bg-indigo-50"
                title="Copy to clipboard"
              >
                {copied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>
            <div className="flex-1 w-full p-6 overflow-y-auto relative">
              {isProcessing ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 space-y-4 bg-white/80 backdrop-blur-sm z-10">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                  >
                    <Sparkles className="w-8 h-8 text-indigo-500" />
                  </motion.div>
                  <p className="text-sm font-medium animate-pulse text-indigo-600">Rewriting naturally...</p>
                </div>
              ) : null}
              
              {error ? (
                <div className="flex items-start gap-3 p-4 text-red-700 bg-red-50 rounded-xl border border-red-100">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <p className="text-sm">{error}</p>
                </div>
              ) : outputText ? (
                <div className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {outputText}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400 text-sm text-center px-8">
                  Your humanized text will appear here. Paste some AI-generated content on the left and click "Humanize".
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
