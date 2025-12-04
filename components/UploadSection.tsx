import React, { useRef } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';
import { ImageFile } from '../types';

interface UploadSectionProps {
  onImageSelected: (file: ImageFile) => void;
  selectedImage: ImageFile | null;
  onClear: () => void;
  isProcessing: boolean;
}

const UploadSection: React.FC<UploadSectionProps> = ({ 
  onImageSelected, 
  selectedImage, 
  onClear,
  isProcessing
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      
      reader.onload = (event) => {
        if (event.target?.result) {
          onImageSelected({
            file,
            previewUrl: URL.createObjectURL(file),
            base64: event.target.result as string
          });
        }
      };
      
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
       const file = e.dataTransfer.files[0];
       const reader = new FileReader();
       reader.onload = (event) => {
        if (event.target?.result) {
          onImageSelected({
            file,
            previewUrl: URL.createObjectURL(file),
            base64: event.target.result as string
          });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mb-12">
      {!selectedImage ? (
        <div 
          onClick={() => !isProcessing && inputRef.current?.click()}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className={`
            relative border-2 border-dashed rounded-3xl p-12 text-center cursor-pointer transition-all duration-300
            ${isProcessing ? 'opacity-50 cursor-not-allowed border-gray-300 bg-gray-50' : 'border-brand-300 hover:border-brand-500 hover:bg-brand-50 hover:shadow-lg bg-white'}
          `}
        >
          <input 
            type="file" 
            ref={inputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
            disabled={isProcessing}
          />
          <div className="flex flex-col items-center gap-4">
            <div className="p-4 bg-brand-100 rounded-full text-brand-600">
              <Upload size={32} />
            </div>
            <div>
              <h3 className="text-xl font-serif font-semibold text-gray-800 mb-2">Upload your item</h3>
              <p className="text-gray-500">Click to upload or drag & drop a photo of a clothing piece</p>
            </div>
            <p className="text-xs text-gray-400 mt-2 uppercase tracking-wider">Supports JPG, PNG</p>
          </div>
        </div>
      ) : (
        <div className="relative bg-white p-4 rounded-3xl shadow-xl border border-brand-100 flex flex-col sm:flex-row items-center gap-6 animate-fade-in">
          <div className="w-full sm:w-1/3 aspect-square rounded-2xl overflow-hidden bg-gray-100 relative group">
            <img 
              src={selectedImage.previewUrl} 
              alt="Selected Item" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
          </div>
          
          <div className="flex-1 text-center sm:text-left">
            <h3 className="text-xl font-serif font-semibold text-gray-800 mb-2">Item Analyzed</h3>
            <p className="text-gray-600 mb-6">We're ready to style this piece. Generating your outfits will just take a moment.</p>
            
            <div className="flex gap-3 justify-center sm:justify-start">
              <button 
                onClick={onClear}
                disabled={isProcessing}
                className="px-6 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-colors text-sm font-medium disabled:opacity-50"
              >
                Change Item
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadSection;
