
import React, { useState, useEffect } from 'react';
import type { NumerologyReport, SystemReport, Interpretation, CalculationDetail, Remedy, UserData } from '../types';
import { useCountUp } from '../hooks/useCountUp';
import { useOnScreen } from '../hooks/useOnScreen';
import { Card } from './ui/Card';
import { GemstoneIcon } from './icons/GemstoneIcon';
import { MantraIcon } from './icons/MantraIcon';
import { ActivityIcon } from './icons/ActivityIcon';
import { ReflectionIcon } from './icons/ReflectionIcon';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';
import { soundService } from '../services/soundService';
import { ReportActions } from './ReportActions';
import { translateContent } from '../services/geminiService';

interface ReportDisplayProps {
  report: NumerologyReport;
  userData: UserData | null;
  onReset: () => void;
}

type System = 'pythagorean' | 'chaldean';

const NumberCard: React.FC<{ title: string; detail: CalculationDetail; keywords: string }> = ({ title, detail, keywords }) => {
    const [ref, isVisible] = useOnScreen(0.2);
    const animatedNumber = useCountUp(isVisible ? detail.number : 0);
    const [isExpanded, setIsExpanded] = useState(false);
    const cardId = `calculation-${title.replace(/\s+/g, '-')}`;

    return (
        <Card 
            ref={ref} 
            className={`flex flex-col p-0 overflow-hidden transition-all duration-700 transform ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
        >
            <button
                onClick={() => {
                    setIsExpanded(!isExpanded);
                    soundService.playExpand();
                }}
                className="w-full flex flex-col items-center text-center p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-400 rounded-xl"
                aria-expanded={isExpanded}
                aria-controls={cardId}
            >
                <div className="w-full">
                    <h3 className="text-lg font-semibold text-purple-300">{title}</h3>
                    <p className="text-7xl font-bold my-4 text-transparent bg-clip-text bg-gradient-to-br from-cyan-300 to-purple-300">{animatedNumber}</p>
                    <p className="text-sm text-gray-400 capitalize min-h-[40px]">{keywords.toLowerCase()}</p>
                </div>
                <div className="mt-2 text-gray-500">
                    <ChevronDownIcon className={`w-5 h-5 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                </div>
            </button>
            <div
                id={cardId}
                className={`w-full overflow-hidden transition-all duration-500 ease-in-out px-4 ${isExpanded ? 'max-h-96 pb-4' : 'max-h-0'}`}
            >
                <div className="text-left text-xs text-gray-400 w-full border-t border-white/20 pt-3 mt-2">
                    <h4 className="font-semibold text-gray-300 mb-2">Calculation Steps:</h4>
                    {detail.steps.split('\n').filter(s => s.trim() !== '').map((step, index) => (
                        <p key={index} className="whitespace-pre-wrap leading-relaxed">{step}</p>
                    ))}
                </div>
            </div>
        </Card>
    );
};


const InterpretationCard: React.FC<{ title: string; interpretation: Interpretation }> = ({ title, interpretation }) => {
    const [ref, isVisible] = useOnScreen(0.15);
    
    return (
        <Card 
            ref={ref} 
            className={`bg-gradient-to-br from-purple-950/20 via-transparent to-transparent transition-all duration-1000 transform ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}
        >
            <h3 className="text-xl font-bold mb-2 text-cyan-300">{title}: {interpretation.title}</h3>
            <p className="text-sm italic text-purple-300 mb-4">{interpretation.keywords}</p>
            <p className="text-gray-300 text-base leading-relaxed">{interpretation.interpretation}</p>
        </Card>
    );
};

const RemedyCard: React.FC<{ remedy: Remedy; isApplied: boolean; onClick: () => void }> = ({ remedy, isApplied, onClick }) => {
    const remedyIcons: Record<Remedy['type'], React.ReactNode> = {
        Gemstone: <GemstoneIcon className="w-6 h-6 mr-3 text-pink-400 flex-shrink-0" />,
        Mantra: <MantraIcon className="w-6 h-6 mr-3 text-yellow-400 flex-shrink-0" />,
        Activity: <ActivityIcon className="w-6 h-6 mr-3 text-green-400 flex-shrink-0" />,
        Reflection: <ReflectionIcon className="w-6 h-6 mr-3 text-blue-400 flex-shrink-0" />,
    };

    return (
      <button 
        onClick={() => {
            onClick();
            soundService.playSelect();
        }}
        className={`w-full flex items-start p-4 rounded-lg bg-black/20 text-left transition-all duration-300 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 relative overflow-hidden ${isApplied ? 'ring-2 ring-cyan-400/50' : 'hover:bg-black/40'}`}
        aria-pressed={isApplied}
      >
        <div className={`absolute inset-0 bg-gradient-to-r from-cyan-400/20 to-transparent transition-transform duration-500 ease-out ${isApplied ? 'translate-x-0' : '-translate-x-full'}`}></div>
        <div className="relative z-10 flex items-start w-full">
            {remedyIcons[remedy.type]}
            <div className="flex-grow">
                <h4 className="font-semibold">{remedy.title}</h4>
                <p className="text-sm text-gray-400 mt-1">{remedy.description}</p>
            </div>
            <div className="w-6 h-6 ml-2 flex-shrink-0">
                <div className={`transition-all duration-300 ${isApplied ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
                    <CheckCircleIcon className="w-6 h-6 text-cyan-400" />
                </div>
            </div>
        </div>
      </button>
    )
};

const SystemToggle: React.FC<{ activeSystem: System; onSystemChange: (system: System) => void }> = ({ activeSystem, onSystemChange }) => (
    <div className="flex justify-center p-1 bg-black/20 rounded-full border border-white/20 mb-4">
        <button
            onClick={() => {
                onSystemChange('pythagorean');
                soundService.playSelect();
            }}
            className={`w-1/2 py-2 text-sm font-semibold rounded-full transition-colors duration-300 ${activeSystem === 'pythagorean' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`}
        >
            Pythagorean
        </button>
        <button
            onClick={() => {
                onSystemChange('chaldean');
                soundService.playSelect();
            }}
            className={`w-1/2 py-2 text-sm font-semibold rounded-full transition-colors duration-300 ${activeSystem === 'chaldean' ? 'bg-cyan-600 text-white' : 'text-gray-400 hover:text-white'}`}
        >
            Chaldean
        </button>
    </div>
);


export const ReportDisplay: React.FC<ReportDisplayProps> = ({ report, userData, onReset }) => {
  const [activeSystem, setActiveSystem] = useState<System>('pythagorean');
  const [appliedRemedies, setAppliedRemedies] = useState<boolean[]>(() => report.quickRemedies.map(() => false));
  
  // Translation state
  const [displayedReport, setDisplayedReport] = useState<NumerologyReport>(report);
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [isTranslating, setIsTranslating] = useState(false);

  // Sync displayed report if the base report prop changes (new calculation)
  useEffect(() => {
    setDisplayedReport(report);
    setCurrentLanguage('en');
    setAppliedRemedies(report.quickRemedies.map(() => false));
  }, [report]);

  const handleRemedyClick = (index: number) => {
    setAppliedRemedies(prev => {
        const newApplied = [...prev];
        newApplied[index] = !newApplied[index];
        return newApplied;
    });
  };

  const handleTranslate = async (lang: string) => {
    if (lang === 'en') {
        setDisplayedReport(report);
        setCurrentLanguage('en');
        return;
    }
    
    setIsTranslating(true);
    try {
        const translated = await translateContent(report, lang === 'hi' ? 'Hindi' : 'Bengali', 'Numerology Report');
        setDisplayedReport(translated);
        setCurrentLanguage(lang);
        soundService.playSuccess();
    } catch (error) {
        console.error("Translation failed", error);
    } finally {
        setIsTranslating(false);
    }
  };

  const formatReportText = (r: NumerologyReport, user: UserData | null) => {
    const date = new Date().toLocaleDateString();
    const userName = user ? user.fullName : 'Valued User';
    
    return `
NUMEROLOGY REPORT for ${userName}
Generated on: ${date}
----------------------------------------

SUMMARY:
${r.summary}

----------------------------------------
PYTHAGOREAN SYSTEM
----------------------------------------
Life Path: ${r.pythagorean.calculations.lifePath.number}
${r.pythagorean.interpretations.lifePath.interpretation}

Destiny: ${r.pythagorean.calculations.destiny.number}
${r.pythagorean.interpretations.destiny.interpretation}

Soul Urge: ${r.pythagorean.calculations.soulUrge.number}
${r.pythagorean.interpretations.soulUrge.interpretation}

Personality: ${r.pythagorean.calculations.personality.number}
${r.pythagorean.interpretations.personality.interpretation}

----------------------------------------
CHALDEAN SYSTEM
----------------------------------------
Life Path: ${r.chaldean.calculations.lifePath.number}
${r.chaldean.interpretations.lifePath.interpretation}

Destiny: ${r.chaldean.calculations.destiny.number}
${r.chaldean.interpretations.destiny.interpretation}

Soul Urge: ${r.chaldean.calculations.soulUrge.number}
${r.chaldean.interpretations.soulUrge.interpretation}

Personality: ${r.chaldean.calculations.personality.number}
${r.chaldean.interpretations.personality.interpretation}

----------------------------------------
QUICK REMEDIES
----------------------------------------
${r.quickRemedies.map(rem => `- ${rem.title} (${rem.type}): ${rem.description}`).join('\n')}

----------------------------------------
Powered by NumerologyX
`;
  };

  const textContent = formatReportText(displayedReport, userData);
  const speechContent = `Here is your summary. ${displayedReport.summary}. Your Life Path number is ${displayedReport.pythagorean.calculations.lifePath.number}. The interpretation is: ${displayedReport.pythagorean.interpretations.lifePath.interpretation}`;
  const filename = `${userData?.fullName.replace(/\s+/g, '_')}_NumerologyReport.txt`;

  const activeReport: SystemReport = displayedReport[activeSystem];

  return (
    <div className="space-y-6">
        
        {/* Actions Toolbar */}
        <ReportActions 
            onTranslate={handleTranslate}
            currentLanguage={currentLanguage}
            isTranslating={isTranslating}
            textToCopy={textContent}
            textToDownload={textContent}
            textToSpeak={speechContent}
            filename={filename}
        />

        {/* System Toggle and Numbers Grid */}
        <Card className="opacity-0 animate-fade-in-up" style={{animationDelay: '150ms', animationFillMode: 'forwards'}}>
             <SystemToggle activeSystem={activeSystem} onSystemChange={setActiveSystem} />
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <NumberCard key={`lp-${activeSystem}`} title="Life Path" detail={activeReport.calculations.lifePath} keywords={activeReport.interpretations.lifePath.keywords} />
                <NumberCard key={`dest-${activeSystem}`} title="Destiny" detail={activeReport.calculations.destiny} keywords={activeReport.interpretations.destiny.keywords} />
                <NumberCard key={`soul-${activeSystem}`} title="Soul Urge" detail={activeReport.calculations.soulUrge} keywords={activeReport.interpretations.soulUrge.keywords} />
                <NumberCard key={`pers-${activeSystem}`} title="Personality" detail={activeReport.calculations.personality} keywords={activeReport.interpretations.personality.keywords} />
            </div>
        </Card>
       
        {/* Summary */}
        <Card className="opacity-0 animate-fade-in-up bg-gradient-to-br from-purple-950/20 via-transparent to-transparent" style={{animationDelay: '300ms', animationFillMode: 'forwards'}}>
            <h2 className="text-2xl font-bold text-center mb-4 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">Cosmic Summary</h2>
            <p className="text-gray-300 leading-relaxed text-center">{displayedReport.summary}</p>
        </Card>

        {/* Interpretations */}
        <div className="space-y-6">
            <InterpretationCard key={`interp-lp-${activeSystem}`} title={`Life Path (${activeSystem})`} interpretation={activeReport.interpretations.lifePath} />
            <InterpretationCard key={`interp-dest-${activeSystem}`} title={`Destiny (${activeSystem})`} interpretation={activeReport.interpretations.destiny} />
            <InterpretationCard key={`interp-soul-${activeSystem}`} title={`Soul Urge (${activeSystem})`} interpretation={activeReport.interpretations.soulUrge} />
            <InterpretationCard key={`interp-pers-${activeSystem}`} title={`Personality (${activeSystem})`} interpretation={activeReport.interpretations.personality} />
        </div>

        {/* Remedies */}
        <Card className="opacity-0 animate-fade-in-up bg-gradient-to-br from-purple-950/20 via-transparent to-transparent" style={{animationDelay: '900ms', animationFillMode: 'forwards'}}>
            <h2 className="text-2xl font-bold text-center mb-4 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">Personalized Remedies</h2>
            <div className="space-y-4">
                {displayedReport.quickRemedies.map((remedy, index) => (
                    <RemedyCard 
                        key={index} 
                        remedy={remedy} 
                        isApplied={appliedRemedies[index]}
                        onClick={() => handleRemedyClick(index)} 
                    />
                ))}
            </div>
        </Card>

        <div className="text-center pt-4 opacity-0 animate-fade-in-up" style={{animationDelay: '1050ms', animationFillMode: 'forwards'}}>
            <button
                onClick={onReset}
                className="font-semibold py-2 px-6 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 rounded-lg shadow-lg transform hover:scale-105 transition-all duration-300 ease-in-out"
            >
                Calculate New Report
            </button>
        </div>
    </div>
  );
};
