import React, { useState } from 'react';
import {
  X,
  Terminal,
  Download,
  CheckCircle,
  Copy,
  ExternalLink,
  Laptop,
  FolderCode,
  Zap,
} from 'lucide-react';

interface LocalRunGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LocalRunGuideModal: React.FC<LocalRunGuideModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null);

  if (!isOpen) return null;

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSnippet(id);
    setTimeout(() => setCopiedSnippet(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-100 text-indigo-700 rounded-lg">
              <Laptop className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                How to Run TaskPilot on Your Laptop
              </h2>
              <p className="text-xs text-slate-500">
                Beginner-friendly step-by-step instructions. Zero API keys required.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto text-xs sm:text-sm text-slate-600">
          {/* Key Reassurance Banner */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-emerald-950 text-sm">
                100% Free & Open — No Subscriptions or API Keys
              </h3>
              <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                TaskPilot runs completely client-side using React and Vite. You do not need a paid account, Google Cloud billing, or Gemini API keys to run and use this entire study planner.
              </p>
            </div>
          </div>

          {/* Step 1 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                1
              </span>
              <h4 className="font-bold text-slate-900 text-sm">
                Install Node.js (If you haven't already)
              </h4>
            </div>
            <p className="text-xs text-slate-500 pl-8 leading-relaxed">
              Node.js is the free runtime that powers modern web development. Download and install the <strong>LTS version</strong> for Windows, Mac, or Linux from{' '}
              <a
                href="https://nodejs.org"
                target="_blank"
                rel="noreferrer"
                className="text-indigo-600 font-semibold underline inline-flex items-center gap-0.5"
              >
                nodejs.org <ExternalLink className="w-3 h-3" />
              </a>
              .
            </p>
          </div>

          {/* Step 2 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                2
              </span>
              <h4 className="font-bold text-slate-900 text-sm">
                Extract the Project Files
              </h4>
            </div>
            <p className="text-xs text-slate-500 pl-8 leading-relaxed">
              In Google AI Studio Build, click the <strong>Export / Download Zip</strong> icon or clone the repository to a folder on your computer (e.g. <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-slate-800">~/Documents/TaskPilot</code>).
            </p>
          </div>

          {/* Step 3 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                3
              </span>
              <h4 className="font-bold text-slate-900 text-sm">
                Install Dependencies
              </h4>
            </div>
            <p className="text-xs text-slate-500 pl-8 leading-relaxed">
              Open your Terminal (Mac/Linux) or Command Prompt / PowerShell (Windows), navigate to your folder, and run:
            </p>
            <div className="ml-8 relative">
              <pre className="p-3 bg-slate-900 text-emerald-400 font-mono text-xs rounded-xl overflow-x-auto">
                npm install
              </pre>
              <button
                type="button"
                onClick={() => copyText('npm install', 'npm-install')}
                className="absolute right-2 top-2 p-1.5 text-xs text-slate-400 hover:text-white bg-slate-800 rounded-md"
              >
                {copiedSnippet === 'npm-install' ? (
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Step 4 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                4
              </span>
              <h4 className="font-bold text-slate-900 text-sm">
                Start the Local Server
              </h4>
            </div>
            <p className="text-xs text-slate-500 pl-8 leading-relaxed">
              Launch the Vite development server:
            </p>
            <div className="ml-8 relative">
              <pre className="p-3 bg-slate-900 text-emerald-400 font-mono text-xs rounded-xl overflow-x-auto">
                npm run dev
              </pre>
              <button
                type="button"
                onClick={() => copyText('npm run dev', 'npm-dev')}
                className="absolute right-2 top-2 p-1.5 text-xs text-slate-400 hover:text-white bg-slate-800 rounded-md"
              >
                {copiedSnippet === 'npm-dev' ? (
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Step 5 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                5
              </span>
              <h4 className="font-bold text-slate-900 text-sm">
                Open in Your Browser
              </h4>
            </div>
            <p className="text-xs text-slate-500 pl-8 leading-relaxed">
              Open your browser and visit{' '}
              <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
                http://localhost:5173
              </span>
              . Everything is running privately on your machine!
            </p>
          </div>

          {/* Build for Production */}
          <div className="border-t border-slate-100 pt-4 text-xs text-slate-500">
            <span className="font-bold text-slate-700">Need a standalone HTML/JS build?</span> Run{' '}
            <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-slate-800">npm run build</code>{' '}
            to compile the entire project into a self-contained static <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-slate-800">dist/</code> folder ready for GitHub Pages, Netlify, or Vercel for free.
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all shadow-xs"
          >
            Got It, Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
