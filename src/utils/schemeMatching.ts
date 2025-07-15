import schemesData from '../data/schemes.json';

export interface Scheme {
  id: string;
  name: string;
  nameHindi: string;
  nameTelugu: string;
  category: string;
  description: string;
  descriptionHindi: string;
  descriptionTelugu: string;
  keywords: string[];
  eligibility: string;
  benefits: string;
  applicationLink: string;
  contactNumber: string;
}

export const schemes: Scheme[] = schemesData.schemes;

export const matchSchemes = (input: string): Scheme[] => {
  if (!input.trim()) return [];

  const normalizedInput = input.toLowerCase().trim();
  const words = normalizedInput.split(/\s+/);
  
  const matchedSchemes = schemes.map(scheme => {
    let score = 0;
    
    // Check for exact keyword matches
    scheme.keywords.forEach(keyword => {
      const normalizedKeyword = keyword.toLowerCase();
      
      // Exact word match gets highest score
      if (words.includes(normalizedKeyword)) {
        score += 10;
      }
      // Partial match gets medium score
      else if (normalizedInput.includes(normalizedKeyword)) {
        score += 5;
      }
      // Keyword contains input word gets lower score
      else if (words.some(word => word.length > 2 && normalizedKeyword.includes(word))) {
        score += 2;
      }
    });
    
    // Boost scores for category matches
    const categoryKeywords = {
      'agriculture': ['farm', 'crop', 'kisan', 'रैत', 'రైతు', 'खेत', 'పంట'],
      'business': ['business', 'loan', 'money', 'व्यापार', 'వ్యాపారం', 'रुपया', 'డబ్బు'],
      'health': ['health', 'medical', 'doctor', 'hospital', 'स्वास्थ्य', 'ఆరోగ్యం'],
      'education': ['education', 'school', 'study', 'children', 'शिक्षा', 'చదువు', 'పిల్లలు'],
      'housing': ['house', 'home', 'construction', 'घर', 'ఇల్లు'],
    };
    
    Object.entries(categoryKeywords).forEach(([category, keywords]) => {
      if (scheme.category.toLowerCase().includes(category)) {
        keywords.forEach(keyword => {
          if (normalizedInput.includes(keyword.toLowerCase())) {
            score += 3;
          }
        });
      }
    });
    
    return { scheme, score };
  })
  .filter(item => item.score > 0)
  .sort((a, b) => b.score - a.score)
  .map(item => item.scheme);

  // Return top 5 matches
  return matchedSchemes.slice(0, 5);
};

export const getPopularSchemes = (): Scheme[] => {
  // Return most commonly used schemes
  const popularIds = ['pm-kisan', 'mudra-yojana', 'ayushman-bharat', 'mid-day-meal', 'housing-scheme'];
  return schemes.filter(scheme => popularIds.includes(scheme.id));
};