import React, { useState } from 'react';
import { X, Wand2, ArrowRight } from 'lucide-react';
import { GeneratedOutfit } from '../types';

interface EditModalProps {
  isOpen: boolean;
  onClose: () => void;
  outfit: GeneratedOutfit | null;
  onConfirmEdit: (outfitId: string, prompt: string) => void;
  isProcessing: boolean;
}

const EditModal: React.FC<EditModalProps> = ({ 
  isOpen, 
  onClose, 
  outfit, 
  onConfirmEdit,
  isProcessing 
}) => {
  const [prompt, setPrompt] = useState('');

  if (!isOpen || !outfit) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      onConfirmEdit(outfit.id, prompt);
      setPrompt('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
        onClick={!isProcessing ? onClose : undefined}
      />

      {/* Modal Content */}
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          disabled={isProcessing}
          className="absolute top-4 right-4 z-10 p-2 bg-white/50 hover:bg-white rounded-full transition-colors disabled:opacity-0"
        >
          <X size={20} />
        </button>

        {/* Image Side */}
        <div className="w-full md:w-1/2 bg-gray-100 flex items-center justify-center relative p-6 md:p-0">
          <div className="relative w-full h-full max-h-[50vh] md:max-h-full">
            <img 
              src={outfit.imageUrl} 
              alt="Outfit to edit" 
              className="w-full h-full object-contain md:object-cover"
            />
             {isProcessing && (
                <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3">
                   <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
                   <p className="font-medium text-brand-800">Applying changes...</p>
                </div>
             )}
          </div>
        </div>

        {/* Controls Side */}
        <div className="w-full md:w-1/2 p-8 flex flex-col justify-center bg-white">
          <div className="mb-6">
            <div className="flex items-center gap-2 text-brand-600 mb-2">
                <Wand2 size={20} />
                <span className="text-sm font-semibold uppercase tracking-wider">Magic Editor</span>
            </div>
            <h2 className="text-3xl font-serif font-bold text-gray-900 mb-3">Refine this Look</h2>
            <p className="text-gray-500">
              Want to change something? Just tell the AI what to do. It understands natural language.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="edit-prompt" className="text-sm font-medium text-gray-700 ml-1">
                Your Instruction
              </label>
              <textarea
                id="edit-prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., 'Add a vintage filter', 'Replace the heels with sneakers', 'Make the background dark wood'..."
                className="w-full p-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all resize-none text-gray-800 placeholder-gray-400"
                rows={4}
                disabled={isProcessing}
              />
            </div>

            <div className="flex gap-3 pt-2">
                <button
                    type="button"
                    onClick={onClose}
                    disabled={isProcessing}
                    className="flex-1 py-3 px-6 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                    Cancel
                </button>
                <button 
                    type="submit"
                    disabled={!prompt.trim() || isProcessing}
                    className="flex-[2] py-3 px-6 rounded-xl bg-brand-600 text-white font-medium hover:bg-brand-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2"
                >
                    {isProcessing ? 'Generating...' : (
                        <>
                            Generate Changes <ArrowRight size={18} />
                        </>
                    )}
                </button>
            </div>
          </form>

          {/* Examples */}
          <div className="mt-8 pt-6 border-t border-gray-100">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Try these prompts</p>
            <div className="flex flex-wrap gap-2">
              {['Make it more colorful', 'Add a leather jacket', 'Change background to beach'].map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setPrompt(suggestion)}
                  disabled={isProcessing}
                  className="text-xs bg-gray-50 hover:bg-brand-50 text-gray-600 hover:text-brand-700 py-1.5 px-3 rounded-lg border border-gray-200 hover:border-brand-200 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditModal;
