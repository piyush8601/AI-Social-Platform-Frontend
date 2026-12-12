export interface Business {
  id: string;
  name: string;
  industry: string;
  description: string; 
  website?: string | null;
  productsServices: string[]; 
  targetAudience: string; 
  preferredTone: string; 
  verifiedFacts: string[];
  createdAt: string; 
  updatedAt: string;
}

export type BusinessInput = Omit<Business, 'id' | 'createdAt' | 'updatedAt'>;
