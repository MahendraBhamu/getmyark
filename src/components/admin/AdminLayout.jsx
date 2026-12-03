import React, { useState } from 'react';
import {
  Inbox,
  Home,
  CheckSquare,
  BarChart2,
  Send,
  Sparkles,
  Settings,
  ArrowLeft,
  LogOut,
  ChevronLeft,
  Menu,
  X,
  Briefcase,
  FileSpreadsheet,
  Bot,
  Sliders,
  Bell,
  ScrollText,
  Layers,
  PlusCircle,
  Link2,
  Star,
  ListChecks,
  Clock,
  TrendingUp,
  PieChart,
  MessageCircle,
  Users,
  Download,
} from 'lucide-react';

export const NAV_CONFIG = [
  {
    id: 'overview',
    label: 'Overview',
    icon: Home,
    subItems: [
      { id: 'overview:summary', label: 'Executive Summary', icon: Layers },
      { id: 'overview:health', label: 'Catalog Health', icon: Link2 },
    ],
  },
  {
    id: 'opportunities',
    label: 'Opportunities',
    icon: ListChecks,
    subItems: [
      { id: 'opportunities:catalog', label: 'Merge & match', icon: Layers },
      { id: 'opportunities:create', label: 'Add opportunity', icon: PlusCircle },
      { id: 'opportunities:links', label: 'Link health', icon: Link2 },
      { id: 'opportunities:featured', label: 'Featured picks', icon: Star },
    ],
  },
  {
    id: 'moderation',
    label: 'Moderation',
    icon: Inbox,
    subItems: [
      { id: 'moderation:queue', label: 'Pending queue', icon: Clock },
      { id: 'moderation:scan', label: 'Scan discoveries', icon: Bot },
      { id: 'moderation:community', label: 'Community submissions', icon: Users },
    ],
  },
  {
    id: 'operations',
    label: 'Operations',
    icon: CheckSquare,
    subItems: [
      { id: 'operations:overview', label: 'Overview', icon: CheckSquare },
      {
        id: 'operations:business',
        label: 'Myark Business',
        icon: Briefcase,
        children: [
          { id: 'operations:partners', label: 'Partners' },
          { id: 'operations:reports', label: 'Reports' },
          { id: 'operations:scraper', label: 'Scraper runs' },
        ],
      },
      { id: 'operations:rules', label: 'Task rules', icon: Sliders },
      { id: 'operations:alerts', label: 'Notification rules', icon: Bell },
      { id: 'operations:log', label: 'Log', icon: ScrollText },
    ],
  },
  {
    id: 'metrics',
    label: 'Metrics',
    icon: BarChart2,
    subItems: [
      { id: 'metrics:pnl', label: 'Performance report', icon: FileSpreadsheet },
      { id: 'metrics:engagement', label: 'Engagement funnel', icon: TrendingUp },
      { id: 'metrics:categories', label: 'Category breakdown', icon: PieChart },
    ],
  },
  {
    id: 'broadcasts',
    label: 'Broadcasts',
    icon: Send,
    subItems: [
      { id: 'broadcasts:whatsapp', label: 'WhatsApp alerts', icon: MessageCircle },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    utility: true,
    subItems: [
      { id: 'settings:general', label: 'Sync & Export', icon: Download },
    ],
  },
];

export default function AdminLayout({
  activeSection,
  activeSubView,
  onSelectSection,
  onSelectSubView,
  pendingCount = 0,
  backLabel = '',
  onBack,
  onExitSite,
  onLogout,
  onOpenCopilot,
  adminName = 'Myark Admin',
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentSection =
    NAV_CONFIG.find((item) => item.id === activeSection) || NAV_CONFIG[0];

  const primaryNav = NAV_CONFIG.filter((item) => !item.utility);
  const utilityNav = NAV_CONFIG.filter((item) => item.utility);

  const renderPrimaryRail = () => (
    <div className="flex flex-col h-full bg-[#0F1A33] text-white select-none">
      {/* Brand header */}
      <div className="px-4 h-16 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <img
            src="/myark-logo.jpg"
            alt="Myark"
            className="w-8 h-8 rounded-xl object-cover border border-white/15 shadow-sm shrink-0"
          />
          <div className="leading-tight">
            <span className="text-[16px] font-bold tracking-tight text-white font-display block">
              Myark
            </span>
            <span className="text-[10px] font-medium text-[#9FB0D1] block">
              Admin Console
            </span>
          </div>
        </div>
        <button
          onClick={onExitSite}
          className="p-1.5 rounded-lg text-[#9FB0D1] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          title="Return to public site"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Primary links */}
      <nav className="flex-1 px-2.5 py-2 space-y-1 overflow-y-auto scrollbar-none">
        {primaryNav.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectSection(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-[13px] transition-colors cursor-pointer ${
                isActive
                  ? 'text-white font-semibold'
                  : 'text-[#9FB0D1] hover:text-white hover:bg-white/5 font-medium'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                    isActive
                      ? 'bg-[#1B57C9] text-white shadow-[0_2px_10px_rgba(27,87,201,0.45)]'
                      : 'text-[#9FB0D1]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'moderation' && pendingCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#1B57C9]/30 text-[#D4E0F8] tabular-nums">
                  {pendingCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Utility links */}
      <div className="px-2.5 py-3 border-t border-white/10 space-y-1 shrink-0">
        <button
          onClick={() => {
            onOpenCopilot?.();
            setMobileMenuOpen(false);
          }}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-[#9FB0D1] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
        >
          <span className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </span>
          <span>Copilot</span>
        </button>

        {utilityNav.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectSection(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] transition-colors cursor-pointer ${
                isActive
                  ? 'text-white font-semibold'
                  : 'text-[#9FB0D1] hover:text-white hover:bg-white/5 font-medium'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isActive
                    ? 'bg-[#1B57C9] text-white shadow-[0_2px_10px_rgba(27,87,201,0.45)]'
                    : 'text-[#9FB0D1]'
                }`}
              >
                <Icon className="w-4 h-4" />
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* User profile footer */}
      <div className="px-3.5 py-3 border-t border-white/10 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/myark-logo.jpg"
            alt=""
            className="w-7 h-7 rounded-full object-cover border border-white/20 shrink-0"
          />
          <span className="text-[12.5px] font-medium text-white/90 truncate">
            {adminName}
          </span>
        </div>
        <button
          onClick={onLogout}
          className="p-1.5 rounded-lg text-[#9FB0D1] hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          title="Lock admin session"
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );

  const renderSecondarySidebar = () => (
    <aside className="hidden lg:flex flex-col w-[224px] shrink-0 bg-[#F6F8FC] border-r border-[#E2E7F0] select-none">
      <div className="px-5 pt-6 pb-4">
        {backLabel ? (
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#52607A] hover:text-[#0F1A33] cursor-pointer mb-1"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            {backLabel}
          </button>
        ) : (
          <h2 className="text-[17px] font-bold text-[#0F1A33] tracking-tight font-sans">
            {currentSection.label}
          </h2>
        )}
      </div>

      <nav className="flex-1 px-3 pb-6 space-y-1 overflow-y-auto">
        {currentSection.subItems.map((sub) => {
          const Icon = sub.icon;
          if (sub.children) {
            const hasActiveChild = sub.children.some((c) => c.id === activeSubView);
            return (
              <div key={sub.id} className="pt-1 pb-1">
                <button
                  onClick={() => onSelectSubView(sub.children[0].id)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                    hasActiveChild
                      ? 'text-[#1B57C9]'
                      : 'text-[#0F1A33] hover:bg-[#E8EFFC]/70'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{sub.label}</span>
                </button>
                <div className="mt-0.5 pl-9 space-y-0.5">
                  {sub.children.map((child) => {
                    const isChildActive = activeSubView === child.id;
                    return (
                      <button
                        key={child.id}
                        onClick={() => onSelectSubView(child.id)}
                        className={`w-full text-left px-2 py-1.5 rounded-md text-[12.5px] transition-colors cursor-pointer ${
                          isChildActive
                            ? 'text-[#1B57C9] font-semibold'
                            : 'text-[#52607A] hover:text-[#0F1A33] font-medium'
                        }`}
                      >
                        {child.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          }

          const isActive = activeSubView === sub.id;
          return (
            <button
              key={sub.id}
              onClick={() => onSelectSubView(sub.id)}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#1B57C9] font-semibold bg-[#E8EFFC]'
                  : 'text-[#0F1A33] hover:bg-[#E8EFFC]/60 font-medium'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-[#1B57C9]' : 'text-[#64748B]'
                }`}
              />
              <span className="truncate">{sub.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );

  // Flatten sub-items for mobile pill bar
  const flatSubItems = currentSection.subItems.flatMap((s) =>
    s.children ? s.children : [s]
  );

  return (
    <div className="min-h-screen flex bg-white text-[#0F1A33] font-sans">
      {/* Desktop Primary Rail */}
      <aside className="hidden lg:block w-[212px] shrink-0 sticky top-0 h-screen">
        {renderPrimaryRail()}
      </aside>

      {/* Mobile Header + Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-[240px] max-w-[80vw] h-full z-10 shadow-2xl">
            {renderPrimaryRail()}
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-3 p-1.5 rounded-lg text-white/70 hover:text-white lg:hidden"
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Desktop Secondary Sidebar */}
      {renderSecondarySidebar()}

      {/* Main Content Canvas */}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 bg-[#0F1A33] text-white px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <img
                src="/myark-logo.jpg"
                alt="Myark"
                className="w-6 h-6 rounded-lg object-cover border border-white/20"
              />
              <span className="font-bold text-base tracking-tight">
                {currentSection.label}
              </span>
            </div>
          </div>
          <button
            onClick={onExitSite}
            className="text-xs font-medium text-[#9FB0D1] hover:text-white flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Site
          </button>
        </header>

        {/* Mobile Sub-nav Pills */}
        {flatSubItems.length > 1 && (
          <div className="lg:hidden bg-[#F6F8FC] border-b border-[#E2E7F0] px-4 py-2 flex items-center gap-2 overflow-x-auto scrollbar-none">
            {flatSubItems.map((sub) => {
              const isActive = activeSubView === sub.id;
              return (
                <button
                  key={sub.id}
                  onClick={() => onSelectSubView(sub.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#1B57C9] text-white'
                      : 'bg-white border border-[#D4E0F8] text-[#52607A]'
                  }`}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>
        )}

        <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 lg:py-8 max-w-6xl w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
