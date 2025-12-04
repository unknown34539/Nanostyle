import React from 'react';
import { Download, Edit2, Share2, Sparkles, RefreshCw } from 'lucide-react';
import { GeneratedOutfit, OutfitStyle } from '../types';

interface OutfitCardProps {
  style: OutfitStyle;
  outfit: GeneratedOutfit | null;
  isLoading: boolean;
  onEdit: (outfit: GeneratedOutfit) => void;
  onRegenerate: (style: OutfitStyle) => void;
}

const OutfitCard: React.FC<OutfitCardProps> = ({ 
  style, 
  outfit, 
  isLoading, 
  onEdit,
  onRegenerate 
}) => {
  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!outfit) return;
    const link = document.createElement('a');
    link.href = outfit.imageUrl;
    link.download = `nano-style-${style.toLowerCase().replace(' ', '-')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-brand-100 transition-all duration-300 flex flex-col h-full group">
      <div className="p-5 border-b border-brand-50 flex justify-between items-center bg-brand-50/30">
        <h3 className="font-serif text-lg font-semibold text-gray-800">{style}</h3>
        {outfit && (
            <button 
                onClick={() => onRegenerate(style)}
                className="text-gray-400 hover:text-brand-600 transition-colors p-1"
                title="Regenerate this look"
            >
                <RefreshCw size={16} />
            </button>
        )}
      </div>
      
      <div className="relative aspect-[3/4] bg-gray-50 flex items-center justify-center overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center gap-3 text-brand-400">
            <div className="w-8 h-8 border-4 border-brand-200 border-t-brand-500 rounded-full animate-spin"></div>
            <span className="text-sm font-medium animate-pulse">Styling...</span>
          </div>
        ) : outfit ? (
          <div className="w-full h-full relative">
            <img 
              src={outfit.imageUrl} 
              alt={`${style} outfit`} 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {/* Overlay Actions */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100 gap-4">
               <button 
                onClick={() => onEdit(outfit)}
                className="bg-white text-gray-800 px-4 py-2 rounded-full font-medium text-sm flex items-center gap-2 shadow-lg hover:bg-brand-500 hover:text-white transition-all transform hover:scale-105"
              >
                <Edit2 size={14} />
                Edit
              </button>
               <button 
                onClick={handleDownload}
                className="bg-white/90 p-2 rounded-full text-gray-800 hover:bg-white hover:text-brand-600 transition-colors shadow-lg"
                title="Download"
              >
                <Download size={18} />
              </button>
            </div>
          </div>
        ) : (
          <div className="text-gray-300 flex flex-col items-center gap-2">
            <Sparkles size={24} />
            <span className="text-sm">Ready to generate</span>
          </div>
        )}
      </div>

      <div className="p-4 bg-white mt-auto">
        <p className="text-xs text-gray-500 leading-relaxed">
          {outfit 
            ? "AI-generated look featuring your item. Click 'Edit' to tweak with a text prompt." 
            : "Upload an item to see a curated look here."}
        </p>
      </div>
    </div>
  );
};

export default OutfitCard;
