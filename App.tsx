
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { NumerologyForm } from './components/NumerologyForm';
import { ReportDisplay } from './components/ReportDisplay';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { BottomNav } from './components/BottomNav';
import { Forecast } from './components/Forecast';
import { VastuDisplay } from './components/VastuDisplay';
import { RemediesDisplay } from './components/RemediesDisplay';
import Chat from './components/Chat';
import UserProfile from './components/UserProfile';
import { Card } from './components/ui/Card';
import { LoadingSpinner } from './components/LoadingSpinner';

import type { NumerologyReport, UserData, View, ChatMessage, UserProfileData, PredictionsReport, VastuReport, DetailedRemediesReport } from './types';
import { 
    generateNumerologyReport, 
    generateProfileTraits, 
    continueChat, 
    generatePredictions, 
    generateVastuReport, 
    generateDetailedRemedies 
} from './services/geminiService';
import { soundService } from './services/soundService';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('report');
  const [viewTransitionKey, setViewTransitionKey] = useState(Date.now());
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Core Data State
  const [report, setReport] = useState<NumerologyReport | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [profileTraits, setProfileTraits] = useState<UserProfileData | null>(null);

  // Loading States
  const [isLoadingReport, setIsLoadingReport] = useState<boolean>(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState<boolean>(false);

  // Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);

  // Predictions State
  const [predictions, setPredictions] = useState<PredictionsReport | null>(null);
  const [isLoadingPredictions, setIsLoadingPredictions] = useState<boolean>(false);
  const [predictionsError, setPredictionsError] = useState<string | null>(null);

  // Vastu & Remedies State
  const [vastuReport, setVastuReport] = useState<VastuReport | null>(null);
  const [remediesReport, setRemediesReport] = useState<DetailedRemediesReport | null>(null);
  const [isLoadingVastu, setIsLoadingVastu] = useState(false);
  const [isLoadingRemedies, setIsLoadingRemedies] = useState(false);

  // Initialization
  useEffect(() => {
    try {
      const savedReportJSON = localStorage.getItem('numerology_report');
      const savedUserDataJSON = localStorage.getItem('numerology_user_data');
      const savedProfileTraitsJSON = localStorage.getItem('numerology_profile_traits');
      const savedPredictionsJSON = localStorage.getItem('predictions_report');
      const savedVastuJSON = localStorage.getItem('vastu_report');
      const savedRemediesJSON = localStorage.getItem('remedies_report');

      if (savedReportJSON && savedUserDataJSON) {
        setReport(JSON.parse(savedReportJSON));
        setUserData(JSON.parse(savedUserDataJSON));

        if (savedProfileTraitsJSON) setProfileTraits(JSON.parse(savedProfileTraitsJSON));
        if (savedPredictionsJSON) setPredictions(JSON.parse(savedPredictionsJSON));
        if (savedVastuJSON) setVastuReport(JSON.parse(savedVastuJSON));
        if (savedRemediesJSON) setRemediesReport(JSON.parse(savedRemediesJSON));
      }
    } catch (error) {
      console.error("Failed to load data from local storage", error);
      localStorage.clear();
    }
  }, []);

  const handleCalculate = useCallback(async (newUserData: UserData) => {
    setIsLoadingReport(true);
    setReportError(null);
    setReport(null);
    setProfileTraits(null);
    setPredictions(null);
    setVastuReport(null);
    setRemediesReport(null);
    setUserData(newUserData);
    setChatMessages([]);

    // Clear Storage
    localStorage.removeItem('numerology_report');
    localStorage.removeItem('numerology_user_data');
    localStorage.removeItem('numerology_profile_traits');
    localStorage.removeItem('predictions_report');
    localStorage.removeItem('vastu_report');
    localStorage.removeItem('remedies_report');

    try {
      const generatedReport = await generateNumerologyReport(newUserData);
      setReport(generatedReport);
      localStorage.setItem('numerology_report', JSON.stringify(generatedReport));
      localStorage.setItem('numerology_user_data', JSON.stringify(newUserData));
      soundService.playSuccess();
      
      // Trigger background generations for other modules
      setIsLoadingProfile(true);
      generateProfileTraits(generatedReport.pythagorean.calculations).then(traits => {
          setProfileTraits(traits);
          localStorage.setItem('numerology_profile_traits', JSON.stringify(traits));
          setIsLoadingProfile(false);
      });

    } catch (err) {
      console.error(err);
      setReportError(err instanceof Error ? err.message : 'An unexpected error occurred.');
      localStorage.clear();
    } finally {
      setIsLoadingReport(false);
    }
  }, []);

  const handleReset = useCallback(() => {
    setReport(null);
    setUserData(null);
    setProfileTraits(null);
    setPredictions(null);
    setVastuReport(null);
    setRemediesReport(null);
    setChatMessages([]);
    localStorage.clear();
    soundService.playClick();
    setShowProfileModal(false);
    setActiveView('report');
  }, []);
  
  const handleGeneratePredictions = useCallback(async (year: number) => {
    if (!userData) return;
    setIsLoadingPredictions(true);
    setPredictionsError(null);
    try {
      const result = await generatePredictions(userData, year);
      setPredictions(result);
      localStorage.setItem('predictions_report', JSON.stringify(result));
      soundService.playSuccess();
    } catch (err) {
      setPredictionsError(err instanceof Error ? err.message : "Failed to generate predictions.");
    } finally {
      setIsLoadingPredictions(false);
    }
  }, [userData]);

  const fetchVastu = useCallback(async () => {
      if (!userData || vastuReport || isLoadingVastu) return;
      setIsLoadingVastu(true);
      try {
          const res = await generateVastuReport(userData);
          setVastuReport(res);
          localStorage.setItem('vastu_report', JSON.stringify(res));
      } catch (e) { console.error(e); }
      finally { setIsLoadingVastu(false); }
  }, [userData, vastuReport, isLoadingVastu]);

  const fetchRemedies = useCallback(async () => {
      if (!userData || remediesReport || isLoadingRemedies) return;
      setIsLoadingRemedies(true);
      try {
          const res = await generateDetailedRemedies(userData);
          setRemediesReport(res);
          localStorage.setItem('remedies_report', JSON.stringify(res));
      } catch (e) { console.error(e); }
      finally { setIsLoadingRemedies(false); }
  }, [userData, remediesReport, isLoadingRemedies]);


  const handleSendMessage = useCallback(async (message: string) => {
    soundService.playSend();
    const newUserMessage: ChatMessage = { role: 'user', text: message };
    setChatMessages(prev => [...prev, newUserMessage]);
    setIsChatLoading(true);

    try {
      const response = await continueChat([...chatMessages, newUserMessage], report);
      soundService.playReceive();
      setChatMessages(prev => [...prev, { 
        role: 'model', 
        text: response.text,
        sources: response.sources
      }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'model', text: "Sorry, I'm having trouble connecting." }]);
    } finally {
      setIsChatLoading(false);
    }
  }, [chatMessages, report]);

  const handleViewChange = (view: View) => {
    setActiveView(view);
    setViewTransitionKey(Date.now());
    setShowProfileModal(false);

    // Lazy load data for specific views
    if (view === 'vastu' && userData && !vastuReport) fetchVastu();
    if (view === 'remedies' && userData && !remediesReport) fetchRemedies();
  };

  // Render Content
  const renderContent = () => {
      if (showProfileModal) {
          return (
              <div className="animate-fade-in-up">
                <UserProfile report={report} userData={userData} profileTraits={profileTraits} isLoading={isLoadingProfile} />
                <div className="mt-8 text-center">
                    <button onClick={handleReset} className="text-red-400 hover:text-red-300 text-sm font-semibold px-4 py-2 border border-red-400/30 rounded-lg hover:bg-red-900/20 transition-colors">
                        Clear All Data & Reset App
                    </button>
                </div>
              </div>
          )
      }

      // Check if report exists for restricted views
      const restrictedViews: View[] = ['vastu', 'remedies', 'chat'];
      if (restrictedViews.includes(activeView) && !userData) {
          return (
              <Card className="text-center animate-fade-in">
                  <h2 className="text-xl font-bold text-cyan-300 mb-2">Unlock Your Journey</h2>
                  <p className="text-gray-400 mb-4">Generate your Numerology Report to access this module.</p>
                  <button onClick={() => setActiveView('report')} className="text-purple-300 underline">Go to Report</button>
              </Card>
          );
      }

      switch (activeView) {
        case 'report':
            return (
            <div className="w-full">
                {report ? (
                <ReportDisplay report={report} userData={userData} onReset={handleReset} />
                ) : (
                <NumerologyForm 
                    onCalculate={handleCalculate} 
                    isLoading={isLoadingReport}
                    error={reportError}
                    onClearError={() => setReportError(null)}
                />
                )}
            </div>
            );
        case 'forecast':
            return (
                <Forecast 
                    userData={userData}
                    predictions={predictions}
                    isLoadingPredictions={isLoadingPredictions}
                    predictionsError={predictionsError}
                    onGeneratePredictions={handleGeneratePredictions}
                />
            );
        case 'vastu':
            return isLoadingVastu ? <LoadingSpinner /> : (vastuReport ? <VastuDisplay report={vastuReport} userData={userData} /> : <LoadingSpinner />);
        case 'remedies':
            return isLoadingRemedies ? <LoadingSpinner /> : (remediesReport ? <RemediesDisplay report={remediesReport} userData={userData} /> : <LoadingSpinner />);
        case 'chat':
            return <Chat messages={chatMessages} onSendMessage={handleSendMessage} isLoading={isChatLoading} />;
        default:
            return null;
    }
  };

  return (
    <div className="min-h-screen text-white flex flex-col items-center">
      <Header onOpenProfile={() => {
          setShowProfileModal(!showProfileModal);
          setViewTransitionKey(Date.now());
      }} />
      <main key={viewTransitionKey} className="w-full max-w-2xl mx-auto px-4 pt-20 pb-28 flex-grow animate-fade-in">
        {renderContent()}
      </main>
      <Footer />
      {!showProfileModal && <BottomNav activeView={activeView} setActiveView={handleViewChange} />}
    </div>
  );
};

export default App;
