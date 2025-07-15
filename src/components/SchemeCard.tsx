import React from 'react';
import { ExternalLink, Phone, User, CreditCard, Heart, GraduationCap, Home, Wheat, Info, Bookmark } from 'lucide-react';

interface Scheme {
  id: string;
  name: string;
  nameHindi: string;
  nameTelugu: string;
  category: string;
  description: string;
  descriptionHindi: string;
  descriptionTelugu: string;
  eligibility: string;
  benefits: string;
  applicationLink: string;
  contactNumber: string;
}

interface SchemeCardProps {
  scheme: Scheme;
  language: string;
  onViewDetails: (scheme: Scheme) => void;
  onSaveScheme?: (scheme: Scheme) => void;
}

const categoryIcons = {
  Agriculture: Wheat,
  Business: CreditCard,
  Education: GraduationCap,
  Health: Heart,
  Savings: User,
  Pension: User,
  Housing: Home,
};

const SchemeCard: React.FC<SchemeCardProps> = ({ scheme, language, onViewDetails, onSaveScheme }) => {
  const IconComponent = categoryIcons[scheme.category as keyof typeof categoryIcons] || User;
  
  const getName = () => {
    switch (language) {
      case 'te-IN': return scheme.nameTelugu;
      case 'hi-IN': return scheme.nameHindi;
      default: return scheme.name;
    }
  };

  const getDescription = () => {
    switch (language) {
      case 'te-IN': return scheme.descriptionTelugu;
      case 'hi-IN': return scheme.descriptionHindi;
      default: return scheme.description;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 p-6 border border-gray-100 hover:border-blue-200">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <IconComponent className="w-6 h-6 text-blue-600" />
          </div>
        </div>
        
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {getName()}
          </h3>
          
          <p className="text-gray-600 mb-4 leading-relaxed">
            {getDescription()}
          </p>
          
          <div className="space-y-3">
            <div>
              <h4 className="font-medium text-gray-800 mb-1">
                {language === 'te-IN' ? 'అర్హత:' : 
                 language === 'hi-IN' ? 'पात्रता:' : 
                 'Eligibility:'}
              </h4>
              <p className="text-sm text-gray-600">{scheme.eligibility}</p>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-800 mb-1">
                {language === 'te-IN' ? 'ప్రయోజనాలు:' : 
                 language === 'hi-IN' ? 'लाभ:' : 
                 'Benefits:'}
              </h4>
              <p className="text-sm text-gray-600">{scheme.benefits}</p>
            </div>
          </div>
          
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => onViewDetails(scheme)}
              className="inline-flex items-center justify-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
            >
              <Info className="w-4 h-4 mr-2" />
              {language === 'te-IN' ? 'వివరాలు చూడండి' : 
               language === 'hi-IN' ? 'विवरण देखें' : 
               'View Details'}
            </button>
            
            <a
              href={scheme.applicationLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              {language === 'te-IN' ? 'దరఖాస్తు చేయండి' : 
               language === 'hi-IN' ? 'आवेदन करें' : 
               'Apply Now'}
            </a>
            
            <a
              href={`tel:${scheme.contactNumber}`}
              className="inline-flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
            >
              <Phone className="w-4 h-4 mr-2" />
              {scheme.contactNumber}
            </a>
            
            {onSaveScheme && (
              <button
                onClick={() => onSaveScheme(scheme)}
                className="inline-flex items-center justify-center px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-sm font-medium"
              >
                <Bookmark className="w-4 h-4 mr-2" />
                {language === 'te-IN' ? 'సేవ్ చేయండి' : 
                 language === 'hi-IN' ? 'सहेजें' : 
                 'Save'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SchemeCard;