import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ChevronLeft,
  Globe,
  Loader2,
  Plus,
  X,
  History,
  Lock,
  ArrowUpRight,
  Compass,
  BookOpen,
  CloudRain,
  Code2,
  Sparkles,
  Utensils,
  Bookmark,
  BookmarkCheck,
  Dices,
  Timer,
  CalendarHeart,
  RotateCcw,
  Play,
  Pause,
  Home,
  Flame,
  MessageCircle,
  Heart,
  Film,
  Music2,
  Camera,
  Gamepad2,
  Calculator,
  Send,
  Palette,
} from 'lucide-react';
import { BrowserHistoryItem, EngineConfig } from '../../types';
import { toCustomApiPayload } from '../../utils/apiClient';
import { PhoneStatusBar } from '../PhoneStatusBar';
import {
  BUILTIN_FORUM_POSTS,
  BrowserForumComment,
  BrowserForumPost,
  EXPLORE_ARTICLES,
  INSPIRATION_CAPSULES,
  QUICK_PORTAL_ARTICLES,
  RichBrowserArticle,
} from '../../data/browserSites';

interface BrowserAppProps {
  timeText: string;
  history: BrowserHistoryItem[];
  engine: EngineConfig;
  onBack: () => void;
  onAddHistoryItem: (item: BrowserHistoryItem) => void;
}

const BOOKMARKS_STORAGE_KEY = 'load_browser_bookmarks_v1';
const FORUM_COMMENTS_STORAGE_KEY = 'load_browser_forum_comments_v1';

