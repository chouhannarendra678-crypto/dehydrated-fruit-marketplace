import { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  HeartPulse,
  Flame,
  Leaf,
  Archive,
  Loader2,
  X,
  Send,
  MessageSquare,
} from 'lucide-react';
import {
  useGetFruitAiInfoMutation,
  useSendAiChatMessageMutation,
} from '../../services/aiApi';

const LANGUAGES = ['English', 'Hindi', 'Hinglish'];

const AiFruitInsights = ({ fruitName }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState('English');

  const [getFruitAiInfo, { data, isLoading, isError, error }] =
    useGetFruitAiInfoMutation();
  const [sendAiChatMessage, { isLoading: isChatLoading }] =
    useSendAiChatMessageMutation();

  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const chatEndRef = useRef(null);

  const insights = data?.data;

  useEffect(() => {
    if (isOpen && chatMessages.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isOpen]);

  const handleOpenModal = () => {
    setIsOpen(true);
    if (!insights && !isLoading && fruitName) {
      getFruitAiInfo({ fruitName, language });
    }
  };

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    if (fruitName) {
      getFruitAiInfo({ fruitName, language: lang });
    }
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || isChatLoading) return;

    const userMsg = { role: 'user', text: trimmed };
    const updated = [...chatMessages, userMsg];
    setChatMessages(updated);
    setChatInput('');

    try {
      const contextPrefix =
        updated.length === 1
          ? `[Context: User is viewing "${fruitName}" and prefers ${language}] `
          : '';
      const res = await sendAiChatMessage({
        message: `${contextPrefix}${trimmed}`,
        history: updated,
      }).unwrap();

      setChatMessages((prev) => [
        ...prev,
        { role: 'assistant', text: res?.data?.reply || 'Sorry, no response.' },
      ]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: err?.data?.message || 'AI is busy right now. Please try again.',
        },
      ]);
    }
  };

  return (
    <>
      {/* Compact Trigger Card on Product Page */}
      <div className="mt-5 rounded-xl border border-forest/15 bg-oat-card/80 px-4 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-forest/10 text-forest flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-bold uppercase tracking-wider text-forest">
              AI Fruit Guide
            </h3>
            <p className="text-xs text-ink-muted truncate">
              Benefits, making process &amp; Q&amp;A for {fruitName}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-forest text-oat text-xs font-semibold hover:bg-forest/90 transition-colors cursor-pointer shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Ask AI
        </button>
      </div>

      {/* Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 !m-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="w-full max-w-3xl max-h-[94vh] rounded-2xl border border-forest/20 bg-oat-card shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-forest text-oat">
              <div className="flex items-center gap-2.5 min-w-0">
                <Sparkles className="w-4 h-4 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold truncate">{fruitName}</h3>
                  <p className="text-[11px] text-oat/80">AI Fruit Guide &amp; Chat</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-oat/10 p-0.5 rounded-lg">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => handleLanguageChange(lang)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                        language === lang
                          ? 'bg-oat text-forest font-bold'
                          : 'text-oat/90 hover:bg-oat/15'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-oat/15 transition-colors cursor-pointer"
                  aria-label="Close AI modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body: Scrollable Insights + Chat */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-oat/40">
              {isLoading && (
                <div className="py-8 flex flex-col items-center justify-center gap-2 text-xs text-forest">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Generating insights for {fruitName}...</span>
                </div>
              )}

              {isError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {error?.data?.message || 'Could not load AI insights. Please try again.'}
                </div>
              )}

              {insights && !isLoading && (
                <div className="space-y-4 text-xs text-ink-muted">
                  {insights.summary && (
                    <p className="text-sm text-forest leading-relaxed bg-oat-card p-3.5 rounded-xl border border-forest/10">
                      {insights.summary}
                    </p>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {insights.benefits?.length > 0 && (
                      <div className="bg-oat-card p-3.5 rounded-xl border border-forest/10 space-y-1.5">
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
                      <div className="bg-oat-card p-3.5 rounded-xl border border-forest/10 space-y-1.5">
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

                    {insights.nutritionHighlights?.length > 0 && (
                      <div className="bg-oat-card p-3.5 rounded-xl border border-forest/10 space-y-1.5">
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
                      <div className="bg-oat-card p-3.5 rounded-xl border border-forest/10 space-y-1.5">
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

              {/* Follow-up Chat Section inside Modal */}
              <div className="pt-3 border-t border-forest/15 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-forest">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Ask Follow-up Questions</span>
                </div>

                {chatMessages.length > 0 && (
                  <div className="space-y-2.5">
                    {chatMessages.map((msg, idx) => (
                      <div
                        key={idx}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                            msg.role === 'user'
                              ? 'bg-forest text-oat rounded-br-none'
                              : 'bg-oat-card border border-forest/15 text-forest rounded-bl-none'
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    ))}
                    {isChatLoading && (
                      <div className="flex justify-start">
                        <div className="bg-oat-card border border-forest/15 text-forest rounded-xl rounded-bl-none px-3 py-2 text-xs flex items-center gap-1.5">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Thinking...</span>
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer: Chat Input */}
            <form
              onSubmit={handleSendChat}
              className="p-3 border-t border-forest/15 bg-oat-card flex items-center gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={`Ask anything about ${fruitName}...`}
                className="flex-1 px-3.5 py-2 text-xs rounded-lg border border-forest/20 bg-oat text-forest placeholder:text-ink-muted focus:outline-none focus:border-forest"
              />
              <button
                type="submit"
                disabled={!chatInput.trim() || isChatLoading}
                className="p-2 rounded-lg bg-forest text-oat hover:bg-forest/90 disabled:opacity-50 transition-colors cursor-pointer"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AiFruitInsights;
