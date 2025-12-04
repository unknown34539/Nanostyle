export enum OutfitStyle {
  CASUAL = 'Casual',
  BUSINESS = 'Business',
  NIGHT_OUT = 'Night Out'
}

export interface GeneratedOutfit {
  id: string;
  style: OutfitStyle;
  imageUrl: string; // Data URL
  timestamp: number;
}

export interface ProcessingState {
  [key: string]: boolean; // key is style enum or outfit id
}

export type ImageFile = {
  file: File;
  previewUrl: string;
  base64: string;
};
