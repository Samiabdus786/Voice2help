import React, { useState, useEffect } from 'react';
import { Heart, Info, Users, Smartphone, User } from 'lucide-react';
import FirebaseOtpLogin from './components/FirebaseOtpLogin';
import VoiceInput from './components/VoiceInput';
import SchemeCard from './components/SchemeCard';
import SchemeDetailModal from './components/SchemeDetailModal';
import UserProfile from './components/UserProfile';
import LanguageSelector from './components/LanguageSelector';
import { matchSchemes, getPopularSchemes, Scheme } from './utils/schemeMatching';

// ✅ Speak function for TTS output
const speak = (text: string, lang = "hi-IN") => {
  const synth = window.speechSynthesis;
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang;
  synth.speak(utter);
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<{ email?: string; phone?: string; name?: string } | null>(null);
  const [language, setLanguage] = useState<'en-US' | 'hi-IN' | 'te-IN'>('en-US');
  const [matchedSchemes, setMatchedSchemes] = useState<Scheme[]>([]);
  const [searchText, setSearchText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPopular, setShowPopular] = useState(true);
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [savedSchemes, setSavedSchemes] = useState<Scheme[]>([]);

  useEffect(() => {
    setMatchedSchemes(getPopularSchemes());
  }, []);

  const handleLogin = (userData: { email?: string; phone?: string; name?: string }) => {
    setUser(userData);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setUser(null);
    setIsLoggedIn(false);
    setShowProfile(false);
  };

  // ✅ Handles voice-to-scheme matching + TTS output
  const handleVoiceResult = (text: string) => {
    setSearchText(text);
    setIsLoading(true);
    setShowPopular(false);

    setTimeout(() => {
      const matched = matchSchemes(text, language);
      setMatchedSchemes(matched);

      if (matched.length > 0) {
  const names = matched.map((s, i) => `${i + 1}. ${s.name}`).join(". ");
  const voiceMessage = language === "hi-IN"
    ? `आप इन योजनाओं के लिए पात्र हैं: ${names}`
    : language === "te-IN"
    ? `మీరు ఈ పథకాలకు అర్హులు: ${names}`
    : `You are eligible for the following schemes: ${names}`;
  speak(voiceMessage, language);
} else {
  const noMatchMsg = language === "hi-IN"
    ? "कोई उपयुक्त योजना नहीं मिली"
    : language === "te-IN"
    ? "ఏదైనా తగిన పథకం కనబడలేదు"
    : "No matching scheme found";
  speak(noMatchMsg, language);
}


      setIsLoading(false);
    }, 1000);
  };

  const handleTextSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchText.trim()) return;

    setIsLoading(true);
    setShowPopular(false);

    setTimeout(() => {
      const matches = matchSchemes(searchText, language);
      setMatchedSchemes(matches);
      setIsLoading(false);
    }, 500);
  };

  const resetToPopular = () => {
    setMatchedSchemes(getPopularSchemes());
    setSearchText('');
    setShowPopular(true);
  };

  const handleViewDetails = (scheme: Scheme) => {
    setSelectedScheme(scheme);
  };

  const handleSaveScheme = (scheme: Scheme) => {
    if (!savedSchemes.find(s => s.id === scheme.id)) {
      setSavedSchemes([...savedSchemes, scheme]);
    }
  };

  if (!isLoggedIn) {
    return <FirebaseOtpLogin onLogin={handleLogin} />;
  }

  const getWelcomeText = () => {
    switch (language) {
      case 'te-IN':
        return {
          title: 'వాయిస్ టు హెల్ప్',
          subtitle: 'ప్రభుత్వ పథకాలను కనుగొనడానికి మీ అవసరాన్ని చెప్పండి',
          description: 'మీరు అర్హులైన ప్రభుత్వ యోజనలను కనుగొనడానికి మీ అవసరాన్ని తెలుగులో చెప్పండి',
        };
      case 'hi-IN':
        return {
          title: 'वॉइस टू हेल्प',
          subtitle: 'सरकारी योजनाओं को खोजने के लिए अपनी आवश्यकता बताएं',
          description: 'अपनी पात्रता वाली सरकारी योजनाओं को खोजने के लिए अपनी आवश्यकता हिंदी में बताएं',
        };
      default:
        return {
          title: 'Voice to Help',
          subtitle: 'Speak your need to discover government schemes',
          description: 'Tell us what you need in your language and discover government schemes you are eligible for',
        };
    }
  };

  const welcomeText = getWelcomeText();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{welcomeText.title}</h1>
                <p className="text-sm text-gray-600">{welcomeText.subtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSelector currentLanguage={language} onLanguageChange={setLanguage} />
              <button
                onClick={() => setShowProfile(!showProfile)}
                className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                <User className="w-5 h-5 text-gray-600" />
                <span className="hidden sm:inline text-sm text-gray-700">{user?.name}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex gap-8">
        <div className="flex-1">
          <div className="text-center mb-12">
            <p className="text-xl text-gray-700 mb-8 max-w-3xl mx-auto leading-relaxed">
              {welcomeText.description}
            </p>

            <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 max-w-2xl mx-auto">
              <VoiceInput onResult={handleVoiceResult} language={language} />
            </div>

            <div className="max-w-2xl mx-auto mb-8">
              <form onSubmit={handleTextSearch} className="flex gap-3">
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder={
                    language === 'te-IN' ? 'లేదా ఇక్కడ టైప్ చేయండి...' :
                    language === 'hi-IN' ? 'या यहाँ टाइप करें...' :
                    'Or type your need here...'
                  }
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  {language === 'te-IN' ? 'వెతకండి' :
                   language === 'hi-IN' ? 'खोजें' :
                   'Search'}
                </button>
              </form>
            </div>

            {!showPopular && (
              <button
                onClick={resetToPopular}
                className="inline-flex items-center px-4 py-2 text-blue-600 hover:text-blue-700 font-medium"
              >
                {language === 'te-IN' ? '← ప్రముఖ పథకాలు చూడండి' :
                 language === 'hi-IN' ? '← लोकप्रिय योजनाएं देखें' :
                 '← View Popular Schemes'}
              </button>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {showPopular
                  ? (language === 'te-IN' ? 'ప్రముఖ ప్రభుత్వ పథకాలు' :
                     language === 'hi-IN' ? 'लोकप्रिय सरकारी योजनाएं' :
                     'Popular Government Schemes')
                  : searchText
                  ? (language === 'te-IN' ? `"${searchText}" కోసం ఫలితాలు` :
                     language === 'hi-IN' ? `"${searchText}" के लिए परिणाम` :
                     `Results for "${searchText}"`)
                  : (language === 'te-IN' ? 'మ్యాచింగ్ పథకాలు' :
                     language === 'hi-IN' ? 'मैचिंग योजनाएं' :
                     'Matching Schemes')}
              </h2>
              {matchedSchemes.length > 0 && (
                <div className="text-sm text-gray-600">
                  {matchedSchemes.length} {language === 'te-IN' ? 'పథకాలు దొరికాయి' :
                                          language === 'hi-IN' ? 'योजनाएं मिलीं' :
                                          'schemes found'}
                </div>
              )}
            </div>

            {isLoading && (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-4 text-gray-600">
                  {language === 'te-IN' ? 'పథకాలను వెతుకుతున్నాము...' :
                   language === 'hi-IN' ? 'योजनाओं की खोज की जा रही है...' :
                   'Finding matching schemes...'}
                </p>
              </div>
            )}

            {!isLoading && matchedSchemes.length > 0 && (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {matchedSchemes.map((scheme) => (
                  <SchemeCard 
                    key={scheme.id} 
                    scheme={scheme} 
                    language={language} 
                    onViewDetails={handleViewDetails}
                    onSaveScheme={handleSaveScheme}
                  />
                ))}
              </div>
            )}

            {!isLoading && !showPopular && matchedSchemes.length === 0 && searchText && (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <Info className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {language === 'te-IN' ? 'పథకాలు దొరకలేదు' :
                   language === 'hi-IN' ? 'कोई योजना नहीं मिली' :
                   'No schemes found'}
                </h3>
                <p className="text-gray-600 mb-4">
                  {language === 'te-IN' ? 'దయచేసి వేరే పదాలతో ప్రయత్నించండి' :
                   language === 'hi-IN' ? 'कृपया अलग शब्दों के साथ प्रयास करें' :
                   'Try using different words or phrases'}
                </p>
                <button
                  onClick={resetToPopular}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {language === 'te-IN' ? 'ప్రముఖ పథకాలు చూడండి' :
                   language === 'hi-IN' ? 'लोकप्रिय योजनाएं देखें' :
                   'View Popular Schemes'}
                </button>
              </div>
            )}
          </div>
        </div>

        {showProfile && (
          <div className="w-80 flex-shrink-0">
            <UserProfile 
              user={user!} 
              onLogout={handleLogout} 
              language={language}
            />
          </div>
        )}
      </main>

      {selectedScheme && (
        <SchemeDetailModal
          scheme={selectedScheme}
          language={language}
          isOpen={!!selectedScheme}
          onClose={() => setSelectedScheme(null)}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="bg-blue-50 rounded-2xl p-8">
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div>
              <Smartphone className="w-8 h-8 text-blue-600 mx-auto mb-3" />
              <h3 className="font-semibold text-gray-900 mb-2">
                {language === 'te-IN' ? 'మాట్లాడండి' :
                 language === 'hi-IN' ? 'बोलें' :
                 'Speak Naturally'}
              </h3>
              <p className="text-sm text-gray-600">
                {language === 'te-IN' ? 'మీ భాషలో మీ అవసరాన్ని చెప్పండి' :
                 language === 'hi-IN' ? 'अपनी भाषा में अपनी आवश्यकता बताएं' :
                 'Tell us what you need in your language'}
              </p>
            </div>
            <div>
              <Users className="w-8 h-8 text-blue-600 mx-auto mb-3" />
              <h3 className="font-semibold text-gray-900 mb-2">
                {language === 'te-IN' ? 'మ్యాచింగ్ పథకాలు పొందండి' :
                 language === 'hi-IN' ? 'मैचिंग योजनाएं प्राप्त करें' :
                 'Get Matching Schemes'}
              </h3>
              <p className="text-sm text-gray-600">
                {language === 'te-IN' ? 'మీకు అనుకూలమైన ప్రభుత్వ పథకాలను కనుగొనండి' :
                 language === 'hi-IN' ? 'अपने लिए उपयुक्त सरकारी योजनाओं को खोजें' :
                 'Discover government schemes suitable for you'}
              </p>
            </div>
            <div>
              <Heart className="w-8 h-8 text-blue-600 mx-auto mb-3" />
              <h3 className="font-semibold text-gray-900 mb-2">
                {language === 'te-IN' ? 'తక్షణ సహాయం పొందండి' :
                 language === 'hi-IN' ? 'तुरंत सहायता प्राप्त करें' :
                 'Get Instant Help'}
              </h3>
              <p className="text-sm text-gray-600">
                {language === 'te-IN' ? 'దరఖాస్తు లింక్‌లు మరియు సంప్రదింపు వివరాలను పొందండి' :
                 language === 'hi-IN' ? 'आवेदन लिंक और संपर्क विवरण प्राप्त करें' :
                 'Get application links and contact details'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <footer className="bg-gray-900 text-white py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400">
            {language === 'te-IN' ? 'ప్రభుత్వ పథకాలను సులభంగా కనుగొనడంలో సహాయపడుతోంది' :
             language === 'hi-IN' ? 'सरकारी योजनाओं को आसानी से खोजने में मदद करना' :
             'Helping you discover government schemes easily'}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Voice to Help • Made with ❤️ for rural communities
          </p>
        </div>
      </footer>
    </div>
  );
}
