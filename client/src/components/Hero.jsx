import { useMemo, useState } from 'react';
import DottedMap from 'dotted-map';
import { Camera, FileText, Search, Sparkles, X, Clock, ArrowUpRight } from 'lucide-react';

const svg = new DottedMap({ height: 60, grid: 'vertical' }).getSVG({
  radius: 0.25,
  color: '#ffd08a',
  shape: 'circle',
  backgroundColor: 'transparent',
});
const mapUrl = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
const tabs = ['Products', 'Manufacturers', 'Worldwide'];

const PLACEHOLDERS = {
  'AI Mode': 'Describe product, material, HS code, or origin (e.g. solar panel Vietnam)...',
  Products: 'Search products, categories, HS codes, or countries...',
  Manufacturers: 'Search suppliers, capabilities (e.g. OEM), or countries...',
  Worldwide: 'Search origin countries, target markets, or trade corridors...',
};

const AI_STARTERS = ['Solar panel', 'Cotton T-shirt', 'CNC lathe', 'Basmati rice'];

export default function Hero({
  activeTab = 'Products',
  onTabChange,
  onSearch,
  onJump,
  suggestions = [],
  recentSearches = [],
  onClearRecent,
}) {
  const [query, setQuery] = useState('');
  const [fileInfo, setFileInfo] = useState(null);
  const [focused, setFocused] = useState(false);

  const isAiMode = activeTab === 'AI Mode';

  const matchedSuggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return suggestions.slice(0, 6);
    return suggestions
      .filter((s) => s.label.toLowerCase().includes(q))
      .slice(0, 6);
  }, [query, suggestions]);

  const handleFile = (kind) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const info = { name: file.name, kind };
    setFileInfo(info);
    onSearch?.({ query: query.trim(), tab: activeTab, file: info });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFocused(false);
    onSearch?.({ query: query.trim(), tab: activeTab, file: fileInfo });
  };

  const runQuickQuery = (text) => {
    setQuery(text);
    setFocused(false);
    onSearch?.({ query: text, tab: activeTab, file: fileInfo });
  };

  const jumpToAssistant = () => {
    if (onJump) {
      onJump('section-47');
    } else {
      document.getElementById('section-47')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="section-02"
      className="bg-cover bg-center bg-no-repeat px-4 pt-12 pb-20 text-[#14143c]"
      style={{ backgroundImage: mapUrl }}
    >
      <div className="flex flex-wrap items-center justify-center gap-6 font-bold md:gap-8">
        <button
          type="button"
          onClick={() => onTabChange?.('AI Mode')}
          className={`flex items-center gap-1.5 border-b-4 pb-1 text-lg transition ${
            isAiMode
              ? 'border-orange-500 text-orange-500'
              : 'border-transparent text-[#14143c] hover:text-orange-500'
          }`}
        >
          AI Mode
          <span className="inline-flex items-center gap-0.5 text-orange-500">
            <Sparkles size={16} />
            <span className="-mt-2 text-[10px] font-extrabold tracking-tight">AI</span>
          </span>
        </button>

        <span className="hidden h-5 w-px bg-gray-300 sm:inline-block" aria-hidden="true" />

        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onTabChange?.(t)}
            className={`border-b-4 pb-1 transition ${
              activeTab === t
                ? 'border-orange-500 text-orange-500'
                : 'border-transparent hover:text-orange-500'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className={`relative mx-auto mt-6 max-w-3xl rounded-3xl border-2 bg-white p-5 shadow-lg transition ${
          isAiMode ? 'border-[#ff6a00] ring-4 ring-orange-100' : 'border-[#ffcc33]'
        }`}
      >
        <div className="flex items-center gap-3">
          <input
            value={query}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 160)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={PLACEHOLDERS[activeTab] || PLACEHOLDERS.Products}
            aria-label="Search products"
            className="w-full font-medium outline-none"
          />
          {(query || fileInfo) && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery('');
                setFileInfo(null);
              }}
            >
              <X size={20} className="text-gray-400 hover:text-gray-600" />
            </button>
          )}
        </div>

        {/* AI Mode helper bar & starter prompts */}
        {isAiMode && (
          <div className="mt-3 rounded-2xl border border-orange-100 bg-orange-50/70 px-3 py-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-semibold text-[#14143c]">
                <Sparkles size={13} className="text-[#ff6a00]" />
                Keyword Discovery Mode — matches catalog specs, HS codes & origins
              </span>
              <button
                type="button"
                onClick={jumpToAssistant}
                className="font-semibold text-[#ff6a00] hover:underline"
              >
                Open Assistant (47) →
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-gray-500">Try:</span>
              {AI_STARTERS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => runQuickQuery(prompt)}
                  className="rounded-full border border-orange-200 bg-white px-2.5 py-1 text-[11px] font-medium text-[#14143c] hover:border-[#ff6a00] hover:text-[#ff6a00]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Search suggestions & recent searches dropdown */}
        {focused && (matchedSuggestions.length > 0 || recentSearches.length > 0) && (
          <div className="mt-3 rounded-2xl border border-gray-100 bg-gray-50/90 p-3 text-xs">
            {matchedSuggestions.length > 0 && (
              <div>
                <p className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                  Suggestions
                </p>
                <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                  {matchedSuggestions.map((item) => (
                    <button
                      key={`${item.kind}-${item.label}`}
                      type="button"
                      onMouseDown={() => runQuickQuery(item.query)}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-left hover:bg-orange-50 hover:text-[#ff6a00]"
                    >
                      <span className="truncate font-medium">{item.label}</span>
                      <span className="flex shrink-0 items-center gap-1 text-[10px] text-gray-400">
                        {item.kind} <ArrowUpRight size={11} />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {recentSearches.length > 0 && (
              <div className="mt-2.5 border-t border-gray-200/80 pt-2">
                <div className="mb-1.5 flex items-center justify-between px-1">
                  <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                    <Clock size={11} /> Recent Searches
                  </span>
                  <button
                    type="button"
                    onMouseDown={onClearRecent}
                    className="text-[10px] font-semibold text-gray-400 hover:text-[#ff6a00]"
                  >
                    Clear
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {recentSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onMouseDown={() => runQuickQuery(term)}
                      className="rounded-full border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-medium text-gray-700 hover:border-orange-300 hover:text-[#ff6a00]"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
            <label className="flex cursor-pointer items-center gap-2 hover:text-[#ff6a00]">
              <Camera size={18} /> Image Search
              <input type="file" accept="image/*" hidden onChange={handleFile('image')} />
            </label>
            <label className="flex cursor-pointer items-center gap-2 border-l border-gray-300 pl-4 hover:text-[#ff6a00]">
              <FileText size={18} /> Search with File
              <input
                type="file"
                accept=".pdf,.doc,.docx,.txt,.csv"
                hidden
                onChange={handleFile('document')}
              />
            </label>
            {fileInfo && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-1 text-xs text-[#ff6a00]">
                {fileInfo.kind === 'image' ? 'Image' : 'File'}: {fileInfo.name}
                <button type="button" onClick={() => setFileInfo(null)} aria-label="Remove file">
                  <X size={12} />
                </button>
              </span>
            )}
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#ff7a00] to-[#ff5200] px-7 py-3 font-semibold text-white transition hover:brightness-105"
          >
            {isAiMode ? <Sparkles size={18} /> : <Search size={18} />}
            {isAiMode ? 'Find Matches' : 'Search'}
          </button>
        </div>
      </form>

      {recentSearches.length > 0 && !focused && (
        <div className="mx-auto mt-3 flex max-w-3xl flex-wrap items-center justify-center gap-2 text-xs">
          <span className="text-gray-500">Recent:</span>
          {recentSearches.slice(0, 5).map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => runQuickQuery(term)}
              className="rounded-full bg-white/90 px-3 py-1 font-medium text-[#14143c] shadow-sm ring-1 ring-gray-200 hover:ring-orange-300"
            >
              {term}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}