import React, { useState, useMemo } from 'react';
import categoriesMeta from '../../data/categories.json';

const CATEGORY_LIST = Object.entries(categoriesMeta).map(([id, meta]) => ({
  id,
  label: meta.name || id,
}));
import {
  isOpportunityClosingSoon,
  isOpportunityExpired,
} from '../../utils/opportunityUtils';
import { Calendar, ChevronUp, ChevronDown, Download } from 'lucide-react';

export default function AdminMetricsView({
  mode = 'pnl', // 'pnl' | 'engagement' | 'categories'
  opportunities,
  pendingCount,
}) {
  const [dateRange, setDateRange] = useState('Last 30 days');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [catFilter, setCatFilter] = useState('all');
  const [expanded, setExpanded] = useState({
    engagement: true,
    health: true,
    categories: true,
  });

  const toggleGroup = (key) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const filteredOpps = useMemo(() => {
    if (catFilter === 'all') return opportunities;
    return opportunities.filter((o) => o.category === catFilter);
  }, [opportunities, catFilter]);

  const metrics = useMemo(() => {
    const totalViews = filteredOpps.reduce((s, o) => s + Number(o.viewCount || 0), 0);
    const totalClicks = filteredOpps.reduce(
      (s, o) => s + Number(o.applyClickCount || 0),
      0
    );
    const totalShares = filteredOpps.reduce((s, o) => s + Number(o.shareCount || 0), 0);
    const totalInteractions = totalViews + totalClicks + totalShares;

    const freeCount = filteredOpps.filter((o) => Number(o.feeAmount || 0) === 0).length;
    const paidCount = filteredOpps.length - freeCount;
    const featuredCount = filteredOpps.filter((o) => o.featured).length;
    const closingSoon = filteredOpps.filter((o) => isOpportunityClosingSoon(o)).length;
    const expired = filteredOpps.filter((o) => isOpportunityExpired(o)).length;
    const activeCount = Math.max(0, filteredOpps.length - expired);

    const byCategory = CATEGORY_LIST
      .map((cat) => {
        const list = filteredOpps.filter((o) => o.category === cat.id);
        return {
          id: cat.id,
          label: cat.label,
          count: list.length,
          views: list.reduce((s, o) => s + Number(o.viewCount || 0), 0),
          clicks: list.reduce((s, o) => s + Number(o.applyClickCount || 0), 0),
        };
      })
      .filter((c) => c.count > 0);

    const ctr = totalViews > 0 ? ((totalClicks / totalViews) * 100).toFixed(1) : '0.0';

    return {
      totalViews,
      totalClicks,
      totalShares,
      totalInteractions,
      freeCount,
      paidCount,
      featuredCount,
      closingSoon,
      expired,
      activeCount,
      byCategory,
      ctr,
    };
  }, [filteredOpps]);

  const handleExportCsv = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Date Range', dateRange],
      ['Category Filter', catFilter],
      ['Total Views', metrics.totalViews],
      ['Official Apply Clicks', metrics.totalClicks],
      ['WhatsApp Shares', metrics.totalShares],
      ['Total Interactions', metrics.totalInteractions],
      ['Apply CTR %', `${metrics.ctr}%`],
      ['Active Listings', metrics.activeCount],
      ['Closing Soon', metrics.closingSoon],
      ['Expired Listings', metrics.expired],
      ['Pending Moderation', pendingCount],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `myark-report-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const title =
    mode === 'engagement'
      ? 'Engagement Funnel'
      : mode === 'categories'
      ? 'Category Breakdown'
      : 'Performance Report';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[22px] font-bold text-[#0F1A33] tracking-tight font-sans">
          {title}
        </h1>

        <button
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E2EA] bg-white hover:bg-[#F8F8FA] text-xs font-medium text-[#0F1A33] cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-[#6B667A]" />
          Export CSV
        </button>
      </div>

      {/* Filter Toolbar matching Screenshot 3 */}
      <div className="flex flex-wrap items-center gap-3 relative">
        <div className="inline-flex items-center gap-2 border border-[#E2E2EA] rounded-lg px-3 py-1.5 bg-white">
          <Calendar className="w-3.5 h-3.5 text-[#8C869B]" />
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="text-xs font-medium text-[#0F1A33] bg-transparent focus:outline-none cursor-pointer"
          >
            <option value="Last 7 days">Date: Last 7 days</option>
            <option value="Last 30 days">Date: Last 30 days</option>
            <option value="All time">Date: All time</option>
          </select>
        </div>

        <button
          onClick={() => setShowFilterMenu((v) => !v)}
          className="text-xs font-semibold text-[#10B981] hover:text-[#059669] cursor-pointer"
        >
          {catFilter === 'all' ? '+ Filter' : `Filter: ${catFilter} (change)`}
        </button>

        {showFilterMenu && (
          <div className="absolute top-10 left-36 z-20 bg-white border border-[#E2E2EA] rounded-xl shadow-lg p-2 w-56 space-y-1">
            <button
              onClick={() => {
                setCatFilter('all');
                setShowFilterMenu(false);
              }}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs cursor-pointer ${
                catFilter === 'all'
                  ? 'bg-[#F6F8FC] font-semibold text-[#0F1A33]'
                  : 'text-[#4A4259] hover:bg-[#F8F8FA]'
              }`}
            >
              All categories
            </button>
            {CATEGORY_LIST.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  setCatFilter(c.id);
                  setShowFilterMenu(false);
                }}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs cursor-pointer ${
                  catFilter === c.id
                    ? 'bg-[#F6F8FC] font-semibold text-[#0F1A33]'
                    : 'text-[#4A4259] hover:bg-[#F8F8FA]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Hierarchical Report Table matching Screenshot 3 */}
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr className="border-b border-[#EAEAEF]">
              <th className="text-left py-2.5 px-3 font-bold text-[#0F1A33] text-[13.5px]">
                Account
              </th>
              <th className="text-right py-2.5 px-3 font-bold text-[#0F1A33] text-[13.5px]">
                Total
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#F1F1F6]">
            {/* Group 1: Engagement & Reach */}
            <tr
              onClick={() => toggleGroup('engagement')}
              className="bg-[#F7F7FA] cursor-pointer hover:bg-[#F0EFF5] transition-colors"
            >
              <td className="py-2.5 px-3 font-semibold text-[#0F1A33] flex items-center gap-2">
                {expanded.engagement ? (
                  <ChevronUp className="w-3.5 h-3.5 text-[#8C869B]" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-[#8C869B]" />
                )}
                Engagement & Reach
              </td>
              <td className="py-2.5 px-3 text-right font-semibold text-[#0F1A33] tabular-nums">
                {!expanded.engagement ? metrics.totalInteractions.toLocaleString() : ''}
              </td>
            </tr>
            {expanded.engagement && (
              <>
                <tr>
                  <td className="py-2 pl-9 pr-3 text-[#4A4259]">
                    Opportunity detail views
                  </td>
                  <td className="py-2 px-3 text-right text-[#0F1A33] tabular-nums">
                    {metrics.totalViews.toLocaleString()}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pl-9 pr-3 text-[#4A4259]">
                    Official portal apply clicks
                  </td>
                  <td className="py-2 px-3 text-right text-[#0F1A33] tabular-nums">
                    {metrics.totalClicks.toLocaleString()}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pl-9 pr-3 text-[#4A4259]">
                    WhatsApp & direct shares
                  </td>
                  <td className="py-2 px-3 text-right text-[#0F1A33] tabular-nums">
                    {metrics.totalShares.toLocaleString()}
                  </td>
                </tr>
                <tr className="bg-white">
                  <td className="py-2.5 pl-6 pr-3 font-semibold text-[#0F1A33]">
                    Total for Engagement & Reach
                  </td>
                  <td className="py-2.5 px-3 text-right font-semibold text-[#0F1A33] tabular-nums">
                    {metrics.totalInteractions.toLocaleString()}
                  </td>
                </tr>
              </>
            )}

            {/* Spacer */}
            <tr>
              <td colSpan={2} className="h-3 bg-white border-none" />
            </tr>

            {/* Group 2: Catalog Health */}
            <tr
              onClick={() => toggleGroup('health')}
              className="bg-[#F7F7FA] cursor-pointer hover:bg-[#F0EFF5] transition-colors"
            >
              <td className="py-2.5 px-3 font-semibold text-[#0F1A33] flex items-center gap-2">
                {expanded.health ? (
                  <ChevronUp className="w-3.5 h-3.5 text-[#8C869B]" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-[#8C869B]" />
                )}
                Catalog Inventory
              </td>
              <td className="py-2.5 px-3 text-right font-semibold text-[#0F1A33] tabular-nums">
                {!expanded.health ? filteredOpps.length : ''}
              </td>
            </tr>
            {expanded.health && (
              <>
                <tr>
                  <td className="py-2 pl-9 pr-3 text-[#4A4259]">
                    Active published listings
                  </td>
                  <td className="py-2 px-3 text-right text-[#0F1A33] tabular-nums">
                    {metrics.activeCount}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pl-14 pr-3 text-[#6B667A]">
                    Free entry opportunities
                  </td>
                  <td className="py-2 px-3 text-right text-[#4A4259] tabular-nums">
                    {metrics.freeCount}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pl-14 pr-3 text-[#6B667A]">
                    Paid entry opportunities
                  </td>
                  <td className="py-2 px-3 text-right text-[#4A4259] tabular-nums">
                    {metrics.paidCount}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pl-9 pr-3 text-[#4A4259]">Closing within 14 days</td>
                  <td className="py-2 px-3 text-right text-[#1B57C9] font-medium tabular-nums">
                    {metrics.closingSoon}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pl-9 pr-3 text-[#4A4259]">Expired listings</td>
                  <td className="py-2 px-3 text-right text-[#6B667A] tabular-nums">
                    -{metrics.expired}
                  </td>
                </tr>
                <tr className="bg-white">
                  <td className="py-2.5 pl-6 pr-3 font-semibold text-[#0F1A33]">
                    Total for Catalog Inventory
                  </td>
                  <td className="py-2.5 px-3 text-right font-semibold text-[#0F1A33] tabular-nums">
                    {filteredOpps.length}
                  </td>
                </tr>
              </>
            )}

            {/* Summary Bar: Apply Conversion */}
            <tr className="bg-[#FBFBFC] border-y border-[#E5E5EE]">
              <td className="py-2.5 px-3 font-bold text-[#0F1A33]">
                Apply Click-Through Rate
              </td>
              <td className="py-2.5 px-3 text-right font-bold text-[#0F1A33] tabular-nums">
                {metrics.ctr}%
              </td>
            </tr>

            {/* Spacer */}
            <tr>
              <td colSpan={2} className="h-3 bg-white border-none" />
            </tr>

            {/* Group 3: Category Breakdown */}
            <tr
              onClick={() => toggleGroup('categories')}
              className="bg-[#F7F7FA] cursor-pointer hover:bg-[#F0EFF5] transition-colors"
            >
              <td className="py-2.5 px-3 font-semibold text-[#0F1A33] flex items-center gap-2">
                {expanded.categories ? (
                  <ChevronUp className="w-3.5 h-3.5 text-[#8C869B]" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-[#8C869B]" />
                )}
                Category Breakdown
              </td>
              <td className="py-2.5 px-3 text-right font-semibold text-[#0F1A33] tabular-nums">
                {!expanded.categories ? `${metrics.byCategory.length} categories` : ''}
              </td>
            </tr>
            {expanded.categories &&
              metrics.byCategory.map((cat) => (
                <tr key={cat.id}>
                  <td className="py-2 pl-9 pr-3 text-[#4A4259]">{cat.label}</td>
                  <td className="py-2 px-3 text-right text-[#0F1A33] tabular-nums">
                    {cat.count} listings · {cat.views.toLocaleString()} views
                  </td>
                </tr>
              ))}

            {/* Bottom Net Line */}
            <tr className="bg-[#FBFBFC] border-t-2 border-[#EAEAEF]">
              <td className="py-3 px-3 font-bold text-[#0F1A33]">
                Pending Moderation Queue
              </td>
              <td className="py-3 px-3 text-right font-bold text-[#0F1A33] tabular-nums">
                {pendingCount}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
