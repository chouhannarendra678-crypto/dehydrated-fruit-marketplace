import { useState } from 'react';
import { Sparkles, HeartPulse, Flame, Leaf, Archive, Loader2 } from 'lucide-react';
import { useGetFruitAiInfoMutation } from '../../services/aiApi';

const LANGUAGES = ['English', 'Hindi', 'Hinglish'];

const AiFruitInsights = ({ fruitName }) => {
  const [language, setLanguage] = useState('English');
  const [getFruitAiInfo, { data, isLoading, isError, error }] = useGetFruitAiInfoMutation();

  const insights = data?.data;

  const handleFetch = (selectedLang = language) => {
    if (!fruitName) return;
    getFruitAiInfo({ fruitName, language: selectedLang });
  };

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    if (insights) {
      handleFetch(lang);
    }
  };

  return (
    <div className="mt-6 rounded-xl border border-forest/15 bg-oat-card p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-forest" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-forest">
            AI Fruit Guide
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          {LANGUAGES.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => handleLanguageChange(lang)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                language === lang
                  ? 'bg-forest text-oat'
                  : 'bg-oat text-forest hover:bg-oat-dark/40'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {!insights && !isLoading && (
        <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-ink-muted">
            Know the health benefits, dehydration process, nutrition, and storage tips for{' '}
            <span className="font-semibold text-forest">{fruitName}</span>.
          </p>
          <button
            type="button"
            onClick={() => handleFetch(language)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-forest text-oat text-xs font-semibold hover:bg-forest/90 transition-colors cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Ask AI
          </button>
        </div>
      )}

      {isLoading && (
        <div className="mt-4 flex items-center gap-2 text-xs text-forest">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Generating insights for {fruitName}...</span>
        </div>
      )}

      {isError && (
        <p className="mt-3 text-xs text-red-600">
          {error?.data?.message || 'Could not load AI insights. Please try again.'}
        </p>
      )}

      {insights && !isLoading && (
        <div className="mt-4 space-y-4 text-xs text-ink-muted">
          {insights.summary && (
            <p className="text-sm text-forest/90 leading-relaxed">{insights.summary}</p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insights.benefits?.length > 0 && (
              <div className="space-y-1.5">
                <h4 className="flex items-center gap-1.5 font-bold text-forest uppercase tracking-wide">
                  <HeartPulse className="w-3.5 h-3.5" />
                  Health Benefits
                </h4>
                <ul className="list-disc list-inside space-y-1">
                  {insights.benefits.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {insights.makingProcess?.length > 0 && (
              <div className="space-y-1.5">
                <h4 className="flex items-center gap-1.5 font-bold text-forest uppercase tracking-wide">
                  <Flame className="w-3.5 h-3.5" />
                  How It&apos;s Made
                </h4>
                <ol className="list-decimal list-inside space-y-1">
                  {insights.makingProcess.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-forest/10">
            {insights.nutritionHighlights?.length > 0 && (
              <div className="space-y-1.5">
                <h4 className="flex items-center gap-1.5 font-bold text-forest uppercase tracking-wide">
                  <Leaf className="w-3.5 h-3.5" />
                  Nutrition Highlights
                </h4>
                <ul className="list-disc list-inside space-y-1">
                  {insights.nutritionHighlights.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {insights.storageTips && (
              <div className="space-y-1.5">
                <h4 className="flex items-center gap-1.5 font-bold text-forest uppercase tracking-wide">
                  <Archive className="w-3.5 h-3.5" />
                  Storage Tips
                </h4>
                <p>{insights.storageTips}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AiFruitInsights;
