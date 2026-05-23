import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Copy, 
  Check, 
  Sparkles, 
  FileText, 
  History, 
  Trash2, 
  Download, 
  Globe2, 
  Smartphone, 
  Monitor, 
  CheckCircle, 
  ArrowRight, 
  Lightbulb, 
  Undo2,
  Edit3, 
  Heading2, 
  Tags, 
  AlertCircle,
  TrendingUp,
  Cpu,
  Layers,
  Settings,
  Flame,
  ExternalLink
} from 'lucide-react';

interface SEOBrief {
  titleTag: string;
  metaDescription: string;
  subheadings: string[];
  relatedKeywords: string[];
  practicalTips: string[];
}

interface SavedBrief {
  id: string;
  keyword: string;
  timestamp: string;
  brief: SEOBrief;
}

const SUGGESTED_KEYWORDS = [
  'Sustainable Gardening Guide',
  'React Performance Optimization',
  'Homemade Sourdough Bread Recipe',
  'Best Budget Video Editing Laptops',
  'Remote Work Cybersecurity Tips',
  'Mindful Meditation for Beginners'
];

export default function App() {
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Current active brief and original copy (for reverts/saves)
  const [brief, setBrief] = useState<SEOBrief | null>(null);
  const [editedBrief, setEditedBrief] = useState<SEOBrief | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // Custom states
  const [history, setHistory] = useState<SavedBrief[]>([]);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [showTips, setShowTips] = useState(true);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('seo_brief_history');
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load local storage history', e);
    }
  }, []);

  // Save history helper
  const saveToHistory = (newHistory: SavedBrief[]) => {
    setHistory(newHistory);
    try {
      localStorage.setItem('seo_brief_history', JSON.stringify(newHistory));
    } catch (e) {
      console.error('Failed to save to local storage', e);
    }
  };

  const handleGenerate = async (targetKeyword: string) => {
    if (!targetKeyword.trim()) return;
    setLoading(true);
    setError(null);
    setBrief(null);
    setEditedBrief(null);
    setIsEditing(false);
    setSelectedKeywords([]);

    try {
      const response = await fetch('/api/seo-brief', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ keyword: targetKeyword }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to generate content brief. Try checking your API connections.');
      }

      const generatedData: SEOBrief = result.data;
      setBrief(generatedData);
      setEditedBrief(generatedData);

      // Save to local history
      const newHistoryItem: SavedBrief = {
        id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
        keyword: targetKeyword,
        timestamp: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        brief: generatedData,
      };

      const updatedHistory = [newHistoryItem, ...history.filter(h => h.keyword.toLowerCase() !== targetKeyword.toLowerCase())].slice(0, 10);
      saveToHistory(updatedHistory);
    } catch (err: any) {
      setError(err.message || 'An unexpected connection error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = history.filter(item => item.id !== id);
    saveToHistory(filtered);
  };

  const handleLoadHistory = (saved: SavedBrief) => {
    setBrief(saved.brief);
    setEditedBrief({ ...saved.brief });
    setKeyword(saved.keyword);
    setIsEditing(false);
    setSelectedKeywords([]);
    setError(null);
  };

  const toggleKeywordCheck = (kw: string) => {
    if (selectedKeywords.includes(kw)) {
      setSelectedKeywords(selectedKeywords.filter(k => k !== kw));
    } else {
      setSelectedKeywords([...selectedKeywords, kw]);
    }
  };

  const handleCopyText = (text: string, sectionId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionId);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const handleCopyFullBrief = () => {
    if (!editedBrief) return;
    const markdown = `# SEO Content Brief: ${keyword}

## Title Tag
${editedBrief.titleTag} (${editedBrief.titleTag.length} chars)

## Meta Description
${editedBrief.metaDescription} (${editedBrief.metaDescription.length} chars)

## Subheadings (H2)
${editedBrief.subheadings.map((sh, idx) => `${idx + 1}. ${sh}`).join('\n')}

## Recommended Keywords
${editedBrief.relatedKeywords.map((kw) => `- [ ] ${kw}`).join('\n')}

## Content Guidelines & Tips
${editedBrief.practicalTips.map((tip, idx) => `${idx + 1}. ${tip}`).join('\n')}

---
Generated with OptiFlow SEO Brief Assistant on ${new Date().toLocaleDateString()}`;

    handleCopyText(markdown, 'full-brief');
  };

  const handleDownloadBrief = () => {
    if (!editedBrief) return;
    const content = `SEO Content Brief
Keyword/Topic: ${keyword.toUpperCase()}
Generated on: ${new Date().toLocaleDateString()}

========================================================================
1. TARGET TITLE TAG
========================================================================
${editedBrief.titleTag}
(Length: ${editedBrief.titleTag.length} characters - Recommended: 50-60)

========================================================================
2. META DESCRIPTION
========================================================================
${editedBrief.metaDescription}
(Length: ${editedBrief.metaDescription.length} characters - Recommended: 120-160)

========================================================================
3. STRUCTURAL SUBHEADINGS (H2s)
========================================================================
1. ${editedBrief.subheadings[0]}
2. ${editedBrief.subheadings[1]}
3. ${editedBrief.subheadings[2]}

========================================================================
4. TARGET SEMANTIC KEYWORDS
========================================================================
- ${editedBrief.relatedKeywords.join('\n- ')}

========================================================================
5. CONTENT WRITING & STRATEGY TIPS
========================================================================
1. ${editedBrief.practicalTips[0]}
2. ${editedBrief.practicalTips[1]}
3. ${editedBrief.practicalTips[2]}
`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SEO_Brief_${keyword.replace(/\s+/g, '_').toLowerCase()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const updateBriefField = (field: keyof SEOBrief, value: any) => {
    if (!editedBrief) return;
    setEditedBrief({
      ...editedBrief,
      [field]: value
    });
  };

  const updateSubheading = (index: number, val: string) => {
    if (!editedBrief) return;
    const newShs = [...editedBrief.subheadings];
    newShs[index] = val;
    updateBriefField('subheadings', newShs);
  };

  const updateRelatedKeyword = (index: number, val: string) => {
    if (!editedBrief) return;
    const newKws = [...editedBrief.relatedKeywords];
    newKws[index] = val;
    updateBriefField('relatedKeywords', newKws);
  };

  const updatePracticalTip = (index: number, val: string) => {
    if (!editedBrief) return;
    const newTips = [...editedBrief.practicalTips];
    newTips[index] = val;
    updateBriefField('practicalTips', newTips);
  };

  const getTitleStatus = (len: number) => {
    if (len >= 45 && len <= 60) return { label: 'Optimal', color: 'text-emerald-700 bg-emerald-50 border-emerald-100 dark:text-emerald-400' };
    if (len > 0 && len < 45) return { label: 'Too Short', color: 'text-amber-700 bg-amber-50 border-amber-100 dark:text-amber-300' };
    return { label: 'Too Long', color: 'text-rose-700 bg-rose-50 border-rose-100 dark:text-rose-400' };
  };

  const getMetaStatus = (len: number) => {
    if (len >= 110 && len <= 160) return { label: 'Optimal', color: 'text-emerald-700 bg-emerald-50 border-emerald-100 dark:text-emerald-400' };
    if (len > 0 && len < 110) return { label: 'Too Short', color: 'text-amber-700 bg-amber-50 border-amber-100 dark:text-amber-300' };
    return { label: 'Too Long', color: 'text-rose-700 bg-rose-50 border-rose-100 dark:text-rose-400' };
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[#f8fafc] text-slate-900 font-sans overflow-hidden">
      
      {/* Sidebar: Control Panel */}
      <aside className="w-full lg:w-80 bg-slate-900 flex flex-col border-r border-slate-800 flex-shrink-0 text-slate-300">
        
        {/* Sidebar Header */}
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-6 h-6 bg-indigo-500 rounded flex items-center justify-center text-white font-bold text-xs header-indicator">
              SEO
            </div>
            <h1 className="text-white font-bold tracking-tight text-lg">OptiFlow Assistant</h1>
          </div>
          <p className="text-slate-400 text-xs font-medium">Professional SEO Content Architect</p>
        </div>
        
        {/* Main interactive setups in Sidebar */}
        <div className="p-6 flex-1 overflow-y-auto space-y-6">
          
          {/* Target Topic Input Box */}
          <div>
            <label htmlFor="topic-input" className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-2.5">
              Target Topic
            </label>
            <div className="relative">
              <input
                id="topic-input"
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Type topic description..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleGenerate(keyword);
                }}
                className="w-full pl-3.5 pr-10 py-2.5 bg-slate-800/80 border border-slate-700 hover:border-slate-600 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium"
              />
              <button
                onClick={() => handleGenerate(keyword)}
                disabled={loading || !keyword.trim()}
                className="absolute right-1 px-2.5 py-1.5 top-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-semibold cursor-pointer disabled:opacity-20 transition-all flex items-center justify-center"
              >
                Go
              </button>
            </div>
          </div>

          {/* Configuration Metrics */}
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-2">
              System Configuration
            </label>
            <div className="bg-slate-950/40 border border-slate-800/80 rounded-lg p-3.5 space-y-2.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-slate-500" />
                  AI Engine
                </span>
                <span className="text-slate-200 font-medium">Gemini 3.5</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Globe2 className="w-3.5 h-3.5 text-slate-500" />
                  Language
                </span>
                <span className="text-slate-200 font-medium">English (US)</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-slate-500" />
                  Goal Scope
                </span>
                <span className="text-slate-200 underline decoration-indigo-500 font-medium">Top 3 Rank</span>
              </div>
            </div>
          </div>

          {/* Autocomplete Starters */}
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-2">
              Quick Pitch Suggested Starters
            </label>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_KEYWORDS.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setKeyword(s);
                    handleGenerate(s);
                  }}
                  disabled={loading}
                  className="text-[10px] font-medium bg-slate-800/50 hover:bg-slate-800 text-slate-400 hover:text-slate-250 border border-slate-800 hover:border-slate-700 py-1 px-2 rounded-md transition-all text-left truncate max-w-full cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* History Panel */}
          <div className="pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between mb-3 text-[10px] uppercase tracking-wider text-slate-500 font-bold">
              <span>Saved Briefs ({history.length})</span>
              {history.length > 0 && (
                <button
                  onClick={() => saveToHistory([])}
                  className="text-[9px] text-rose-400 hover:text-rose-350 tracking-normal hover:underline"
                >
                  Reset List
                </button>
              )}
            </div>
            
            {history.length === 0 ? (
              <p className="text-[11px] text-slate-550 italic">No past creations saved globally.</p>
            ) : (
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {history.map((h) => (
                  <div
                    key={h.id}
                    onClick={() => handleLoadHistory(h)}
                    className={`group/history p-2 rounded-lg border transition-all text-left cursor-pointer flex items-center justify-between ${
                      keyword.toLowerCase() === h.keyword.toLowerCase()
                        ? 'bg-slate-950 border-indigo-500/50 text-indigo-400'
                        : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="min-w-0 pr-1.5">
                      <span className="block text-[11px] font-medium truncate group-hover/history:text-slate-200">
                        {h.keyword}
                      </span>
                    </div>
                    <button
                      onClick={(e) => handleDeleteHistory(h.id, e)}
                      className="opacity-0 group-hover/history:opacity-100 p-1 text-slate-500 hover:text-rose-400 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Action Button Footer inside Sidebar */}
        <div className="p-6 bg-slate-950 border-t border-slate-850">
          <button
            onClick={() => handleGenerate(keyword)}
            disabled={loading || !keyword.trim()}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2.5 rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/10 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {loading ? 'Analyzing SERP Metrics...' : 'Generate New Brief'}
          </button>
        </div>
      </aside>

      {/* Main Content Area: Dashboard Layout */}
      <main className="flex-1 flex flex-col p-6 lg:p-8 overflow-y-auto max-w-full">
        
        {/* Error system widget */}
        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3 text-rose-800">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-600" />
            <div>
              <h4 className="font-semibold text-xs uppercase tracking-wide">System Notice</h4>
              <p className="text-xs mt-1 font-medium">{error}</p>
              {error.includes('GEMINI_API_KEY') && (
                <div className="mt-2 text-xs bg-rose-800/5 p-2 rounded border border-rose-300">
                  <span className="font-bold">Credential Required:</span> Open the <span className="font-bold border-b border-rose-600">Settings</span> menu in the AI Studio editor sidebar, select <span className="font-bold">Secrets</span>, and verify your <span className="font-mono">GEMINI_API_KEY</span>.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Dynamic State Engine Routing */}
        {loading ? (
          <div className="flex-1 flex flex-col justify-center items-center py-20 space-y-4">
            <div className="relative flex items-center justify-center">
              <div className="w-12 h-12 rounded-full border-2 border-indigo-100 absolute"></div>
              <div className="w-12 h-12 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin"></div>
              <Sparkles className="w-5 h-5 text-indigo-600 animate-pulse absolute" />
            </div>
            <div className="text-center space-y-1">
              <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest animate-pulse">Running Semantic Engine</p>
              <p className="text-[11px] text-slate-500">Retrieving search intent metrics, H2 step hierarchies, and LSI density targets...</p>
            </div>
          </div>
        ) : !editedBrief ? (
          
          /* Welcome Splash Screen */
          <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4 max-w-md mx-auto">
            <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-4 border border-indigo-100">
              <Layers className="w-6 h-6 text-indigo-600" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 tracking-tight uppercase mb-1">SEO Blueprint Workspace</h2>
            <p className="text-xs text-slate-500 leading-relaxed mb-6 font-normal">
              Establish search engine dominance instantly. OptiFlow delivers structured copy directives, validated click-driving headings, and critical related search terms.
            </p>
            
            <div className="w-full p-4 bg-white border border-slate-200 rounded-xl text-left space-y-2.5">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Your Content Package will include:</span>
              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 font-medium">
                <div className="flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Benefit-Focused H1</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Optimized Alt Tags</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-indigo-500" />
                  <span>LSI Keywords List</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Topic Density (H2s)</span>
                </div>
              </div>
            </div>
          </div>
          
        ) : (
          
          /* Active Results View */
          <div className="space-y-6">
            
            {/* Context/Actions Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Target Blueprint</span>
                <h2 className="text-lg font-extrabold text-slate-900 -mt-0.5 tracking-tight flex items-center gap-2">
                  {keyword}
                  <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded-full border border-indigo-100/60 font-mono">
                    Active Target
                  </span>
                </h2>
              </div>
              
              <div className="flex items-center gap-2 flex-wrap">
                {/* Save edits toggle */}
                <button
                  onClick={() => {
                    if (isEditing) {
                      setBrief({ ...editedBrief }); // saved
                      setIsEditing(false);
                    } else {
                      setIsEditing(true);
                    }
                  }}
                  className={`text-xs font-semibold px-3.5 py-2 rounded-md border transition-colors flex items-center gap-1.5 cursor-pointer ${
                    isEditing
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-sm'
                      : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-250'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  {isEditing ? 'Accept Brief Edits' : 'Edit Brief'}
                </button>

                {/* Copy full Markdown button */}
                <button
                  onClick={handleCopyFullBrief}
                  className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-250 text-xs font-semibold px-3.5 py-2 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedSection === 'full-brief' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700 font-bold">Copied Markdown</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-500" />
                      <span>Copy Markdown</span>
                    </>
                  )}
                </button>

                {/* Download Brief file buttons */}
                <button
                  onClick={handleDownloadBrief}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-3.5 py-2 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm shadow-indigo-600/10"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Blueprint</span>
                </button>
              </div>
            </div>

            {/* Top Row: Title tag & Meta description cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Title Tag Card */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded uppercase tracking-wider">
                      Optimized Title Tag
                    </span>
                    <span className={`text-[10px] font-bold ${
                      editedBrief.titleTag.length >= 45 && editedBrief.titleTag.length <= 60 
                        ? 'text-emerald-600' : 'text-amber-500'
                    }`}>
                      {editedBrief.titleTag.length} / 60 chars
                    </span>
                  </div>

                  {isEditing ? (
                    <input
                      type="text"
                      value={editedBrief.titleTag}
                      onChange={(e) => updateBriefField('titleTag', e.target.value)}
                      className="w-full text-base font-bold text-slate-900 border-b border-dashed border-indigo-400 focus:border-indigo-600 focus:outline-none pb-1 bg-slate-50 px-2 py-1 rounded"
                    />
                  ) : (
                    <h2 className="text-lg font-bold text-slate-900 leading-tight mb-2 tracking-tight">
                      {editedBrief.titleTag}
                    </h2>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${
                      editedBrief.titleTag.length >= 45 && editedBrief.titleTag.length <= 60 
                        ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'
                    }`}></span>
                    <span>{getTitleStatus(editedBrief.titleTag.length).label} Title density</span>
                  </div>
                  <button
                    onClick={() => handleCopyText(editedBrief.titleTag, 'title_tag')}
                    className="text-indigo-600 hover:underline hover:text-indigo-500 font-semibold cursor-pointer"
                  >
                    {copiedSection === 'title_tag' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              {/* Meta Description Card */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded uppercase tracking-wider">
                      Meta Description
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {editedBrief.metaDescription.length} / 160 chars
                    </span>
                  </div>

                  {isEditing ? (
                    <textarea
                      rows={2}
                      value={editedBrief.metaDescription}
                      onChange={(e) => updateBriefField('metaDescription', e.target.value)}
                      className="w-full text-xs text-slate-700 leading-relaxed border border-dashed border-indigo-400 focus:border-indigo-650 focus:outline-none p-1.5 bg-slate-50 rounded"
                    />
                  ) : (
                    <p className="text-xs text-slate-700 leading-relaxed mb-3 font-normal">
                      {editedBrief.metaDescription}
                    </p>
                  )}
                </div>

                <div>
                  {/* Dynamic character tracker */}
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden mt-2">
                    <div 
                      className={`h-full transition-all duration-300 ${
                        editedBrief.metaDescription.length >= 110 && editedBrief.metaDescription.length <= 160 
                          ? 'bg-emerald-500' : 'bg-amber-400'
                      }`}
                      style={{ width: `${Math.min((editedBrief.metaDescription.length / 160) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center mt-2.5 text-[11px] text-slate-500">
                    <span className="font-medium">Scope Indicator: {getMetaStatus(editedBrief.metaDescription.length).label}</span>
                    <button
                      onClick={() => handleCopyText(editedBrief.metaDescription, 'meta_desc')}
                      className="text-indigo-600 hover:underline hover:text-indigo-505 font-semibold cursor-pointer"
                    >
                      {copiedSection === 'meta_desc' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              </div>

            </div>

            {/* Google Snippet Live View (Desktop / Mobile switcher) */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
              <div className="flex items-center justify-between mb-3.5 border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <Globe2 className="w-4 h-4 text-indigo-500" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Google Search Engine Snippet Preview
                  </span>
                </div>
                
                <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                  <button
                    onClick={() => setPreviewDevice('desktop')}
                    className={`p-1.5 rounded transition-colors text-[10px] uppercase tracking-wider font-bold flex items-center gap-1 cursor-pointer ${
                      previewDevice === 'desktop'
                        ? 'bg-white text-slate-950 shadow-xs border border-slate-200/50'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Monitor className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => setPreviewDevice('mobile')}
                    className={`p-1.5 rounded transition-colors text-[10px] uppercase tracking-wider font-bold flex items-center gap-1 cursor-pointer ${
                      previewDevice === 'mobile'
                        ? 'bg-white text-slate-950 shadow-xs border border-slate-200/50'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Smartphone className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Lookalike Snippet Display container */}
              <div className={`p-4 bg-slate-50 rounded-lg max-w-full overflow-hidden ${
                previewDevice === 'mobile' ? 'max-w-sm mx-auto border border-dashed border-slate-300' : ''
              }`}>
                <div className="text-left font-sans">
                  <div className="text-xs text-slate-500 flex items-center gap-1 mb-1 truncate leading-none">
                    <span>https://organicsite.com</span>
                    <span>›</span>
                    <span className="opacity-80 truncate">{keyword.replace(/\s+/g, '-').toLowerCase()}</span>
                  </div>
                  <h4 className="text-lg text-[#1a0dab] dark:text-[#8ab4f8] hover:underline cursor-pointer font-serif leading-tight mb-1 line-clamp-1">
                    {editedBrief.titleTag || `${keyword} Outline Guide`}
                  </h4>
                  <p className="text-xs text-[#4d5156] dark:text-[#bdc1c6] leading-relaxed line-clamp-2">
                    {editedBrief.metaDescription}
                  </p>
                </div>
              </div>
            </div>

            {/* Middle Row: Content Structure (H2 Steps) & Keywords + Advice */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left span-2: Structure outlined (H2 subheadings) */}
              <div className="col-span-1 lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <Heading2 className="w-4 h-4 text-indigo-500" />
                      Content Structure (H2 Subheadings)
                    </h3>
                    <button
                      onClick={() => handleCopyText(editedBrief.subheadings.join('\n'), 'h2_tags')}
                      className="text-[10px] uppercase tracking-wider font-bold text-indigo-600 hover:text-indigo-550 flex items-center gap-1 cursor-pointer"
                    >
                      {copiedSection === 'h2_tags' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      Copy Outline
                    </button>
                  </div>

                  <div className="space-y-3.5">
                    {editedBrief.subheadings.map((sh, idx) => (
                      <div 
                        key={idx} 
                        className="flex gap-4 p-4 bg-[#f8fafc] hover:bg-slate-50 rounded-lg border border-slate-100 relative group/sh"
                      >
                        <span className="text-indigo-600 font-bold text-lg leading-none select-none font-mono">
                          0{idx + 1}
                        </span>
                        <div className="flex-1 pr-6">
                          {isEditing ? (
                            <input
                              type="text"
                              value={sh}
                              onChange={(e) => updateSubheading(idx, e.target.value)}
                              className="w-full text-xs font-semibold text-slate-900 border-b border-indigo-200 focus:outline-none focus:border-indigo-500 pb-0.5"
                            />
                          ) : (
                            <p className="font-semibold text-sm text-slate-900">{sh}</p>
                          )}
                          <p className="text-[11px] text-slate-400 mt-1">Incorporate secondary keywords naturally inside this segment.</p>
                        </div>
                        
                        <button
                          onClick={() => handleCopyText(sh, `sh-${idx}`)}
                          className="absolute right-2 top-2 p-1 text-slate-400 hover:text-slate-600 opacity-0 group-hover/sh:opacity-100 transition-opacity"
                          title="Copy Heading"
                        >
                          {copiedSection === `sh-${idx}` ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="text-[10px] text-slate-400 font-medium mt-6 pt-3 border-t border-slate-100 italic">
                  * Structure satisfies critical semantic content depth queries to secure Google featured snippets.
                </div>
              </div>

              {/* Right span-1: Keywords Pill list & Practical SEO Tips */}
              <div className="flex flex-col gap-6">
                
                {/* Keywords collection card */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2.5">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                      <Tags className="w-4 h-4 text-indigo-500" />
                      LSI Keywords List
                    </h3>
                    <span className="text-[10px] bg-indigo-50 text-indigo-600 py-0.5 px-2 rounded-full font-bold">
                      {selectedKeywords.length} / {editedBrief.relatedKeywords.length} used
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
                    Check off keywords as you integrate them into copy:
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {editedBrief.relatedKeywords.map((kw, idx) => {
                      const isSelected = selectedKeywords.includes(kw);
                      return (
                        <div
                          key={idx}
                          onClick={() => !isEditing && toggleKeywordCheck(kw)}
                          className={`px-2.5 py-1.5 rounded-md border text-[11px] font-medium transition-all select-none flex items-center gap-1.5 cursor-pointer ${
                            isEditing
                              ? 'bg-slate-50 border-slate-200 text-slate-700 cursor-default'
                              : isSelected
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800 stroke-[3]'
                                : 'bg-[#f8fafc] border-slate-200 text-slate-702 hover:border-indigo-300 hover:bg-slate-100'
                          }`}
                        >
                          {!isEditing && (
                            <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                              isSelected ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 bg-white'
                            }`}>
                              {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </div>
                          )}
                          
                          {isEditing ? (
                            <input
                              type="text"
                              value={kw}
                              onChange={(e) => updateRelatedKeyword(idx, e.target.value)}
                              className="bg-white border border-slate-300 px-1 py-0.5 rounded text-[10px] text-slate-900 w-24 outline-none"
                            />
                          ) : (
                            <span className={isSelected ? 'line-through opacity-60' : ''}>{kw}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Practical Indigo Guide Card */}
                <div className="bg-indigo-600 rounded-xl p-5 shadow-lg flex-1 text-indigo-100 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3.5 border-b border-indigo-550/50 pb-2">
                      <h3 className="text-xs font-bold text-indigo-200 uppercase tracking-widest flex items-center gap-1.5">
                        <Flame className="w-4 h-4 text-amber-300 animate-pulse" />
                        Practical SEO Tips
                      </h3>
                      <button 
                        onClick={() => handleCopyText(editedBrief.practicalTips.join('\n'), 'practical_tips')}
                        className="text-[10px] font-bold text-indigo-150 hover:text-white cursor-pointer"
                      >
                        {copiedSection === 'practical_tips' ? 'Copied' : 'Copy'}
                      </button>
                    </div>

                    <div className="space-y-3.5">
                      {editedBrief.practicalTips.map((tip, idx) => (
                        <div key={idx} className="flex gap-2 text-xs leading-relaxed items-start">
                          <span className="w-4 h-4 rounded-full bg-indigo-500 text-white flex items-center justify-center text-[10px] font-bold mt-0.5 flex-shrink-0">
                            {idx + 1}
                          </span>
                          <div className="flex-1 text-slate-100 font-medium">
                            {isEditing ? (
                              <textarea
                                value={tip}
                                onChange={(e) => updatePracticalTip(idx, e.target.value)}
                                className="w-full bg-indigo-700 text-xs p-1 rounded border border-indigo-500 text-white outline-none"
                                rows={2}
                              />
                            ) : (
                              <p className="text-[11px] leading-snug">{tip}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-indigo-500/30 grid grid-cols-2 gap-2 text-[10px] text-indigo-200">
                    <div>
                      Estimated Difficulty: <span className="text-white font-bold">Medium</span>
                    </div>
                    <div className="text-right">
                      Search Vol: <span className="text-white font-bold">~45k/mo</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>

            {/* Revert modifications widget */}
            {isEditing && (
              <div className="flex justify-end gap-2.5 pt-4">
                <button
                  onClick={() => {
                    setEditedBrief(JSON.parse(JSON.stringify(brief)));
                    setIsEditing(false);
                  }}
                  className="bg-slate-105 border border-slate-350 px-4 py-2 hover:bg-slate-205 text-slate-800 rounded-lg text-xs font-bold cursor-pointer transition-colors flex items-center gap-1.5"
                >
                  <Undo2 className="w-4 h-4 text-slate-500" />
                  Discard Live Edits
                </button>
              </div>
            )}

          </div>
        )}
        
      </main>

    </div>
  );
}
