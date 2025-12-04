import React, { useState, useCallback } from 'react';
import { Sparkles, Shirt, Info } from 'lucide-react';
import UploadSection from './components/UploadSection';
import OutfitCard from './components/OutfitCard';
import EditModal from './components/EditModal';
import { ImageFile, OutfitStyle, GeneratedOutfit, ProcessingState } from './types';
import { generateOutfit, editOutfit } from './services/geminiService';

function App() {
  const [selectedImage, setSelectedImage] = useState<ImageFile | null>(null);
  const [outfits, setOutfits] = useState<Record<string, GeneratedOutfit>>({});
  const [processing, setProcessing] = useState<ProcessingState>({});
  
  // Edit Modal State
  const [editingOutfit, setEditingOutfit] = useState<GeneratedOutfit | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isEditingProcessing, setIsEditingProcessing] = useState(false);

  const handleImageSelected = useCallback(async (file: ImageFile) => {
    setSelectedImage(file);
    
    // Immediately trigger generation for all 3 styles
    const styles = [OutfitStyle.CASUAL, OutfitStyle.BUSINESS, OutfitStyle.NIGHT_OUT];
    
    // Set all to processing initially
    setProcessing(prev => {
      const next = { ...prev };
      styles.forEach(s => next[s] = true);
      return next;
    });

    // Trigger individual requests in parallel (but catching errors individually)
    styles.forEach(style => {
      generateStyle(file.base64, style);
    });
  }, []);

  const generateStyle = async (base64Item: string, style: OutfitStyle) => {
    try {
      setProcessing(prev => ({ ...prev, [style]: true }));
      
      const imageUrl = await generateOutfit(base64Item, style);
      
      const newOutfit: GeneratedOutfit = {
        id: crypto.randomUUID(),
        style,
        imageUrl,
        timestamp: Date.now()
      };

      setOutfits(prev => ({
        ...prev,
        [style]: newOutfit
      }));
    } catch (error) {
      console.error(`Failed to generate ${style}:`, error);
      // Could add toast notification here
    } finally {
      setProcessing(prev => ({ ...prev, [style]: false }));
    }
  };

  const handleClear = () => {
    setSelectedImage(null);
    setOutfits({});
    setProcessing({});
  };

  const handleRegenerate = (style: OutfitStyle) => {
    if (selectedImage) {
      generateStyle(selectedImage.base64, style);
    }
  };

  const openEditModal = (outfit: GeneratedOutfit) => {
    setEditingOutfit(outfit);
    setIsEditModalOpen(true);
  };

  const handleConfirmEdit = async (outfitId: string, prompt: string) => {
    if (!editingOutfit) return;

    setIsEditingProcessing(true);
    try {
      const newImageUrl = await editOutfit(editingOutfit.imageUrl, prompt);
      
      const updatedOutfit: GeneratedOutfit = {
        ...editingOutfit,
        id: crypto.randomUUID(), // New ID to force re-render if needed
        imageUrl: newImageUrl,
        timestamp: Date.now()
      };

      // Update the outfits state with the modified version
      setOutfits(prev => ({
        ...prev,
        [editingOutfit.style]: updatedOutfit
      }));

      // Close modal
      setIsEditModalOpen(false);
      setEditingOutfit(null);
    } catch (error) {
      console.error("Failed to edit outfit:", error);
      alert("Something went wrong while editing. Please try again.");
    } finally {
      setIsEditingProcessing(false);
    }
  };

  const isAnyProcessing = Object.values(processing).some(v => v);

  return (
    <div className="min-h-screen pb-20 font-sans text-gray-900 bg-gradient-to-br from-[#fdf8f6] to-[#f4ebe8]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-brand-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-200">
              <Shirt size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-serif font-bold text-gray-900 tracking-tight">NanoStyle</h1>
              <p className="text-xs text-brand-600 font-medium uppercase tracking-widest hidden sm:block">Virtual AI Stylist</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-brand-50 rounded-full text-brand-800 text-sm font-medium border border-brand-100">
                <Sparkles size={16} />
                <span>Created by Lansar</span>
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Intro / Upload */}
        <div className="text-center mb-12">
          {!selectedImage && (
            <div className="max-w-2xl mx-auto mb-10">
              <h2 className="text-4xl sm:text-5xl font-serif font-bold text-gray-900 mb-6 leading-tight">
                Your personal stylist,<br />
                <span className="text-brand-500">reimagined by AI.</span>
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed">
                Struggling to style a difficult piece? Upload it below, and we'll instantly generate three complete outfits for different occasions.
              </p>
            </div>
          )}
          
          <UploadSection 
            onImageSelected={handleImageSelected} 
            selectedImage={selectedImage} 
            onClear={handleClear}
            isProcessing={isAnyProcessing && !Object.keys(outfits).length} // Lock only if nothing generated yet
          />
        </div>

        {/* Results Grid */}
        {selectedImage && (
          <div className="animate-slide-up">
            <div className="flex items-center gap-4 mb-8">
              <div className="h-px bg-brand-200 flex-1" />
              <h3 className="font-serif text-2xl font-semibold text-gray-800">Curated Looks</h3>
              <div className="h-px bg-brand-200 flex-1" />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[OutfitStyle.CASUAL, OutfitStyle.BUSINESS, OutfitStyle.NIGHT_OUT].map((style) => (
                <div key={style} className="h-[500px]">
                  <OutfitCard
                    style={style}
                    outfit={outfits[style] || null}
                    isLoading={!!processing[style]}
                    onEdit={openEditModal}
                    onRegenerate={handleRegenerate}
                  />
                </div>
              ))}
            </div>
            
            <div className="mt-12 p-6 bg-white rounded-2xl border border-brand-100 shadow-sm flex items-start gap-4">
               <div className="p-2 bg-blue-50 text-blue-600 rounded-lg shrink-0">
                  <Info size={20} />
               </div>
               <div>
                  <h4 className="font-medium text-gray-900 mb-1">How to use the editor</h4>
                  <p className="text-sm text-gray-600">
                    Click the <strong>Edit</strong> button on any generated outfit to open the Magic Editor. 
                    You can then type natural language commands like "Change the pants to jeans" or "Make it monochromatic" 
                    to refine the look instantly using the Nano Banana model.
                  </p>
               </div>
            </div>
          </div>
        )}
      </main>

      <EditModal 
        isOpen={isEditModalOpen}
        onClose={() => !isEditingProcessing && setIsEditModalOpen(false)}
        outfit={editingOutfit}
        onConfirmEdit={handleConfirmEdit}
        isProcessing={isEditingProcessing}
      />
    </div>
  );
}

export default App;