function getBucketLabel(ts: number): string {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const dayMs = 24 * 60 * 60 * 1000;
  if (ts >= todayStart) return '今天';
  if (ts >= todayStart - dayMs) return '昨天';
  if (ts >= todayStart - dayMs * 2) return '前天';
  const d = new Date(ts);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

function formatClockOnly(ts: number): string {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

const QUICK_SITES = [
  {
    key: 'wiki',
    label: '空盒子Wiki',
    icon: Gamepad2,
    color: 'bg-rose-50 text-rose-600 border-rose-100',
  },
  {
    key: 'recipe',
    label: '深夜食谱',
    icon: Utensils,
    color: 'bg-amber-50 text-amber-600 border-amber-100',
  },
  {
    key: 'cinema',
    label: '胶片影评',
    icon: Film,
    color: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  },
  {
    key: 'photo',
    label: '摄影暗房',
    icon: Camera,
    color: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  },
  {
    key: 'music',
    label: '听歌歌单',
    icon: Music2,
    color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  },
  {
    key: 'weather',
    label: '气象天文',
    icon: CloudRain,
    color: 'bg-sky-50 text-sky-600 border-sky-100',
  },
  {
    key: 'campus',
    label: '校园怪谈',
    icon: BookOpen,
    color: 'bg-violet-50 text-violet-600 border-violet-100',
  },
  {
    key: 'psychology',
    label: '恋爱心理',
    icon: Heart,
    color: 'bg-pink-50 text-pink-600 border-pink-100',
  },
];

const EXPLORE_CATS = ['全部', '空盒子', '美食', '影视文学', '生活美学', '科普奇闻', '情感心理'] as const;

const FORUM_BOARDS = [
  '全部',
  '空盒子讨论区',
  '恋爱吐槽树洞',
  '深夜便利店',
  '校园怪谈录',
  '影迷胶片角',
  '手作与日常',
];

const DAILY_FORTUNES = [
  { level: '大吉', text: '今天适合把藏在心里的话说出口，对方比你想象的更期待。', lucky: '热拿铁 · 浅米白' },
  { level: '中吉', text: '小小的撒娇会带来意想不到的偏爱，别总是自己憋着。', lucky: '雨声歌单 · 淡金色' },
  { level: '小吉', text: '慢一点也没关系，傍晚时分会有让你嘴角上扬的小消息。', lucky: '草莓蛋糕 · 雾蓝色' },
  { level: '上上签', text: '心有灵犀的一天，你刚想发消息，TA 可能正点开你的聊天框。', lucky: '晚风散步 · 樱花粉' },
];

const DECISION_PRESETS = [
  '草莓奶油小蛋糕',
  '冰镇海盐荔枝汽水',
  '热焦糖布丁',
  '抹茶红豆千层',
  '现烤可颂配热拿铁',
  '深夜关东煮萝卜',
];

export const BrowserApp: React.FC<BrowserAppProps> = ({
  timeText,
  history,
  engine,
  onBack,
  onAddHistoryItem,
}) => {
  const [openTabIds, setOpenTabIds] = useState<string[]>(() =>
    history.slice(0, 4).map((item) => item.id)
  );
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'reader' | 'tabs' | 'history'>('reader');
  const [homeTab, setHomeTab] = useState<'explore' | 'forum' | 'bookmarks' | 'tools'>('explore');
  const [exploreCat, setExploreCat] = useState<string>('全部');
  const [forumBoard, setForumBoard] = useState<string>('全部');
  const [activeForumPost, setActiveForumPost] = useState<BrowserForumPost | null>(null);
  const [likedPostIds, setLikedPostIds] = useState<Record<string, boolean>>({});
  const [forumReplyInput, setForumReplyInput] = useState('');
  const [userForumComments, setUserForumComments] = useState<Record<string, BrowserForumComment[]>>(
    () => {
      try {
        const raw = localStorage.getItem(FORUM_COMMENTS_STORAGE_KEY);
        if (raw) return JSON.parse(raw);
      } catch {
        // ignore
      }
      return {};
    }
  );
  const [fortuneIdx, setFortuneIdx] = useState(() => new Date().getDate() % DAILY_FORTUNES.length);
  const [capsuleIdx, setCapsuleIdx] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [bookmarkIds, setBookmarkIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(bookmarkIds));
    } catch {
      // ignore
    }
  }, [bookmarkIds]);

  useEffect(() => {
    try {
      localStorage.setItem(FORUM_COMMENTS_STORAGE_KEY, JSON.stringify(userForumComments));
    } catch {
      // ignore
    }
  }, [userForumComments]);

  // Mini Tool 1: Decision Spinner
  const [customOptionsInput, setCustomOptionsInput] = useState(DECISION_PRESETS.join('、'));
  const [spinningChoice, setSpinningChoice] = useState(false);
  const [chosenResult, setChosenResult] = useState<string | null>(null);

  // Mini Tool 2: Countdown Day Calculator
  const [targetDateStr, setTargetDateStr] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  });
  const [countdownLabel, setCountdownLabel] = useState('下次见面的日子');

  // Mini Tool 3: Focus Pomodoro Timer
  const [focusSecLeft, setFocusSecLeft] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);

  // Mini Tool 4: Quick AA Bill Split
  const [splitTotal, setSplitTotal] = useState('168');
  const [splitPeople, setSplitPeople] = useState('2');

  useEffect(() => {
    if (!focusRunning) return;
    const tid = window.setInterval(() => {
      setFocusSecLeft((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(tid);
  }, [focusRunning]);

  const openTabs = useMemo(
    () =>
      openTabIds
        .map((id) => history.find((item) => item.id === id))
        .filter((item): item is BrowserHistoryItem => Boolean(item)),
    [openTabIds, history]
  );

  const activeTab = useMemo(
    () => (activeTabId ? history.find((item) => item.id === activeTabId) || null : null),
    [activeTabId, history]
  );

  const bookmarkedItems = useMemo(
    () => history.filter((item) => bookmarkIds.includes(item.id)),
    [history, bookmarkIds]
  );

  const filteredChannels = useMemo(
    () =>
      exploreCat === '全部'
        ? EXPLORE_ARTICLES
        : EXPLORE_ARTICLES.filter((c) => c.catGroup === exploreCat),
    [exploreCat]
  );

  const filteredForumPosts = useMemo(
    () =>
      forumBoard === '全部'
        ? BUILTIN_FORUM_POSTS
        : BUILTIN_FORUM_POSTS.filter((p) => p.board === forumBoard),
    [forumBoard]
  );

  const groupedHistory = useMemo(() => {
    const sorted = [...history].sort((a, b) => b.visitedAt - a.visitedAt);
    const map = new Map<string, BrowserHistoryItem[]>();
    for (const item of sorted) {
      const label = getBucketLabel(item.visitedAt);
      const bucket = map.get(label) || [];
      bucket.push(item);
      map.set(label, bucket);
    }
    return Array.from(map.entries());
  }, [history]);

  const toggleBookmark = (itemId: string) => {
    setBookmarkIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [itemId, ...prev]
    );
  };

  const openItemAsTab = (itemId: string) => {
    setOpenTabIds((prev) => (prev.includes(itemId) ? prev : [itemId, ...prev]));
    setActiveTabId(itemId);
    setActiveForumPost(null);
    setViewMode('reader');
    setErrorMsg('');
  };

  const openBuiltinArticle = (article: RichBrowserArticle) => {
    setErrorMsg('');
    setActiveForumPost(null);
    const existing = history.find((h) => h.title === article.title && h.domain === article.domain);
    if (existing) {
      openItemAsTab(existing.id);
      return;
    }
    const newItem: BrowserHistoryItem = {
      id: `bh_${article.id}_${Date.now()}`,
      title: article.title,
      domain: article.domain,
      category: article.category,
      visitedAt: Date.now(),
      durationLabel: article.readTime,
      summary: article.summary,
      content: article.content,
    };
    onAddHistoryItem(newItem);
    setOpenTabIds((prev) => [newItem.id, ...prev]);
    setActiveTabId(newItem.id);
    setViewMode('reader');
  };

  const closeTab = (itemId: string) => {
    const remaining = openTabIds.filter((id) => id !== itemId);
    setOpenTabIds(remaining);
    if (activeTabId === itemId) {
      setActiveTabId(remaining[0] || null);
    }
  };

  const visitQuery = async (rawQuery: string) => {
    const q = rawQuery.trim();
    if (!q || loadingSearch) return;
    setLoadingSearch(true);
    setErrorMsg('');
    setActiveForumPost(null);

    try {
      const res = await fetch('/api/browser-visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          customConfig: toCustomApiPayload(engine),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '访问页面失败');
      const newItem: BrowserHistoryItem = {
        id: `bh_${Date.now()}`,
        title: data.title || `${q} - 搜索结果`,
        domain: data.domain || 'search.local',
        category: data.category || '百科',
        visitedAt: Date.now(),
        durationLabel: '2 分钟阅读',
        summary: data.summary || '',
        content: data.content || '',
      };
      onAddHistoryItem(newItem);
      setOpenTabIds((prev) => [newItem.id, ...prev]);
      setActiveTabId(newItem.id);
      setViewMode('reader');
      setSearchInput('');
    } catch {
      // Graceful local fallback search page so searching always opens a readable page
      const lower = q.toLowerCase();
      const allBuiltin = [
        ...Object.values(QUICK_PORTAL_ARTICLES),
        ...EXPLORE_ARTICLES,
      ];
      const matched = allBuiltin.filter((a) =>
        `${a.title} ${a.tag} ${a.summary} ${a.content} ${a.query}`.toLowerCase().includes(lower)
      );

      const fallbackContent =
        matched.length > 0
          ? matched
              .slice(0, 3)
              .map((m) => `【站内关联 · ${m.title}】\n${m.summary}\n\n${m.content.slice(0, 260)}…`)
              .join('\n\n')
          : `【关于「${q}」的本地检索摘要】\n当前处于离线或未连接远程生成接口状态，暂未拉取外部网页正文。\n\n你可以：\n1. 返回浏览器首页逛逛「空盒子Wiki」「深夜食谱」「胶片影评」「校园怪谈」等完整专题页面；\n2. 在「热搜帖」里查看或参与大家正在讨论的话题；\n3. 在桌面「设定 → 接口设置」连通 API 后，再次点击搜索获取实时生成的长篇网页内容。`;

      const fallbackItem: BrowserHistoryItem = {
        id: `bh_local_${Date.now()}`,
        title: `${q} - 站内检索结果`,
        domain: 'search.local',
        category: matched[0]?.category || '百科',
        visitedAt: Date.now(),
        durationLabel: '1 分钟阅读',
        summary:
          matched.length > 0
            ? `为你找到 ${matched.length} 条站内关联内容，已整理重点摘要如下。`
            : `已为你整理关于「${q}」的站内浏览指引。`,
        content: fallbackContent,
      };
      onAddHistoryItem(fallbackItem);
      setOpenTabIds((prev) => [fallbackItem.id, ...prev]);
      setActiveTabId(fallbackItem.id);
      setViewMode('reader');
      setSearchInput('');
    } finally {
      setLoadingSearch(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    visitQuery(searchInput);
  };

  const handleAddForumReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeForumPost) return;
    const text = forumReplyInput.trim();
    if (!text) return;
    const nextComment: BrowserForumComment = {
      user: '我（匿名路过）',
      text,
      time: '刚刚',
    };
    setUserForumComments((prev) => ({
      ...prev,
      [activeForumPost.id]: [...(prev[activeForumPost.id] || []), nextComment],
    }));
    setForumReplyInput('');
  };

  const renderCategoryIcon = (category: string) => {
    if (category.includes('气象')) return <CloudRain className="w-4 h-4 text-sky-500" />;
    if (category.includes('料理')) return <Utensils className="w-4 h-4 text-amber-500" />;
    if (category.includes('技术')) return <Code2 className="w-4 h-4 text-indigo-500" />;
    if (category.includes('手工')) return <Sparkles className="w-4 h-4 text-violet-500" />;
    if (category.includes('校园')) return <Compass className="w-4 h-4 text-emerald-500" />;
    if (category.includes('空盒子') || category.includes('攻略') || category.includes('乙游'))
      return <Gamepad2 className="w-4 h-4 text-rose-500" />;
    if (category.includes('影评')) return <Film className="w-4 h-4 text-indigo-500" />;
    if (category.includes('情感')) return <Heart className="w-4 h-4 text-pink-500" />;
    return <BookOpen className="w-4 h-4 text-zinc-500" />;
  };

  const handleSpinDecision = () => {
    if (spinningChoice) return;
    const pool = customOptionsInput
      .split(/[、,，\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (pool.length === 0) return;
    setSpinningChoice(true);
    let ticks = 0;
    const iv = window.setInterval(() => {
      setChosenResult(pool[Math.floor(Math.random() * pool.length)]);
      ticks++;
      if (ticks >= 12) {
        window.clearInterval(iv);
        setSpinningChoice(false);
      }
    }, 85);
  };

  const countdownDays = useMemo(() => {
    const today = new Date();
    const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    const [y, m, d] = targetDateStr.split('-').map(Number);
    const t1 = new Date(y || today.getFullYear(), (m || 1) - 1, d || 1).getTime();
    return Math.round((t1 - t0) / 86400000);
  }, [targetDateStr]);

  const perPersonAmount = useMemo(() => {
    const t = Math.max(0, parseFloat(splitTotal) || 0);
    const p = Math.max(1, parseInt(splitPeople, 10) || 1);
    return (t / p).toFixed(2);
  }, [splitTotal, splitPeople]);

  /* -------------------- 2-Column Mobile Tab Switcher View -------------------- */
  if (viewMode === 'tabs') {
    return (
      <div className="flex-1 flex flex-col bg-[#F7F8FA] text-zinc-900 overflow-hidden">
        <div className="bg-white border-b border-zinc-200 shrink-0">
          <PhoneStatusBar timeText={timeText} tone="dark" />
          <div className="h-[50px] px-2 flex items-center justify-between">
            <button
              type="button"
              onClick={onBack}
              className="min-w-[44px] min-h-[44px] px-2 flex items-center gap-0.5 text-sm font-bold text-zinc-700 hover:bg-zinc-100 rounded-xl whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="w-5 h-5" />
              <span>桌面</span>
            </button>
            <h1 className="text-[15px] font-extrabold text-zinc-900 whitespace-nowrap">
              标签页 ({openTabs.length})
            </h1>
            <button
              type="button"
              onClick={() => setViewMode('history')}
              className="min-w-[44px] min-h-[44px] px-2.5 flex items-center gap-1 text-xs font-bold text-zinc-700 hover:bg-zinc-100 rounded-xl whitespace-nowrap shrink-0"
            >
              <History className="w-4 h-4" />
              <span>足迹</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3.5 phone-scroll">
          {openTabs.length === 0 ? (
            <div className="bg-white rounded-3xl border border-zinc-200 p-8 text-center space-y-3 mt-4 shadow-xs">
              <Globe className="w-8 h-8 text-zinc-300 mx-auto" />
              <div className="text-sm font-bold text-zinc-900">暂无打开的标签页</div>
              <p className="text-xs text-zinc-400">
                点击下方新建标签页搜索或阅读精选专题，也可以从历史足迹重新打开
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTabId(null);
                  setViewMode('reader');
                }}
                className="px-4 py-2 rounded-full bg-zinc-900 text-white text-xs font-extrabold whitespace-nowrap"
              >
                新建标签页
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {openTabs.map((tab) => {
                const isActive = tab.id === activeTabId;
                return (
                  <div
                    key={tab.id}
                    onClick={() => {
                      setActiveTabId(tab.id);
                      setActiveForumPost(null);
                      setViewMode('reader');
                    }}
                    className={`group rounded-2xl bg-white overflow-hidden cursor-pointer flex flex-col justify-between shadow-xs transition-all active:scale-[0.98] ${
                      isActive
                        ? 'ring-2 ring-zinc-900 border border-zinc-900'
                        : 'border border-zinc-200 hover:border-zinc-400'
                    }`}
                  >
                    <div className="px-2.5 py-2 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {renderCategoryIcon(tab.category)}
                        <span className="text-[11px] font-semibold text-zinc-500 truncate font-mono">
                          {tab.domain}
                        </span>
                      </div>
                      <button
                        type="button"
                        aria-label={`关闭标签 ${tab.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          closeTab(tab.id);
                        }}
                        className="w-6 h-6 rounded-full hover:bg-zinc-200 text-zinc-400 flex items-center justify-center shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <h3 className="text-xs font-bold text-zinc-900 leading-snug line-clamp-2">
                          {tab.title}
                        </h3>
                        <p className="text-[11px] text-zinc-500 leading-relaxed line-clamp-3">
                          {tab.summary}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-zinc-100 text-[10px] text-zinc-400 tabular-nums truncate">
                        {formatClockOnly(tab.visitedAt)} · {tab.category}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="h-[56px] px-3 bg-white border-t border-zinc-200 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTabId(null);
              setActiveForumPost(null);
              setViewMode('reader');
            }}
            className="min-h-[44px] px-3 rounded-xl hover:bg-zinc-100 text-xs font-bold text-zinc-700 flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>新建标签</span>
          </button>

          {openTabs.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setOpenTabIds([]);
                setActiveTabId(null);
              }}
              className="min-h-[44px] px-3 rounded-xl hover:bg-rose-50 text-xs font-bold text-rose-500 whitespace-nowrap shrink-0"
            >
              全部关闭
            </button>
          )}

          <button
            type="button"
            onClick={() => setViewMode('reader')}
            className="min-h-[40px] px-4 rounded-full bg-zinc-900 text-white text-xs font-extrabold whitespace-nowrap shrink-0"
          >
            完成
          </button>
        </div>
      </div>
    );
  }

  /* -------------------- Timestamped History Drawer View -------------------- */
  if (viewMode === 'history') {
    return (
      <div className="flex-1 flex flex-col bg-[#F7F8FA] text-zinc-900 overflow-hidden">
        <div className="bg-white border-b border-zinc-200 shrink-0">
          <PhoneStatusBar timeText={timeText} tone="dark" />
          <div className="h-[50px] px-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setViewMode('tabs')}
              className="min-w-[44px] min-h-[44px] px-2 flex items-center gap-0.5 text-sm font-bold text-zinc-700 hover:bg-zinc-100 rounded-xl whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="w-5 h-5" />
              <span>标签页</span>
            </button>
            <h1 className="text-[15px] font-extrabold text-zinc-900 whitespace-nowrap">
              历史足迹 ({history.length})
            </h1>
            <button
              type="button"
              onClick={() => setViewMode('reader')}
              className="min-w-[44px] min-h-[44px] px-2.5 text-xs font-bold text-zinc-700 hover:bg-zinc-100 rounded-xl whitespace-nowrap shrink-0"
            >
              返回浏览
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-4 phone-scroll pb-6">
          {groupedHistory.length === 0 ? (
            <div className="bg-white border border-zinc-200 rounded-2xl p-8 text-center text-xs text-zinc-400">
              还没有浏览记录
            </div>
          ) : (
            groupedHistory.map(([dayLabel, items]) => (
              <section key={dayLabel} className="space-y-1.5">
                <div className="px-1 text-xs font-bold text-zinc-400">
                  {dayLabel} · {items.length} 条记录
                </div>
                <div className="bg-white border border-zinc-200 rounded-2xl divide-y divide-zinc-100 overflow-hidden shadow-xs">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openItemAsTab(item.id)}
                      className="w-full p-3.5 flex items-center gap-3 text-left hover:bg-zinc-50 transition-colors"
                    >
                      <div className="w-9 h-9 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-center shrink-0">
                        {renderCategoryIcon(item.category)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-bold text-zinc-900 truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-zinc-400 mt-0.5 tabular-nums truncate">
                          {formatClockOnly(item.visitedAt)} · {item.domain} · {item.category}
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-zinc-300 shrink-0" />
                    </button>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    );
  }

  const isBookmarked = activeTab ? bookmarkIds.includes(activeTab.id) : false;
  const currentFortune = DAILY_FORTUNES[fortuneIdx];
  const currentCapsule = INSPIRATION_CAPSULES[capsuleIdx % INSPIRATION_CAPSULES.length];

  const activePostExtraComments = activeForumPost
    ? userForumComments[activeForumPost.id] || []
    : [];
  const activePostAllComments = activeForumPost
    ? [...activeForumPost.comments, ...activePostExtraComments]
    : [];

  return (
    <div className="flex-1 flex flex-col bg-[#F7F8FA] text-zinc-900 overflow-hidden">
      {/* Crisp White Browser Chrome */}
      <div className="bg-white border-b border-zinc-200 shrink-0">
        <PhoneStatusBar timeText={timeText} tone="dark" />
        <div className="h-[50px] px-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={
              activeForumPost
                ? () => setActiveForumPost(null)
                : activeTab
                ? () => setActiveTabId(null)
                : onBack
            }
            className="min-w-[44px] min-h-[44px] px-2 flex items-center gap-0.5 text-sm font-bold text-zinc-700 hover:bg-zinc-100 rounded-xl whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>{activeForumPost || activeTab ? '首页' : '桌面'}</span>
          </button>

          <div className="min-w-0 flex items-center justify-center gap-1.5 text-xs text-zinc-500 font-mono truncate">
            {activeForumPost ? (
              <span className="font-sans font-bold text-zinc-900 truncate">
                {activeForumPost.board}
              </span>
            ) : activeTab ? (
              <>
                <Lock className="w-3 h-3 text-emerald-500 shrink-0" />
                <span className="truncate">{activeTab.domain}</span>
              </>
            ) : (
              <span className="font-sans font-extrabold text-zinc-900">浏览器 · 探索空间</span>
            )}
          </div>

          <div className="flex items-center shrink-0">
            {activeTab && !activeForumPost && (
              <button
                type="button"
                aria-label="收藏网页"
                onClick={() => toggleBookmark(activeTab.id)}
                className="w-9 h-9 flex items-center justify-center text-zinc-600 hover:bg-zinc-100 rounded-xl"
              >
                {isBookmarked ? (
                  <BookmarkCheck className="w-4 h-4 text-amber-500" />
                ) : (
                  <Bookmark className="w-4 h-4" />
                )}
              </button>
            )}
            <button
              type="button"
              aria-label="打开历史足迹"
              onClick={() => setViewMode('history')}
              className="w-9 h-9 flex items-center justify-center text-zinc-600 hover:bg-zinc-100 rounded-xl shrink-0"
            >
              <History className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Reader / Forum Post / Rich Start Page */}
      <div className="flex-1 overflow-y-auto px-3 py-3 phone-scroll">
        {errorMsg && (
          <div className="mb-3 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-600">
            {errorMsg}
          </div>
        )}

        {activeForumPost ? (
          <div className="space-y-3 pb-4">
            <article className="bg-white border border-zinc-200 rounded-3xl p-4 space-y-3 shadow-xs">
              <div className="flex items-center justify-between text-[11px] text-zinc-400">
                <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 font-bold border border-rose-100">
                  {activeForumPost.board}
                </span>
                <span>{activeForumPost.time}</span>
              </div>
              <h2 className="text-[16px] font-extrabold text-zinc-900 leading-snug">
                {activeForumPost.title}
              </h2>
              <div className="text-[11px] font-semibold text-zinc-500">
                楼主：{activeForumPost.author}
              </div>
              <p className="text-[13.5px] text-zinc-700 leading-relaxed whitespace-pre-wrap">
                {activeForumPost.body}
              </p>
              <div className="pt-2 border-t border-zinc-100 flex items-center gap-4 text-xs text-zinc-500">
                <button
                  type="button"
                  onClick={() =>
                    setLikedPostIds((prev) => ({
                      ...prev,
                      [activeForumPost.id]: !prev[activeForumPost.id],
                    }))
                  }
                  className={`flex items-center gap-1 font-bold ${
                    likedPostIds[activeForumPost.id] ? 'text-rose-500' : 'text-zinc-500'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      likedPostIds[activeForumPost.id] ? 'fill-rose-500' : ''
                    }`}
                  />
                  <span>
                    {activeForumPost.likes + (likedPostIds[activeForumPost.id] ? 1 : 0)}
                  </span>
                </button>
                <span className="flex items-center gap-1">
                  <MessageCircle className="w-3.5 h-3.5" />
                  {activeForumPost.replies + activePostExtraComments.length} 回复
                </span>
              </div>
            </article>

            <div className="bg-white border border-zinc-200 rounded-2xl p-4 space-y-3 shadow-xs">
              <div className="text-xs font-extrabold text-zinc-800">
                全部评论 ({activePostAllComments.length})
              </div>
              <div className="divide-y divide-zinc-100">
                {activePostAllComments.map((c, i) => (
                  <div key={i} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-zinc-800">{c.user}</span>
                      <span className="text-zinc-400">{c.time}</span>
                    </div>
                    <p className="text-xs text-zinc-600 leading-relaxed">{c.text}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddForumReply} className="pt-2 border-t border-zinc-100 flex items-center gap-2">
                <input
                  type="text"
                  value={forumReplyInput}
                  onChange={(e) => setForumReplyInput(e.target.value)}
                  placeholder="发一条友善的跟帖评论…"
                  className="flex-1 min-w-0 h-9 px-3 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400"
                />
                <button
                  type="submit"
                  disabled={!forumReplyInput.trim()}
                  className="h-9 px-3 rounded-xl bg-zinc-900 disabled:opacity-35 text-white text-xs font-bold flex items-center gap-1 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>回复</span>
                </button>
              </form>
            </div>
          </div>
        ) : activeTab ? (
          <div className="space-y-4 pb-4">
            <article className="bg-white border border-zinc-200 rounded-3xl p-5 space-y-4 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-zinc-400 tabular-nums min-w-0">
                  {renderCategoryIcon(activeTab.category)}
                  <span className="font-semibold text-zinc-600 shrink-0">{activeTab.category}</span>
                  <span>·</span>
                  <span className="shrink-0">{formatClockOnly(activeTab.visitedAt)}</span>
                  <span>·</span>
                  <span className="truncate">{activeTab.durationLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleBookmark(activeTab.id)}
                  className="px-2.5 py-1 rounded-full border border-zinc-200 text-[11px] font-bold text-zinc-600 hover:bg-zinc-50 flex items-center gap-1 shrink-0"
                >
                  {isBookmarked ? (
                    <>
                      <BookmarkCheck className="w-3.5 h-3.5 text-amber-500" />
                      <span>已收藏</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>收藏</span>
                    </>
                  )}
                </button>
              </div>

              <h2 className="text-lg font-extrabold text-zinc-900 leading-snug text-balance">
                {activeTab.title}
              </h2>

              <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-3.5 text-xs text-zinc-600 leading-relaxed">
                {activeTab.summary}
              </div>

              <div className="space-y-3">
                {activeTab.content.split(/\n{2,}/).map((block, idx) => {
                  const trimmed = block.trim();
                  if (!trimmed) return null;
                  const lines = trimmed.split('\n');
                  const firstLine = lines[0] || '';
                  const isSection = /^【[^】]+】/.test(firstLine);
                  if (isSection && lines.length > 1) {
                    return (
                      <div key={idx} className="space-y-1.5">
                        <h3 className="text-[13.5px] font-extrabold text-zinc-900">
                          {firstLine}
                        </h3>
                        <p className="text-[13.5px] text-zinc-700 leading-relaxed whitespace-pre-wrap">
                          {lines.slice(1).join('\n')}
                        </p>
                      </div>
                    );
                  }
                  return (
                    <p
                      key={idx}
                      className={`text-[13.5px] leading-relaxed whitespace-pre-wrap ${
                        isSection ? 'font-extrabold text-zinc-900' : 'text-zinc-800'
                      }`}
                    >
                      {trimmed}
                    </p>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
                <span className="text-[11px] text-zinc-400">想看更多延伸细节？</span>
                <button
                  type="button"
                  disabled={loadingSearch}
                  onClick={() => visitQuery(`${activeTab.title} 深入解读`)}
                  className="px-3 py-1.5 rounded-xl bg-zinc-900 text-white text-[11px] font-bold flex items-center gap-1 disabled:opacity-50"
                >
                  {loadingSearch ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Sparkles className="w-3 h-3" />
                  )}
                  <span>AI 延伸搜一搜</span>
                </button>
              </div>
            </article>

            <div className="bg-white border border-zinc-200 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-zinc-700">顺手再看一页</span>
                <button
                  type="button"
                  onClick={() => setViewMode('tabs')}
                  className="text-zinc-500 hover:text-zinc-900 font-bold whitespace-nowrap"
                >
                  管理全部标签 ({openTabs.length})
                </button>
              </div>
              <div className="divide-y divide-zinc-100">
                {history
                  .filter((item) => item.id !== activeTab.id)
                  .slice(0, 3)
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openItemAsTab(item.id)}
                      className="w-full py-2.5 flex items-center justify-between gap-2 text-left hover:opacity-80"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-zinc-900 truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-zinc-400 mt-0.5 truncate">
                          {item.domain} · {formatClockOnly(item.visitedAt)}
                        </div>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 text-zinc-300 shrink-0" />
                    </button>
                  ))}
              </div>
            </div>
          </div>
        ) : (
          /* Rich White Start Page: Explore | Forum | Bookmarks | Mini-Tools */
          <div className="space-y-3.5 pb-4">
            {/* Hero Daily Fortune + Quick Site Shortcuts */}
            <div className="bg-white border border-zinc-200 rounded-3xl p-4 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[10.5px] font-extrabold">
                    今日签 · {currentFortune.level}
                  </span>
                  <span className="text-[10.5px] text-zinc-400">{currentFortune.lucky}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFortuneIdx((i) => (i + 1) % DAILY_FORTUNES.length)}
                  className="text-[11px] font-bold text-zinc-500 hover:text-zinc-900"
                >
                  换一签
                </button>
              </div>
              <p className="text-xs text-zinc-700 leading-relaxed font-medium">
                {currentFortune.text}
              </p>

              {/* 8 Quick Site Shortcuts (Direct Open Full Readable Pages) */}
              <div className="grid grid-cols-4 gap-2 pt-1">
                {QUICK_SITES.map((site) => {
                  const Icon = site.icon;
                  const article = QUICK_PORTAL_ARTICLES[site.key];
                  return (
                    <button
                      key={site.key}
                      type="button"
                      onClick={() => article && openBuiltinArticle(article)}
                      className="flex flex-col items-center gap-1.5 py-2 rounded-2xl hover:bg-zinc-50 active:scale-[0.97] transition-all"
                    >
                      <span
                        className={`w-10 h-10 rounded-2xl border flex items-center justify-center ${site.color}`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="text-[10.5px] font-semibold text-zinc-700 truncate max-w-full">
                        {site.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4-Section Segmented Switcher */}
            <div className="grid grid-cols-4 gap-1 bg-white p-1 rounded-2xl border border-zinc-200 shadow-xs">
              {[
                { id: 'explore' as const, label: '探索' },
                { id: 'forum' as const, label: '热搜帖' },
                { id: 'bookmarks' as const, label: `书签(${bookmarkedItems.length})` },
                { id: 'tools' as const, label: '工具箱' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setHomeTab(t.id)}
                  className={`h-8 rounded-xl text-[11.5px] font-bold transition-colors ${
                    homeTab === t.id
                      ? 'bg-zinc-900 text-white'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {homeTab === 'explore' && (
              <>
                <div className="bg-white border border-zinc-200 rounded-3xl p-4 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-zinc-900 shrink-0">
                      <Compass className="w-4 h-4 text-zinc-700" />
                      <h2 className="text-sm font-extrabold">精选专题杂志</h2>
                    </div>
                    <span className="text-[10.5px] text-zinc-400">点击即看正文</span>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 phone-scroll">
                    {EXPLORE_CATS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setExploreCat(c)}
                        className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold whitespace-nowrap shrink-0 transition-colors ${
                          exploreCat === c
                            ? 'bg-zinc-900 text-white'
                            : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {filteredChannels.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => openBuiltinArticle(ch)}
                        className="p-3 rounded-2xl bg-zinc-50 hover:bg-zinc-100 border border-zinc-200/80 text-left space-y-1.5 transition-colors active:scale-[0.98]"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="inline-block px-1.5 py-0.5 rounded bg-white border border-zinc-200 text-[9.5px] font-bold text-zinc-500 truncate">
                            {ch.tag}
                          </span>
                          <span className="text-[9.5px] text-zinc-400 shrink-0">{ch.readTime}</span>
                        </div>
                        <div className="text-xs font-bold text-zinc-900 leading-snug line-clamp-2">
                          {ch.title}
                        </div>
                        <div className="text-[10.5px] text-zinc-400 line-clamp-2">{ch.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {history.length > 0 && (
                  <div className="bg-white border border-zinc-200 rounded-2xl p-4 space-y-2 shadow-xs">
                    <div className="text-xs font-bold text-zinc-500">最近常看</div>
                    <div className="divide-y divide-zinc-100">
                      {history.slice(0, 4).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => openItemAsTab(item.id)}
                          className="w-full py-2.5 flex items-center justify-between gap-2 text-left"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-zinc-900 truncate">
                              {item.title}
                            </div>
                            <div className="text-[11px] text-zinc-400 truncate">
                              {item.domain} · {formatClockOnly(item.visitedAt)}
                            </div>
                          </div>
                          <ArrowUpRight className="w-3.5 h-3.5 text-zinc-300 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {homeTab === 'forum' && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 phone-scroll">
                  {FORUM_BOARDS.map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setForumBoard(b)}
                      className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold whitespace-nowrap shrink-0 border transition-colors ${
                        forumBoard === b
                          ? 'bg-zinc-900 text-white border-zinc-900'
                          : 'bg-white text-zinc-600 border-zinc-200'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>

                {filteredForumPosts.map((post) => {
                  const extraCount = (userForumComments[post.id] || []).length;
                  return (
                    <button
                      key={post.id}
                      type="button"
                      onClick={() => setActiveForumPost(post)}
                      className="w-full bg-white border border-zinc-200 rounded-2xl p-4 text-left space-y-2 shadow-xs hover:border-zinc-300 transition-colors"
                    >
                      <div className="flex items-center justify-between text-[10.5px]">
                        <span className="flex items-center gap-1 font-bold text-zinc-600">
                          {post.hot && <Flame className="w-3 h-3 text-rose-500" />}
                          {post.board}
                        </span>
                        <span className="text-zinc-400">{post.time}</span>
                      </div>
                      <div className="text-[13.5px] font-extrabold text-zinc-900 leading-snug">
                        {post.title}
                      </div>
                      <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                        {post.body}
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
                        <span>@{post.author}</span>
                        <span className="flex items-center gap-3 tabular-nums">
                          <span className="flex items-center gap-0.5">
                            <Heart className="w-3 h-3" />{' '}
                            {post.likes + (likedPostIds[post.id] ? 1 : 0)}
                          </span>
                          <span className="flex items-center gap-0.5">
                            <MessageCircle className="w-3 h-3" /> {post.replies + extraCount}
                          </span>
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {homeTab === 'bookmarks' && (
              <div className="bg-white border border-zinc-200 rounded-3xl p-4 space-y-3 shadow-xs">
                <div className="flex items-center gap-2 text-zinc-900">
                  <BookmarkCheck className="w-5 h-5 text-amber-500" />
                  <h2 className="text-base font-extrabold">我的网页书签</h2>
                </div>
                {bookmarkedItems.length === 0 ? (
                  <p className="text-xs text-zinc-400 py-6 text-center">
                    暂无收藏的网页，打开任意文章点击右上角书签即可加入收藏。
                  </p>
                ) : (
                  <div className="divide-y divide-zinc-100">
                    {bookmarkedItems.map((item) => (
                      <div key={item.id} className="py-2.5 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openItemAsTab(item.id)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="text-xs font-bold text-zinc-900 truncate">{item.title}</div>
                          <div className="text-[10.5px] text-zinc-400 truncate">
                            {item.domain} · {item.category}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(item.id)}
                          className="p-1.5 text-zinc-400 hover:text-rose-500 shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {homeTab === 'tools' && (
              <div className="space-y-3">
                {/* Mini Tool 0: Daily Inspiration Color Capsule */}
                <div className="bg-white border border-zinc-200 rounded-3xl p-4 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-zinc-900">
                      <Palette className="w-4 h-4 text-purple-500" />
                      <h3 className="text-sm font-extrabold">今日色调与灵感胶囊</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCapsuleIdx((i) => (i + 1) % INSPIRATION_CAPSULES.length)}
                      className="text-[11px] font-bold text-purple-600 hover:text-purple-800"
                    >
                      抽下一颗
                    </button>
                  </div>
                  <div className="flex items-center gap-3 rounded-2xl bg-zinc-50 border border-zinc-200 p-3">
                    <span
                      className="w-9 h-9 rounded-xl shrink-0 border border-black/10 shadow-2xs"
                      style={{ backgroundColor: currentCapsule.color }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-extrabold text-zinc-900">
                        {currentCapsule.name}
                      </div>
                      <p className="text-[11px] text-zinc-600 leading-snug mt-0.5">
                        {currentCapsule.quote}
                      </p>
                      <div className="text-[10.5px] font-bold text-purple-600 mt-1">
                        小建议：{currentCapsule.action}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mini Tool 1: Decision Picker */}
                <div className="bg-white border border-zinc-200 rounded-3xl p-4 space-y-3 shadow-xs">
                  <div className="flex items-center gap-2 text-zinc-900">
                    <Dices className="w-4 h-4 text-rose-500" />
                    <h3 className="text-sm font-extrabold">帮我做决定抽签器</h3>
                  </div>
                  <textarea
                    rows={2}
                    value={customOptionsInput}
                    onChange={(e) => setCustomOptionsInput(e.target.value)}
                    placeholder="用顿号或逗号隔开可选项…"
                    className="w-full rounded-2xl bg-zinc-50 border border-zinc-200 p-2.5 text-xs text-zinc-800 focus:outline-none"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-extrabold text-amber-800 truncate">
                      {chosenResult ? `选中：${chosenResult}` : '点击右侧按钮帮你选'}
                    </div>
                    <button
                      type="button"
                      onClick={handleSpinDecision}
                      className="h-9 px-4 rounded-xl bg-zinc-900 text-white text-xs font-extrabold shrink-0"
                    >
                      {spinningChoice ? '抽签中…' : '抽一个'}
                    </button>
                  </div>
                </div>

                {/* Mini Tool 2: Countdown Calculator */}
                <div className="bg-white border border-zinc-200 rounded-3xl p-4 space-y-2.5 shadow-xs">
                  <div className="flex items-center gap-2 text-zinc-900">
                    <CalendarHeart className="w-4 h-4 text-emerald-600" />
                    <h3 className="text-sm font-extrabold">纪念日 / 倒数日计算</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={countdownLabel}
                      onChange={(e) => setCountdownLabel(e.target.value)}
                      className="h-9 px-3 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-900 focus:outline-none"
                    />
                    <input
                      type="date"
                      value={targetDateStr}
                      onChange={(e) => setTargetDateStr(e.target.value)}
                      className="h-9 px-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-900 tabular-nums focus:outline-none"
                    />
                  </div>
                  <div className="rounded-xl bg-zinc-50 border border-zinc-200 px-3 py-2 text-xs text-zinc-600 flex items-center justify-between">
                    <span className="truncate">{countdownLabel || '目标日期'}</span>
                    <span className="font-extrabold text-zinc-900 tabular-nums shrink-0">
                      {countdownDays === 0
                        ? '就是今天！'
                        : countdownDays > 0
                        ? `还有 ${countdownDays} 天`
                        : `已过去 ${Math.abs(countdownDays)} 天`}
                    </span>
                  </div>
                </div>

                {/* Mini Tool 3: Focus Timer */}
                <div className="bg-white border border-zinc-200 rounded-3xl p-4 flex items-center justify-between gap-3 shadow-xs">
                  <div>
                    <div className="flex items-center gap-1.5 text-zinc-900">
                      <Timer className="w-4 h-4 text-sky-500" />
                      <h3 className="text-sm font-extrabold">专注倒计时</h3>
                    </div>
                    <div className="text-2xl font-extrabold text-zinc-900 tabular-nums mt-1">
                      {String(Math.floor(focusSecLeft / 60)).padStart(2, '0')}:
                      {String(focusSecLeft % 60).padStart(2, '0')}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFocusRunning((v) => !v)}
                      className="w-10 h-10 rounded-2xl bg-zinc-900 text-white flex items-center justify-center"
                    >
                      {focusRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFocusRunning(false);
                        setFocusSecLeft(25 * 60);
                      }}
                      className="w-10 h-10 rounded-2xl bg-zinc-100 border border-zinc-200 text-zinc-700 flex items-center justify-center"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Mini Tool 4: Quick AA Split Calculator */}
                <div className="bg-white border border-zinc-200 rounded-3xl p-4 space-y-2.5 shadow-xs">
                  <div className="flex items-center gap-2 text-zinc-900">
                    <Calculator className="w-4 h-4 text-indigo-500" />
                    <h3 className="text-sm font-extrabold">聚餐 AA 分账计算</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min={0}
                      value={splitTotal}
                      onChange={(e) => setSplitTotal(e.target.value)}
                      placeholder="总金额"
                      className="h-9 px-3 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-900 tabular-nums focus:outline-none"
                    />
                    <input
                      type="number"
                      min={1}
                      value={splitPeople}
                      onChange={(e) => setSplitPeople(e.target.value)}
                      placeholder="人数"
                      className="h-9 px-3 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-900 tabular-nums focus:outline-none"
                    />
                  </div>
                  <div className="rounded-xl bg-indigo-50 border border-indigo-100 px-3 py-2 text-xs text-indigo-900 flex items-center justify-between">
                    <span>人均应付</span>
                    <span className="font-extrabold tabular-nums">¥{perPersonAmount}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom White Browser Toolbar */}
      <div className="bg-white border-t border-zinc-200 px-2.5 py-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="回到浏览器首页"
            onClick={() => {
              setActiveTabId(null);
              setActiveForumPost(null);
            }}
            className="w-10 h-10 rounded-xl hover:bg-zinc-100 text-zinc-600 flex items-center justify-center shrink-0"
          >
            <Home className="w-4 h-4" />
          </button>

          <form onSubmit={handleSearchSubmit} className="flex-1 min-w-0">
            <div className="h-10 flex items-center gap-2 bg-zinc-100 rounded-full px-3 border border-zinc-200 focus-within:border-zinc-400 focus-within:bg-white transition-colors">
              <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="搜索话题、攻略或输入任何问题…"
                className="flex-1 min-w-0 bg-transparent text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
              />
              {loadingSearch ? (
                <Loader2 className="w-3.5 h-3.5 text-zinc-500 animate-spin shrink-0" />
              ) : (
                searchInput.trim() && (
                  <button
                    type="submit"
                    className="text-[11px] font-extrabold text-zinc-900 whitespace-nowrap shrink-0"
                  >
                    前往
                  </button>
                )
              )}
            </div>
          </form>

          <button
            type="button"
            aria-label="新建标签页"
            onClick={() => {
              setActiveTabId(null);
              setActiveForumPost(null);
            }}
            className="w-10 h-10 rounded-xl hover:bg-zinc-100 text-zinc-600 flex items-center justify-center shrink-0"
          >
            <Plus className="w-4 h-4" />
          </button>

          <button
            type="button"
            aria-label={`打开标签切换视图，当前 ${openTabs.length} 个标签`}
            onClick={() => setViewMode('tabs')}
            className="w-10 h-10 rounded-xl hover:bg-zinc-100 text-zinc-700 flex items-center justify-center shrink-0"
          >
            <span className="w-[22px] h-[22px] rounded-[6px] border-[1.75px] border-zinc-600 text-[11px] font-extrabold tabular-nums flex items-center justify-center leading-none">
              {openTabs.length}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
