import React, { useState, useMemo, useEffect } from "react";
import {
  Home,
  Landmark,
  TrendingUp,
  CalendarDays,
  SlidersHorizontal,
  Eye,
  EyeOff,
  Settings,
  Share2,
  X,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Download,
  Upload,
  RotateCcw,
  CheckCircle2,
  Copy,
  Check,
  Wallet,
  CreditCard,
  BarChart3,
  Users,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const STORAGE_KEY = "moamoa_2027_state_v1";

const DEFAULT_FIXED_ITEMS = [
  { id: "f1", category: "생활비/용돈", name: "공동생활비", amount: 500000, type: "expense" },
  { id: "f2", category: "생활비/용돈", name: "본인 용돈", amount: 200000, type: "expense" },
  { id: "f3", category: "생활비/용돈", name: "배우자 용돈", amount: 200000, type: "expense" },
  { id: "f4", category: "통신비", name: "통신비 - 본인", amount: 23100, type: "expense" },
  { id: "f5", category: "통신비", name: "통신비 - 인터넷", amount: 17340, type: "expense" },
  { id: "f6", category: "통신비", name: "통신비 - 배우자", amount: 24750, type: "expense" },
  { id: "f7", category: "보험비", name: "보험료 - 본인", amount: 169781, type: "expense" },
  { id: "f8", category: "보험비", name: "보험료 - 배우자", amount: 84169, type: "expense" },
  { id: "f9", category: "교통비", name: "교통비 - 본인", amount: 50000, type: "expense" },
  { id: "f10", category: "교통비", name: "교통비 - 배우자", amount: 50000, type: "expense" },
  { id: "f11", category: "대출/채무", name: "대출이자", amount: 1869767, type: "expense" },
  { id: "f12", category: "대출/채무", name: "개인채무 상환", amount: 500000, type: "expense" },
  { id: "f13", category: "스트리밍", name: "스트리밍 1", amount: 2900, type: "expense" },
  { id: "f14", category: "스트리밍", name: "스트리밍 2", amount: 7000, type: "expense" },
  { id: "f15", category: "스트리밍", name: "스트리밍 3", amount: 7890, type: "expense" },
  { id: "f16", category: "스트리밍", name: "스트리밍 4", amount: 11000, type: "expense" },
  { id: "f17", category: "저축/적립", name: "대출적금", amount: 110000, type: "saving" },
  { id: "f18", category: "저축/적립", name: "주택청약", amount: 100000, type: "saving" },
];

const DEFAULT_MONTHLY_DATA = Array.from({ length: 12 }, (_, idx) => ({
  month: idx + 1,
  myIncome: 3150000,
  spouseIncome: 0,
  maintenanceFee: 180000,
  utilities: 100000,
  carCost: 140000,
  var1: 0,
  var2: 0,
  var3: 0,
}));

const DEFAULT_VAR_LABELS = {
  var1: "예비 변동항목 1 (경조사 등)",
  var2: "예비 변동항목 2 (병원/약국)",
  var3: "예비 변동항목 3 (기타)",
};

const DEFAULT_ASSETS = [
  { id: "a1", category: "부동산", name: "자택 아파트 (시세)", amount: 0 },
  { id: "a2", category: "현금성", name: "현금 / 예금 (입출금·비상금)", amount: 0 },
  { id: "a3", category: "저축", name: "저축 / 청약 누적액", amount: 0 },
  { id: "a4", category: "투자", name: "투자 / 연금 (ISA·ETF·주식)", amount: 0 },
];

const DEFAULT_LIABILITIES = [
  { id: "l1", category: "부채", name: "주택담보대출 원금", amount: 0 },
  { id: "l2", category: "부채", name: "개인채무 잔액", amount: 0 },
  { id: "l3", category: "부채", name: "기타 부채 (신용/차량)", amount: 0 },
];

const DEFAULT_INVESTMENTS = [
  {
    id: "i1",
    account: "ISA",
    name: "KODEX S&P500",
    qty: 100,
    avgPrice: 18500,
    currentPrice: 20200,
  },
];

const DEFAULT_NAV_CONFIG = [
  { id: "dashboard", label: "홈", visible: true },
  { id: "assets", label: "자산", visible: true },
  { id: "invest", label: "투자", visible: true },
  { id: "budget", label: "가계부", visible: true },
  { id: "fixed", label: "고정", visible: true },
];

const DEFAULT_MINI_CARDS = [
  { id: "income", label: "월 평균 소득", visible: true },
  { id: "expense", label: "월 평균 지출", visible: true },
  { id: "fixed", label: "고정 유출액", visible: true },
  { id: "invest", label: "ISA · ETF", visible: true },
  { id: "share", label: "실시간 공유", visible: true },
];

const NAV_ICON_MAP = {
  dashboard: Home,
  assets: Landmark,
  invest: TrendingUp,
  budget: CalendarDays,
  fixed: SlidersHorizontal,
};

const PIE_COLORS = ["#0E7490", "#6DC0C3", "#6366F1", "#10B981"];

function formatKRW(num) {
  return `${Math.round(Number(num) || 0).toLocaleString("ko-KR")}원`;
}

function formatShortKRW(num) {
  const n = Number(num) || 0;
  if (Math.abs(n) >= 100000000) {
    return `${(n / 100000000).toFixed(1)}억`;
  }
  if (Math.abs(n) >= 10000) {
    return `${(n / 10000).toFixed(n % 10000 === 0 ? 0 : 1)}만`;
  }
  return n.toLocaleString("ko-KR");
}

function NumberInput({ value, onChange, className = "" }) {
  const display =
    value === 0 || value === "" || value === null || value === undefined
      ? "0"
      : Number(value).toLocaleString("ko-KR");

  const handleChange = (e) => {
    const raw = e.target.value.replace(/[^0-9]/g, "");
    onChange(raw === "" ? 0 : Number(raw));
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      value={display}
      onChange={handleChange}
      className={`text-right tabular-nums bg-[#FFF9E6] text-[#0B5394] border border-amber-200/80 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#6DC0C3] transition ${className}`}
    />
  );
}

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [hideAmount, setHideAmount] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareCode, setShareCode] = useState("MOAMOA-2027-COUPLE");
  const [selectedMonth, setSelectedMonth] = useState(1);

  const [fixedItems, setFixedItems] = useState(DEFAULT_FIXED_ITEMS);
  const [monthlyData, setMonthlyData] = useState(DEFAULT_MONTHLY_DATA);
  const [varLabels, setVarLabels] = useState(DEFAULT_VAR_LABELS);
  const [assets, setAssets] = useState(DEFAULT_ASSETS);
  const [liabilities, setLiabilities] = useState(DEFAULT_LIABILITIES);
  const [investments, setInvestments] = useState(DEFAULT_INVESTMENTS);
  const [navConfig, setNavConfig] = useState(DEFAULT_NAV_CONFIG);
  const [miniCardsConfig, setMiniCardsConfig] = useState(DEFAULT_MINI_CARDS);

  // Load saved state from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.fixedItems) setFixedItems(parsed.fixedItems);
        if (parsed.monthlyData) setMonthlyData(parsed.monthlyData);
        if (parsed.varLabels) setVarLabels(parsed.varLabels);
        if (parsed.assets) setAssets(parsed.assets);
        if (parsed.liabilities) setLiabilities(parsed.liabilities);
        if (parsed.investments) setInvestments(parsed.investments);
        if (parsed.navConfig) setNavConfig(parsed.navConfig);
        if (parsed.miniCardsConfig) setMiniCardsConfig(parsed.miniCardsConfig);
        if (parsed.shareCode) setShareCode(parsed.shareCode);
      }
    } catch (e) {
      console.error("Failed to load local data:", e);
    } finally {
      setLoaded(true);
    }
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    if (!loaded) return;
    try {
      const payload = {
        fixedItems,
        monthlyData,
        varLabels,
        assets,
        liabilities,
        investments,
        navConfig,
        miniCardsConfig,
        shareCode,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      console.error("Failed to save local data:", e);
    }
  }, [
    loaded,
    fixedItems,
    monthlyData,
    varLabels,
    assets,
    liabilities,
    investments,
    navConfig,
    miniCardsConfig,
    shareCode,
  ]);

  // Derived Totals
  const fixedExpenseMonthly = useMemo(
    () =>
      fixedItems
        .filter((i) => i.type === "expense")
        .reduce((acc, cur) => acc + (Number(cur.amount) || 0), 0),
    [fixedItems]
  );

  const fixedSavingMonthly = useMemo(
    () =>
      fixedItems
        .filter((i) => i.type === "saving")
        .reduce((acc, cur) => acc + (Number(cur.amount) || 0), 0),
    [fixedItems]
  );

  const fixedTotalMonthly = fixedExpenseMonthly + fixedSavingMonthly;

  const monthlySummaries = useMemo(() => {
    return monthlyData.map((m) => {
      const income = (Number(m.myIncome) || 0) + (Number(m.spouseIncome) || 0);
      const variableExpense =
        (Number(m.maintenanceFee) || 0) +
        (Number(m.utilities) || 0) +
        (Number(m.carCost) || 0) +
        (Number(m.var1) || 0) +
        (Number(m.var2) || 0) +
        (Number(m.var3) || 0);
      const totalExpense = fixedExpenseMonthly + variableExpense;
      const saving = fixedSavingMonthly;
      const surplus = income - totalExpense - saving;
      return {
        ...m,
        label: `${m.month}월`,
        income,
        variableExpense,
        totalExpense,
        saving,
        surplus,
      };
    });
  }, [monthlyData, fixedExpenseMonthly, fixedSavingMonthly]);

  const annualIncome = monthlySummaries.reduce((a, b) => a + b.income, 0);
  const annualExpense = monthlySummaries.reduce((a, b) => a + b.totalExpense, 0);
  const annualSaving = monthlySummaries.reduce((a, b) => a + b.saving, 0);
  const annualSurplus = monthlySummaries.reduce((a, b) => a + b.surplus, 0);

  const avgMonthlyIncome = annualIncome / 12;
  const avgMonthlyExpense = annualExpense / 12;

  const totalAssets = assets.reduce((a, b) => a + (Number(b.amount) || 0), 0);
  const totalLiabilities = liabilities.reduce(
    (a, b) => a + (Number(b.amount) || 0),
    0
  );
  const netWorth = totalAssets - totalLiabilities;
  const debtRatio = totalAssets > 0 ? (totalLiabilities / totalAssets) * 100 : 0;

  const investSummary = useMemo(() => {
    const cost = investments.reduce(
      (a, b) => a + (Number(b.qty) || 0) * (Number(b.avgPrice) || 0),
      0
    );
    const value = investments.reduce(
      (a, b) => a + (Number(b.qty) || 0) * (Number(b.currentPrice) || 0),
      0
    );
    const profit = value - cost;
    const rate = cost > 0 ? (profit / cost) * 100 : 0;
    return { cost, value, profit, rate };
  }, [investments]);

  const investByAccount = useMemo(() => {
    const map = {};
    investments.forEach((item) => {
      const val = (Number(item.qty) || 0) * (Number(item.currentPrice) || 0);
      map[item.account] = (map[item.account] || 0) + val;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [investments]);

  const visibleNavItems = navConfig.filter((n) => n.visible);
  const visibleMiniCards = miniCardsConfig.filter((c) => c.visible);

  // Helpers
  const maskValue = (text) => (hideAmount ? "••••••" : text);

  const updateMonthField = (month, field, value) => {
    setMonthlyData((prev) =>
      prev.map((m) => (m.month === month ? { ...m, [field]: value } : m))
    );
  };

  const updateAsset = (id, amount) => {
    setAssets((prev) => prev.map((a) => (a.id === id ? { ...a, amount } : a)));
  };

  const updateLiability = (id, amount) => {
    setLiabilities((prev) =>
      prev.map((l) => (l.id === id ? { ...l, amount } : l))
    );
  };

  const updateFixedItem = (id, key, value) => {
    setFixedItems((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [key]: value } : f))
    );
  };

  const addFixedItem = (type = "expense") => {
    setFixedItems((prev) => [
      ...prev,
      {
        id: `f-${Date.now()}`,
        category: type === "saving" ? "저축/적립" : "기타 고정",
        name: "새 항목",
        amount: 0,
        type,
      },
    ]);
  };

  const removeFixedItem = (id) => {
    setFixedItems((prev) => prev.filter((f) => f.id !== id));
  };

  const addInvestment = () => {
    setInvestments((prev) => [
      ...prev,
      {
        id: `i-${Date.now()}`,
        account: "ISA",
        name: "새 종목",
        qty: 1,
        avgPrice: 0,
        currentPrice: 0,
      },
    ]);
  };

  const updateInvestment = (id, key, value) => {
    setInvestments((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [key]: value } : i))
    );
  };

  const removeInvestment = (id) => {
    setInvestments((prev) => prev.filter((i) => i.id !== id));
  };

  const syncInvestToAssets = () => {
    setAssets((prev) =>
      prev.map((a) =>
        a.id === "a4" ? { ...a, amount: investSummary.value } : a
      )
    );
    setActiveTab("assets");
  };

  const toggleNavVisibility = (id) => {
    const currentlyVisible = navConfig.filter((i) => i.visible).length;
    setNavConfig((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (item.visible && currentlyVisible <= 1) return item;
        return { ...item, visible: !item.visible };
      })
    );
  };

  const moveItem = (list, setList, index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    const copy = [...list];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setList(copy);
  };

  const toggleMiniCard = (id) => {
    setMiniCardsConfig((prev) =>
      prev.map((c) => (c.id === id ? { ...c, visible: !c.visible } : c))
    );
  };

  const exportJSON = () => {
    const data = {
      fixedItems,
      monthlyData,
      varLabels,
      assets,
      liabilities,
      investments,
      navConfig,
      miniCardsConfig,
      shareCode,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `moamoa_backup_2027.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed.fixedItems) setFixedItems(parsed.fixedItems);
        if (parsed.monthlyData) setMonthlyData(parsed.monthlyData);
        if (parsed.varLabels) setVarLabels(parsed.varLabels);
        if (parsed.assets) setAssets(parsed.assets);
        if (parsed.liabilities) setLiabilities(parsed.liabilities);
        if (parsed.investments) setInvestments(parsed.investments);
        if (parsed.navConfig) setNavConfig(parsed.navConfig);
        if (parsed.miniCardsConfig) setMiniCardsConfig(parsed.miniCardsConfig);
        alert("백업 데이터를 성공적으로 불러왔습니다.");
      } catch {
        alert("올바른 JSON 백업 파일이 아닙니다.");
      }
    };
    reader.readAsText(file);
  };

  const exportCSV = () => {
    const header = [
      "월",
      "본인급여",
      "배우자소득",
      "총소득",
      "고정지출",
      "변동지출",
      "총지출",
      "저축적립",
      "가용잉여자금",
    ];
    const rows = monthlySummaries.map((m) => [
      `${m.month}월`,
      m.myIncome,
      m.spouseIncome,
      m.income,
      fixedExpenseMonthly,
      m.variableExpense,
      m.totalExpense,
      m.saving,
      m.surplus,
    ]);
    const csv =
      "\uFEFF" + [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `moamoa_가계부_2027.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyShareCode = () => {
    navigator.clipboard?.writeText(shareCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const currentMonthObj =
    monthlyData.find((m) => m.month === selectedMonth) || monthlyData[0];

  const miniCardDataMap = {
    income: {
      title: "월 평균 소득",
      value: maskValue(formatShortKRW(avgMonthlyIncome)),
      icon: Wallet,
      iconBg: "bg-emerald-500",
      textColor: "text-emerald-600",
      borderColor: "border-emerald-100",
      onClick: () => setActiveTab("budget"),
    },
    expense: {
      title: "월 평균 지출",
      value: maskValue(formatShortKRW(avgMonthlyExpense)),
      icon: CalendarDays,
      iconBg: "bg-rose-500",
      textColor: "text-rose-600",
      borderColor: "border-rose-100",
      onClick: () => setActiveTab("budget"),
    },
    fixed: {
      title: "고정 유출액",
      value: maskValue(formatShortKRW(fixedTotalMonthly)),
      icon: SlidersHorizontal,
      iconBg: "bg-amber-500",
      textColor: "text-amber-600",
      borderColor: "border-amber-100",
      onClick: () => setActiveTab("fixed"),
    },
    invest: {
      title: "ISA · ETF",
      value: `${investSummary.rate >= 0 ? "+" : ""}${investSummary.rate.toFixed(1)}%`,
      icon: TrendingUp,
      iconBg: "bg-cyan-600",
      textColor: "text-cyan-700",
      borderColor: "border-cyan-100",
      onClick: () => setActiveTab("invest"),
    },
    share: {
      title: "실시간 공유",
      value: "코드 관리",
      icon: Users,
      iconBg: "bg-indigo-500",
      textColor: "text-indigo-600",
      borderColor: "border-indigo-100",
      onClick: () => setShareOpen(true),
    },
  };

  return (
    <div className="min-h-screen bg-[#F5F7F9] text-slate-900 pb-28 tracking-[-0.02em]">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-xl border-b border-slate-100">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <button
            onClick={() => setActiveTab("dashboard")}
            className="flex items-center gap-2.5"
          >
            <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0E7490] to-[#6DC0C3] text-white font-bold text-sm flex items-center justify-center shadow-sm">
              M
            </span>
            <span className="font-bold text-base text-slate-900">모아모아</span>
            <span className="text-xs font-medium text-slate-400">Moamoa</span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 ml-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              자동저장
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShareOpen(true)}
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-700 flex items-center justify-center transition"
              title="부부 공유"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-700 flex items-center justify-center transition"
              title="설정 및 메뉴 편집"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1120px] mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* ================= TAB 1: 홈 (대시보드) ================= */}
        {activeTab === "dashboard" && (
          <>
            {/* Hero Net Worth Card (Aqua Splash Gradient) */}
            <section className="rounded-3xl p-5 sm:p-7 text-white bg-gradient-to-br from-[#0C5E75] via-[#0E7490] to-[#2DA8B3] shadow-lg shadow-cyan-900/10">
              <div className="flex items-center gap-2 text-white/90 text-sm font-medium">
                <span>순자산</span>
                <button
                  onClick={() => setHideAmount(!hideAmount)}
                  className="p-1 rounded-full hover:bg-white/15 transition"
                >
                  {hideAmount ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1 tabular-nums">
                {maskValue(formatKRW(netWorth))}
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs font-medium">
                  총자산 {maskValue(formatShortKRW(totalAssets))}
                </span>
                <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs font-medium">
                  총부채 {maskValue(formatShortKRW(totalLiabilities))}
                </span>
                <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-semibold">
                  부채비율 {debtRatio.toFixed(1)}%
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-5">
                <button
                  onClick={() => setActiveTab("budget")}
                  className="h-11 rounded-2xl bg-white text-[#0E7490] font-bold text-sm hover:bg-slate-50 transition shadow-sm"
                >
                  이번 달 입력
                </button>
                <button
                  onClick={() => setActiveTab("assets")}
                  className="h-11 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/30 text-white font-semibold text-sm transition"
                >
                  자산 업데이트
                </button>
              </div>
            </section>

            {/* Mini Cards (Round Icons, Snap Scroll Mobile / Responsive Grid Desktop) */}
            {visibleMiniCards.length > 0 && (
              <section
                className={`flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory md:overflow-visible md:grid md:gap-4 ${
                  visibleMiniCards.length === 1
                    ? "md:grid-cols-1"
                    : visibleMiniCards.length === 2
                    ? "md:grid-cols-2"
                    : visibleMiniCards.length === 3
                    ? "md:grid-cols-3"
                    : visibleMiniCards.length === 4
                    ? "md:grid-cols-4"
                    : "md:grid-cols-5"
                }`}
              >
                {visibleMiniCards.map((cfg) => {
                  const card = miniCardDataMap[cfg.id];
                  if (!card) return null;
                  const Icon = card.icon;
                  return (
                    <button
                      key={cfg.id}
                      onClick={card.onClick}
                      className={`snap-start shrink-0 w-[138px] md:w-auto text-left bg-white rounded-3xl p-4 border ${card.borderColor} shadow-sm hover:shadow-md transition`}
                    >
                      <div
                        className={`w-10 h-10 rounded-full ${card.iconBg} text-white flex items-center justify-center mb-3 shadow-sm`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="text-xs font-medium text-slate-500 whitespace-nowrap">
                        {card.title}
                      </div>
                      <div
                        className={`text-base font-extrabold mt-0.5 tabular-nums whitespace-nowrap ${card.textColor}`}
                      >
                        {card.value}
                      </div>
                    </button>
                  );
                })}
              </section>
            )}

            {/* Annual Summary Card */}
            <section className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-base text-slate-900">
                  2027 연간 수지 요약
                </h2>
                <button
                  onClick={exportCSV}
                  className="text-xs font-semibold text-[#0E7490] hover:underline flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  CSV 저장
               </button>
                <button
                  onClick={exportJSON}
                  className="py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold flex flex-col items-center gap-1"
                >
                  <Download className="w-4 h-4 text-emerald-600"/>
                  JSON 백업
                </button>
                <label className="py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer">
                  <Upload className="w-4 h-4 text-indigo-600"/>
                  JSON 복원
                  <input
                    type="file"
                    accept=".json"
                    onChange={importJSON}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= Share Modal ================= */}
      {shareOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg text-slate-900">부부 공유 코드</h2>
              <button
                onClick={() => setShareOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5"/>
              </button>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              현재 기기에서는 브라우저 자동 저장으로 작동합니다. 배우자분과
              데이터를 주고받을 때는 설정의 <b>JSON 백업/복원</b> 기능을
              활용하거나, 추후 Firebase를 연결해 실시간 동기화를 켤 수 있습니다.
            </p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={shareCode}
                onChange={(e) => setShareCode(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-mono font-bold text-slate-800"
              />
              <button
                onClick={copyShareCode}
                className="px-3.5 py-2 rounded-xl bg-[#0E7490] text-white text-xs font-bold flex items-center gap-1"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4"/>
                    복사됨
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4"/>
                    복사
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
