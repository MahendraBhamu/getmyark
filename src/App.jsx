import React, { useState, useEffect, useMemo, Suspense, lazy } from 'react';
import categoriesMeta from './data/categories.json';
import guidesData from './data/guides.json';
import {
  loadPublishedOpportunities,
  loadScanDiscoveries,
  addPendingSubmission,
  fetchCatalogFromApi,
  submitOpportunityToApi,
  trackOpportunityClick,
} from './services/opportunityStore';
import {
  getDaysRemaining,
  isOpportunityClosingSoon,
  parseDeadlineTimestamp,
} from './utils/opportunityUtils';
import {
  ABOUT_SEO,
  HOME_SEO,
  SITE_URL,
  aboutPath,
  aboutUrl,
  applyDocumentSeo,
  categoryPath,
  categorySeo,
  categoryUrl,
  classFaqJsonLd,
  classUrl,
  guideFaqJsonLd,
  opportunityJsonLd,
  opportunityPath,
  opportunityTitle,
  opportunityDescription,
  opportunityUrl,
  parseAppLocation,
  websiteJsonLd,
} from './utils/seo';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ChildClassBar from './components/ChildClassBar';
import FilterSidebar from './components/FilterSidebar';
import MobileFilterDrawer from './components/MobileFilterDrawer';
import OpportunityCard from './components/OpportunityCard';
import OpportunityModal from './components/OpportunityModal';
import EligibilityCheckerModal from './components/EligibilityCheckerModal';
import WhatsAppAlertModal from './components/WhatsAppAlertModal';
import SubmitOpportunityModal from './components/SubmitOpportunityModal';
import BookmarksDrawer from './components/BookmarksDrawer';
import WellnessModal from './components/WellnessModal';
import AboutPage from './components/AboutPage';
import GuidePage from './components/GuidePage';
import EligibilityPage from './components/EligibilityPage';
import WhatsAppNudgeStrip, {
  canShowNudge,
  readNudgeState,
  writeNudgeState,
} from './components/WhatsAppNudgeStrip';
import Footer from './components/Footer';
import { loadSavedProfile } from './utils/eligibilityQuiz';

import { Filter, X } from 'lucide-react';

const CHILD_GRADE_KEY = 'myark_child_grade';
const HIDE_CLOSED_KEY = 'myark_hide_closed';

const AdminPanel = lazy(() => import('./components/admin/AdminPanel'));

const ORGANIZER_TYPES = new Set([
  'Government',
  'Autonomous/Academic',
  'Private/Foundation',
  'International',
]);

function readBootOpportunityId() {
  try {
    return window.__MYARK_BOOT__?.opportunityId || null;
  } catch {
    return null;
  }
}

function readBootCategory() {
  try {
    return window.__MYARK_BOOT__?.category || null;
  } catch {
    return null;
  }
}

function readBootGuideSlug() {
  try {
    return window.__MYARK_BOOT__?.guideSlug || null;
  } catch {
    return null;
  }
}

function resolveInitialRoute() {
  const loc = parseAppLocation();
  const list = loadPublishedOpportunities();
  const bootId = readBootOpportunityId();
  const bootCat = readBootCategory();
  const bootGuide = readBootGuideSlug();

  if (loc.kind === 'admin') {
    return { isAdmin: true, isAbout: false, guideSlug: null, category: 'all', opportunity: null, grade: null };
  }

  if (loc.kind === 'about') {
    return { isAdmin: false, isAbout: true, isEligibility: false, guideSlug: null, category: 'all', opportunity: null, grade: null };
  }

  if (loc.kind === 'eligibility' || window.__MYARK_BOOT__?.eligibility) {
    return { isAdmin: false, isAbout: false, isEligibility: true, guideSlug: null, category: 'all', opportunity: null, grade: null };
  }

  if (loc.kind === 'guide' || bootGuide) {
    return {
      isAdmin: false,
      isAbout: false,
      guideSlug: loc.kind === 'guide' ? loc.slug : bootGuide,
      category: 'all',
      opportunity: null,
      grade: null,
    };
  }

  if (loc.kind === 'opportunity' || bootId) {
    const id = loc.kind === 'opportunity' ? loc.id : bootId;
    return {
      isAdmin: false,
      category: 'all',
      opportunity: list.find((o) => o.id === id) || null,
      grade: null,
      legacyOpportunity: Boolean(loc.legacy),
    };
  }

  if (loc.kind === 'category' || bootCat) {
    const category = loc.kind === 'category' ? loc.category : bootCat;
    return {
      isAdmin: false,
      category: categoriesMeta[category] ? category : 'all',
      opportunity: null,
      grade: null,
      legacyCategory: Boolean(loc.legacy),
    };
  }

  if (loc.kind === 'class') {
    return {
      isAdmin: false,
      isAbout: false,
      guideSlug: null,
      category: 'all',
      opportunity: null,
      grade: loc.grade,
      isClassHub: true,
    };
  }

  return {
    isAdmin: false,
    category: 'all',
    opportunity: null,
    grade: loc.grade || (window.__MYARK_BOOT__?.grade ?? null),
    isClassHub: Boolean(window.__MYARK_BOOT__?.grade),
  };
}

export default function App() {
  const initial = useMemo(() => resolveInitialRoute(), []);

  const [isAdminRoute, setIsAdminRoute] = useState(() => initial.isAdmin);
  const [isAboutRoute, setIsAboutRoute] = useState(() => Boolean(initial.isAbout));
  const [isEligibilityRoute, setIsEligibilityRoute] = useState(() => Boolean(initial.isEligibility));
  const [guideSlug, setGuideSlug] = useState(() => initial.guideSlug || null);

  const [lastVisitMs] = useState(() => {
    try {
      return Number(localStorage.getItem('myark.lastVisit')) || 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    const onPageHide = () => {
      try {
        localStorage.setItem('myark.lastVisit', String(Date.now()));
      } catch {
        /* ignore */
      }
    };
    window.addEventListener('pagehide', onPageHide);
    return () => window.removeEventListener('pagehide', onPageHide);
  }, []);
  const activeGuide = useMemo(
    () => (guideSlug ? guidesData.find((g) => g.slug === guideSlug) || null : null),
    [guideSlug]
  );

  // Opportunities State (Seed + Admin-managed LocalStorage)
  const [opportunities, setOpportunities] = useState(() => loadPublishedOpportunities());
  const discoveries = useMemo(() => loadScanDiscoveries(), []);

  // Bookmarks State
  const [bookmarkedIds, setBookmarkedIds] = useState(() => {
    try {
      const saved = localStorage.getItem('myark_bookmarks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Filter States (initialized lazily from URL params)
  const [searchQuery, setSearchQuery] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get('q') || '';
    } catch {
      return '';
    }
  });
  const [activeSegment, setActiveSegment] = useState('all'); // 'all' | 'closing' | 'govt' | 'scholarships'
  const [selectedCategory, setSelectedCategory] = useState(() => initial.category);
  const [selectedGrade, setSelectedGrade] = useState(() => {
    if (initial.grade) return initial.grade;
    try {
      const saved = Number(localStorage.getItem(CHILD_GRADE_KEY));
      if (saved >= 1 && saved <= 12) return saved;
    } catch {
      /* ignore */
    }
    return 'all';
  });
  const [selectedFee, setSelectedFee] = useState('all');
  const [selectedMode, setSelectedMode] = useState('all');
  const [selectedOrganizer, setSelectedOrganizer] = useState('all');
  const [sortBy, setSortBy] = useState('open');
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [hideClosed, setHideClosed] = useState(() => {
    try {
      const saved = localStorage.getItem(HIDE_CLOSED_KEY);
      return saved === null ? true : saved === '1';
    } catch {
      return true;
    }
  });

  // Modal States
  const [activeOpportunity, setActiveOpportunity] = useState(() => initial.opportunity);
  const [isCheckerOpen, setIsCheckerOpen] = useState(false);
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
  const [isWellnessOpen, setIsWellnessOpen] = useState(false);
  const [isBookmarksOpen, setIsBookmarksOpen] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [bookmarkToast, setBookmarkToast] = useState(null);
  const [nudgeOpen, setNudgeOpen] = useState(false);

  const maybeNudge = () => {
    setTimeout(() => {
      if (canShowNudge(true)) setNudgeOpen(true);
    }, 300);
  };
  const [showStickyWa, setShowStickyWa] = useState(() => {
    try {
      const raw = localStorage.getItem('myark.waNudge');
      if (!raw) return true;
      const s = JSON.parse(raw);
      if (s.followed) return false;
      if (s.dismissedAt && Date.now() - s.dismissedAt < 14 * 864e5) return false;
      return true;
    } catch {
      return true;
    }
  });

  const dismissStickyWa = (followed = false) => {
    setShowStickyWa(false);
    try {
      const prev = JSON.parse(localStorage.getItem('myark.waNudge') || '{}');
      localStorage.setItem(
        'myark.waNudge',
        JSON.stringify({
          ...prev,
          ...(followed ? { followed: true } : { dismissedAt: Date.now() }),
        })
      );
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    const canReveal =
      window.matchMedia('(min-width:1024px) and (hover:hover)').matches &&
      !window.matchMedia('(prefers-reduced-motion:reduce)').matches &&
      !document.documentElement.hasAttribute('data-lite');
    if (!canReveal) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -10% 0px' }
    );
    document.querySelectorAll('.card:nth-child(-n+12)').forEach((el) => {
      if (!el.classList.contains('in')) {
        el.classList.add('reveal');
        io.observe(el);
      }
    });
    return () => io.disconnect();
  }, [activeSegment, selectedCategory, selectedGrade, sortBy]);

  const rememberGrade = (grade) => {
    setSelectedGrade(grade);
    try {
      if (grade === 'all') localStorage.removeItem(CHILD_GRADE_KEY);
      else localStorage.setItem(CHILD_GRADE_KEY, String(grade));
    } catch {
      /* ignore */
    }
  };

  const browsePath = (category = selectedCategory) =>
    category && category !== 'all' ? categoryPath(category) : '/';

  const openAdmin = () => {
    window.history.pushState(null, '', '/admin');
    setIsAdminRoute(true);
  };

  const exitAdmin = () => {
    window.history.pushState(null, '', '/');
    setIsAdminRoute(false);
  };

  const openAbout = () => {
    setActiveOpportunity(null);
    setIsAboutRoute(true);
    window.history.pushState(null, '', aboutPath());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitAbout = () => {
    setIsAboutRoute(false);
    window.history.pushState(null, '', '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openOpportunity = (opp) => {
    setActiveOpportunity(opp);
    if (opp?.id) {
      trackOpportunityClick(opp.id, 'view');
      window.history.pushState({ opportunityId: opp.id }, '', opportunityPath(opp.id));
      const prev = readNudgeState();
      writeNudgeState({ listingsOpened: (prev.listingsOpened || 0) + 1 });
      maybeNudge();
    }
  };

  const closeOpportunity = () => {
    setActiveOpportunity(null);
    window.history.pushState(null, '', browsePath());
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = document.activeElement?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
          e.preventDefault();
          const input = document.getElementById('global-search-input');
          if (input) input.focus();
        }
      } else if (e.key === 'Escape') {
        if (activeOpportunity) closeOpportunity();
        else if (isMobileFilterOpen) setIsMobileFilterOpen(false);
        else if (isBookmarksOpen) setIsBookmarksOpen(false);
        else if (isCheckerOpen) setIsCheckerOpen(false);
        else if (isSubmitOpen) setIsSubmitOpen(false);
        else if (isWhatsAppOpen) setIsWhatsAppOpen(false);
        else if (isWellnessOpen) setIsWellnessOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // One-time: migrate legacy ?id= / ?category= to clean paths; honor prerender boot
  useEffect(() => {
    const loc = parseAppLocation();
    if (loc.kind === 'opportunity' && loc.legacy && loc.id) {
      window.history.replaceState({ opportunityId: loc.id }, '', opportunityPath(loc.id));
    } else if (loc.kind === 'category' && loc.legacy && loc.category && categoriesMeta[loc.category]) {
      window.history.replaceState(null, '', categoryPath(loc.category));
    }
  }, []);

  useEffect(() => {
    const onPop = () => {
      const loc = parseAppLocation();
      if (loc.kind === 'admin') {
        setIsAdminRoute(true);
        setIsAboutRoute(false);
        setGuideSlug(null);
        setActiveOpportunity(null);
        return;
      }
      setIsAdminRoute(false);
      if (loc.kind === 'about') {
        setIsAboutRoute(true);
        setGuideSlug(null);
        setActiveOpportunity(null);
        return;
      }
      setIsAboutRoute(false);
      if (loc.kind === 'guide') {
        setGuideSlug(loc.slug);
        setActiveOpportunity(null);
        return;
      }
      setGuideSlug(null);
      if (loc.kind === 'opportunity') {
        const item = opportunities.find((o) => o.id === loc.id) || null;
        setActiveOpportunity(item);
        return;
      }
      setActiveOpportunity(null);
      if (loc.kind === 'category' && categoriesMeta[loc.category]) {
        setSelectedCategory(loc.category);
        setSelectedInterests([]);
      } else {
        setSelectedCategory('all');
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [opportunities]);

  // Document SEO + clean URLs while browsing in-app
  useEffect(() => {
    if (isAdminRoute) {
      document.title = 'Admin · Myark';
      return;
    }

    if (isAboutRoute) {
      applyDocumentSeo({
        title: ABOUT_SEO.title,
        description: ABOUT_SEO.description,
        url: aboutUrl(),
        jsonLd: websiteJsonLd(),
      });
      return;
    }

    if (activeGuide) {
      applyDocumentSeo({
        title: activeGuide.title,
        description: activeGuide.description,
        url: `${SITE_URL}${activeGuide.slug}`,
        type: 'article',
        jsonLd: guideFaqJsonLd(activeGuide),
        alternates: activeGuide.alternates,
      });
      return;
    }

    if (activeOpportunity) {
      const oppCanonical = activeOpportunity.canonicalUrl
        ? (activeOpportunity.canonicalUrl.startsWith('http')
            ? activeOpportunity.canonicalUrl
            : `${SITE_URL}${activeOpportunity.canonicalUrl}`)
        : opportunityUrl(activeOpportunity.id);
      applyDocumentSeo({
        title: opportunityTitle(activeOpportunity),
        description: opportunityDescription(activeOpportunity),
        url: oppCanonical,
        type: 'article',
        jsonLd: opportunityJsonLd(activeOpportunity),
      });
      const expected = opportunityPath(activeOpportunity.id);
      if (!window.location.pathname.replace(/\/+$/, '').endsWith(`/o/${activeOpportunity.id}`)) {
        window.history.replaceState(
          { opportunityId: activeOpportunity.id },
          '',
          expected
        );
      }
      return;
    }

    if (selectedCategory === 'all' && selectedGrade && window.location.pathname.startsWith('/class/')) {
      const classItems = opportunities.filter(
        (o) => !o.noindex && Array.isArray(o.eligibleGrades) && o.eligibleGrades.includes(selectedGrade)
      );
      applyDocumentSeo({
        title: `Class ${selectedGrade} Olympiads, Scholarships & Contests | Myark`,
        description: `Discover ${classItems.length} verified Olympiads, scholarships, and competitions for Class ${selectedGrade} students in India. Official links only.`,
        url: classUrl(selectedGrade),
        jsonLd: classFaqJsonLd(selectedGrade, classItems),
      });
      return;
    }

    if (selectedCategory !== 'all' && categoriesMeta[selectedCategory]) {
      const seo = categorySeo(
        selectedCategory,
        categoriesMeta[selectedCategory],
        opportunities.filter((o) => o.category === selectedCategory).length
      );
      applyDocumentSeo({
        title: seo.title,
        description: seo.description,
        url: categoryUrl(selectedCategory),
        jsonLd: websiteJsonLd(),
      });
      const expected = categoryPath(selectedCategory);
      if (!window.location.pathname.replace(/\/+$/, '').endsWith(`/c/${selectedCategory}`)) {
        window.history.replaceState(null, '', expected);
      }
      return;
    }

    applyDocumentSeo({
      title: HOME_SEO.title,
      description: HOME_SEO.description,
      url: `${SITE_URL}/`,
      jsonLd: websiteJsonLd(),
    });
    if (window.location.pathname !== '/' && !window.location.pathname.startsWith('/o/')) {
      // keep /c cleared when "all"
      if (window.location.pathname.startsWith('/c/')) {
        window.history.replaceState(null, '', '/');
      }
    }
  }, [activeOpportunity, selectedCategory, selectedGrade, isAdminRoute, isAboutRoute, activeGuide, opportunities]);

  // Hydrate from Laravel API if VITE_API_BASE_URL is configured
  useEffect(() => {
    let active = true;
    fetchCatalogFromApi().then((apiItems) => {
      if (active && apiItems && apiItems.length > 0) {
        setOpportunities(apiItems);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Sync Bookmarks with LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('myark_bookmarks', JSON.stringify(bookmarkedIds));
    } catch (e) {
      console.error(e);
    }
  }, [bookmarkedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(HIDE_CLOSED_KEY, hideClosed ? '1' : '0');
    } catch {
      /* ignore */
    }
  }, [hideClosed]);

  // Handle Bookmark Toggle
  const toggleBookmark = (id) => {
    setBookmarkedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      setBookmarkToast(
        exists
          ? { text: 'Removed from shortlist', action: false }
          : { text: `Saved to shortlist (${next.length} saved)`, action: true }
      );
      return next;
    });
  };

  useEffect(() => {
    if (!bookmarkToast) return;
    const t = setTimeout(() => setBookmarkToast(null), 3000);
    return () => clearTimeout(t);
  }, [bookmarkToast]);

  const clearAllBookmarks = () => {
    setBookmarkedIds([]);
  };

  // Handle New Community Opportunity Submission (Laravel API if configured, else local queue)
  const handleAddNewOpportunity = (newOpp) => {
    addPendingSubmission(newOpp);
    submitOpportunityToApi(newOpp);
  };

  // Reset Filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveSegment('all');
    setSelectedCategory('all');
    rememberGrade('all');
    setSelectedFee('all');
    setSelectedMode('all');
    setSelectedOrganizer('all');
    setSelectedInterests([]);
    setSortBy('open');
    if (!activeOpportunity) {
      window.history.pushState(null, '', '/');
    }
  };

  const selectCategory = (cat) => {
    setSelectedCategory(cat);
    setSelectedInterests([]);
    if (!activeOpportunity) {
      window.history.pushState(null, '', cat && cat !== 'all' ? categoryPath(cat) : '/');
    }
  };

  const activeFiltersCount = [
    selectedCategory !== 'all',
    selectedGrade !== 'all',
    selectedFee !== 'all',
    selectedMode !== 'all',
    selectedOrganizer !== 'all',
    activeSegment !== 'all',
    selectedInterests.length > 0,
  ].filter(Boolean).length;

  const hasActiveFilters = searchQuery !== '' || activeFiltersCount > 0;

  // Apply filters from the Eligibility Wizard
  const handleApplyWizardFilters = ({ grade, categories, fee }) => {
    rememberGrade(grade);
    if (categories && categories.length === 1) {
      setSelectedCategory(categories[0]);
      setSelectedInterests([]);
    } else {
      setSelectedCategory('all');
      setSelectedInterests(categories || []);
    }
    if (fee) setSelectedFee(fee);
    
    const el = document.getElementById('explore-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // Filtered & Sorted Opportunities
  const filteredOpportunities = useMemo(() => {
    const source = activeSegment === 'fresh' ? discoveries : opportunities;
    return source.filter((item) => {
      if (activeSegment === 'fresh') {
        if (!item.fromScan) return false;
      } else if (item.fromScan) {
        return false;
      }

      if (hideClosed && activeSegment !== 'fresh') {
        const days = getDaysRemaining(item.scannedDeadline || item.deadline);
        if (days !== null && days < 0) return false;
      }

      // Search query check
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesTitle = item.title?.toLowerCase().includes(query);
        const matchesShort = item.shortTitle?.toLowerCase().includes(query);
        const matchesOrganizer = item.organizer?.toLowerCase().includes(query);
        const matchesTags = item.tags && item.tags.some((t) => t.toLowerCase().includes(query));
        const matchesPrize = item.prize && item.prize.toLowerCase().includes(query);
        if (!matchesTitle && !matchesShort && !matchesOrganizer && !matchesTags && !matchesPrize) {
          return false;
        }
      }

      // Quick Segment Tabs
      if (activeSegment === 'closing') {
        if (!isOpportunityClosingSoon(item)) return false;
      } else if (activeSegment === 'govt') {
        if (item.organizerType !== 'Government' && item.organizerType !== 'Autonomous/Academic') return false;
      } else if (activeSegment === 'scholarships') {
        if (item.category !== 'scholarships') return false;
      }

      // Category check. The wizard can select several interests at once.
      if (selectedInterests.length > 0) {
        if (!selectedInterests.includes(item.category)) return false;
      } else if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }

      // Grade check
      if (selectedGrade !== 'all') {
        const gNum = Number(selectedGrade);
        const grades = Array.isArray(item.eligibleGrades) ? item.eligibleGrades : [];
        if (!grades.includes(gNum)) {
          return false;
        }
      }

      // Fee check
      if (selectedFee === 'free' && item.feeAmount !== 0) {
        return false;
      } else if (selectedFee === 'nominal' && !(item.feeAmount > 0 && item.feeAmount <= 250)) {
        return false;
      } else if (selectedFee === 'paid' && !(item.feeAmount > 250)) {
        return false;
      }

      // Mode check
      if (selectedMode === 'online' && !item.format.toLowerCase().includes('online')) {
        return false;
      } else if (selectedMode === 'offline' && item.format.toLowerCase().includes('online') && !item.format.toLowerCase().includes('in-person')) {
        return false;
      }

      // Organizer check (supports both organizerType from sidebar & keyword from Hero)
      if (selectedOrganizer && selectedOrganizer !== 'all') {
        if (ORGANIZER_TYPES.has(selectedOrganizer)) {
          if (item.organizerType !== selectedOrganizer) return false;
        } else {
          if (!item.organizer.toLowerCase().includes(selectedOrganizer.toLowerCase())) {
            return false;
          }
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'open') {
        const rank = (item) => {
          const days = getDaysRemaining(item.scannedDeadline || item.deadline);
          if (days === null) return 5000;
          if (days < 0) return 10000 + Math.abs(days);
          return days;
        };
        return rank(a) - rank(b);
      } else if (sortBy === 'featured') {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return (b.registeredCount || 0) - (a.registeredCount || 0);
      } else if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      } else if (sortBy === 'deadline') {
        const tsA = parseDeadlineTimestamp(a.deadline);
        const tsB = parseDeadlineTimestamp(b.deadline);
        if (tsA !== null && tsB !== null) return tsA - tsB;
        if (tsA !== null) return -1;
        if (tsB !== null) return 1;
        return a.deadline.localeCompare(b.deadline);
      } else if (sortBy === 'popular') {
        return (b.registeredCount || 0) - (a.registeredCount || 0);
      }
      return 0;
    });
  }, [
    opportunities,
    discoveries,
    searchQuery,
    activeSegment,
    selectedCategory,
    selectedInterests,
    selectedGrade,
    selectedFee,
    selectedMode,
    selectedOrganizer,
    hideClosed,
    sortBy
  ]);

  // Category counts must match what the list would show (class, fee, closed, etc.)
  // — excluding the category filter itself so every discipline badge stays useful.
  const categoryCounts = useMemo(() => {
    const source = activeSegment === 'fresh' ? discoveries : opportunities;
    const visible = source.filter((item) => {
      if (activeSegment === 'fresh') {
        if (!item.fromScan) return false;
      } else if (item.fromScan) {
        return false;
      }

      if (hideClosed && activeSegment !== 'fresh') {
        const days = getDaysRemaining(item.scannedDeadline || item.deadline);
        if (days !== null && days < 0) return false;
      }

      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesTitle = item.title?.toLowerCase().includes(query);
        const matchesShort = item.shortTitle?.toLowerCase().includes(query);
        const matchesOrganizer = item.organizer?.toLowerCase().includes(query);
        const matchesTags = item.tags && item.tags.some((t) => t.toLowerCase().includes(query));
        const matchesPrize = item.prize && item.prize.toLowerCase().includes(query);
        if (!matchesTitle && !matchesShort && !matchesOrganizer && !matchesTags && !matchesPrize) {
          return false;
        }
      }

      if (activeSegment === 'closing' && !isOpportunityClosingSoon(item)) return false;
      if (
        activeSegment === 'govt' &&
        item.organizerType !== 'Government' &&
        item.organizerType !== 'Autonomous/Academic'
      ) {
        return false;
      }
      if (activeSegment === 'scholarships' && item.category !== 'scholarships') return false;

      if (selectedGrade !== 'all') {
        const grades = Array.isArray(item.eligibleGrades) ? item.eligibleGrades : [];
        if (!grades.includes(Number(selectedGrade))) return false;
      }

      if (selectedFee === 'free' && item.feeAmount !== 0) return false;
      if (selectedFee === 'nominal' && !(item.feeAmount > 0 && item.feeAmount <= 250)) return false;
      if (selectedFee === 'paid' && !(item.feeAmount > 250)) return false;

      if (selectedMode === 'online' && !item.format?.toLowerCase().includes('online')) return false;
      if (
        selectedMode === 'offline' &&
        item.format?.toLowerCase().includes('online') &&
        !item.format?.toLowerCase().includes('in-person')
      ) {
        return false;
      }

      if (selectedOrganizer && selectedOrganizer !== 'all') {
        if (ORGANIZER_TYPES.has(selectedOrganizer)) {
          if (item.organizerType !== selectedOrganizer) return false;
        } else if (!item.organizer?.toLowerCase().includes(selectedOrganizer.toLowerCase())) {
          return false;
        }
      }

      return true;
    });

    const counts = { all: visible.length };
    visible.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, [
    opportunities,
    discoveries,
    activeSegment,
    hideClosed,
    searchQuery,
    selectedGrade,
    selectedFee,
    selectedMode,
    selectedOrganizer,
  ]);

  // Bookmarked Items
  const bookmarkedItems = useMemo(() => {
    return opportunities.filter((item) => bookmarkedIds.includes(item.id));
  }, [opportunities, bookmarkedIds]);

  const spotlightItems = useMemo(() => {
    return opportunities
      .filter((item) => {
        const days = getDaysRemaining(item.scannedDeadline || item.deadline);
        if (days !== null && days < 0) return false;
        if (selectedGrade !== 'all') {
          const grades = Array.isArray(item.eligibleGrades) ? item.eligibleGrades : [];
          if (!grades.includes(Number(selectedGrade))) return false;
        }
        return item.featured || isOpportunityClosingSoon(item);
      })
      .slice(0, 3);
  }, [opportunities, selectedGrade]);

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">
            Loading Admin Console...
          </div>
        }
      >
        <AdminPanel
          onExit={exitAdmin}
          onCatalogUpdated={(nextList) => setOpportunities(nextList)}
        />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col font-sans text-ink">
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        bookmarksCount={bookmarkedIds.length}
        onOpenBookmarks={() => setIsBookmarksOpen(true)}
        onOpenSubmit={() => setIsSubmitOpen(true)}
        onOpenChecker={() => {
          setIsEligibilityRoute(true);
          window.history.pushState({}, '', '/eligibility/');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenWhatsApp={() => setIsWhatsAppOpen(true)}
        onOpenWellness={() => setIsWellnessOpen(true)}
        onOpenAbout={openAbout}
      />

      {isAboutRoute ? (
        <AboutPage
          opportunities={opportunities}
          onBackHome={exitAbout}
          onOpenWellness={() => setIsWellnessOpen(true)}
          onOpenChecker={() => {
          setIsEligibilityRoute(true);
          window.history.pushState({}, '', '/eligibility/');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        />
      ) : isEligibilityRoute ? (
        <EligibilityPage
          opportunities={opportunities}
          bookmarkedIds={bookmarkedIds}
          onToggleBookmark={toggleBookmark}
          onSelectOpportunity={openOpportunity}
          onBackHome={() => {
            setIsEligibilityRoute(false);
            window.history.pushState({}, '', '/');
          }}
        />
      ) : activeGuide ? (
        <GuidePage
          guide={activeGuide}
          onBackHome={() => {
            setGuideSlug(null);
            window.history.pushState({}, '', '/');
          }}
          onSelectGuide={(slug) => {
            setGuideSlug(slug);
            window.history.pushState({}, '', slug);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : (
        <>
      <Hero
        totalCount={categoryCounts.all ?? opportunities.length}
        deadlines14Count={
          opportunities.filter((o) => {
            const d = getDaysRemaining(o.scannedDeadline || o.deadline);
            return d !== null && d >= 0 && d <= 14;
          }).length
        }
        selectedCategory={selectedCategory}
        setSelectedCategory={selectCategory}
        selectedGrade={selectedGrade}
        onSelectGrade={rememberGrade}
        onOpenChecker={() => {
          setIsEligibilityRoute(true);
          window.history.pushState({}, '', '/eligibility/');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        categoryCounts={categoryCounts}
        spotlightItems={spotlightItems}
        onSelectOpportunity={openOpportunity}
      />

      {(() => {
        const profile = loadSavedProfile();
        const activeCls =
          selectedGrade !== 'all' ? Number(selectedGrade) : profile?.cls ? Number(profile.cls) : null;
        const forClass = (item) => {
          if (!activeCls) return true;
          const grades = Array.isArray(item.eligibleGrades) ? item.eligibleGrades : [];
          return grades.includes(activeCls);
        };

        const freshItems = lastVisitMs
          ? opportunities.filter((o) => {
              const ts = o.addedAt || (o.lastScannedAt ? Date.parse(o.lastScannedAt) : 0);
              return ts > lastVisitMs && forClass(o);
            })
          : [];

        const closingWeek = opportunities
          .map((o) => ({ item: o, days: getDaysRemaining(o.scannedDeadline || o.deadline) }))
          .filter(({ item, days }) => days !== null && days >= 0 && days <= 7 && forClass(item))
          .sort((a, b) => a.days - b.days);

        const nextDeadline =
          freshItems.length === 0 && (lastVisitMs > 0 || activeCls)
            ? opportunities
                .map((o) => ({ item: o, days: getDaysRemaining(o.scannedDeadline || o.deadline) }))
                .filter(({ item, days }) => days !== null && days >= 0 && forClass(item))
                .sort((a, b) => a.days - b.days)[0]
            : null;

        if (freshItems.length === 0 && !nextDeadline && closingWeek.length === 0) return null;

        const sinceDay = lastVisitMs
          ? new Date(lastVisitMs).toLocaleDateString('en-IN', { weekday: 'long' })
          : '';

        return (
          <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-6 pt-5 space-y-4">
            {freshItems.length > 0 ? (
              <a
                href="#explore-section"
                className="flex items-center justify-between gap-3 rounded-2xl border border-myark/25 bg-myark-light/60 px-4 py-3 text-sm font-semibold text-myark-dark hover:bg-myark-light transition-colors"
              >
                <span>
                  {freshItems.length} new{activeCls ? ` for Class ${activeCls}` : ''} since {sinceDay}
                </span>
                <span className="text-xs underline shrink-0">View</span>
              </a>
            ) : nextDeadline ? (
              <button
                type="button"
                onClick={() => openOpportunity(nextDeadline.item)}
                className="w-full text-left flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-ink hover:border-myark/40 transition-colors cursor-pointer"
              >
                <span>
                  Next deadline{activeCls ? ` for Class ${activeCls}` : ''}:{' '}
                  <strong>{nextDeadline.item.shortTitle || nextDeadline.item.title}</strong>{' '}
                  {nextDeadline.days === 0
                    ? 'closes today'
                    : `closes in ${nextDeadline.days} ${nextDeadline.days === 1 ? 'day' : 'days'}`}
                </span>
                <span className="text-xs font-semibold text-myark shrink-0">Open</span>
              </button>
            ) : null}

            {closingWeek.length > 0 && (
              <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-900">
                    Closing this week{activeCls ? ` · Class ${activeCls}` : ''}
                  </span>
                  <span className="text-xs text-amber-800">{closingWeek.length} open</span>
                </div>
                <div className="flex gap-2.5 overflow-x-auto scrollbar-none pb-1">
                  {closingWeek.slice(0, 6).map(({ item, days }) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openOpportunity(item)}
                      className="shrink-0 rounded-xl border border-amber-200 bg-white px-3.5 py-2 text-left hover:border-amber-400 transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-bold text-ink line-clamp-1 max-w-[200px]">
                        {item.shortTitle || item.title}
                      </div>
                      <div className="text-[11px] font-semibold text-rose-700 mt-0.5">
                        {days === 0 ? 'Closes today' : `${days} ${days === 1 ? 'day' : 'days'} left`}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      <section id="explore-section" className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 pt-6 pb-24 lg:pb-12">
        <div className="mb-5 lg:hidden">
          <ChildClassBar
            selectedGrade={selectedGrade}
            setSelectedGrade={rememberGrade}
            compact={selectedGrade !== 'all'}
          />
        </div>

        <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-ink/10 pb-4">
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
            {[
              { id: 'closing', label: 'Closing soon' },
              { id: 'all', label: 'For my class' },
              { id: 'govt', label: 'Government', desktopOnly: true },
              { id: 'scholarships', label: 'Scholarships' },
              ...(discoveries.length > 0
                ? [{ id: 'fresh', label: 'Newly found' }]
                : []),
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveSegment(tab.id)}
                className={`px-3 py-2 text-[15px] font-medium whitespace-nowrap cursor-pointer transition-colors duration-150 relative ${
                  tab.desktopOnly ? 'hidden sm:inline-flex' : ''
                } ${
                  activeSegment === tab.id
                    ? 'text-ink font-semibold'
                    : 'text-[#334155] hover:text-ink'
                }`}
              >
                {tab.label}
                <span
                  className={`absolute left-3 right-3 -bottom-[17px] h-0.5 bg-myark rounded-full transition-transform duration-200 origin-left ${
                    activeSegment === tab.id ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            ))}
          </div>

          <button
            onClick={() => setHideClosed((v) => !v)}
            className="text-xs font-semibold text-ink/45 hover:text-ink px-2 py-2 cursor-pointer shrink-0"
          >
            {hideClosed ? 'Show closed cycles' : 'Hide closed cycles'}
          </button>
        </div>

        {/* 2-Column Responsive Layout (switches to list + 440px detail pane on desktop when a listing is open) */}
        <div
          className={
            activeOpportunity
              ? 'grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_440px] gap-6 items-start'
              : 'grid grid-cols-1 lg:grid-cols-4 gap-6 items-start'
          }
        >
          {!activeOpportunity && (
            <aside className="hidden lg:block lg:col-span-1 lg:sticky lg:top-20 space-y-4">
              <ChildClassBar
                selectedGrade={selectedGrade}
                setSelectedGrade={rememberGrade}
                compact={selectedGrade !== 'all'}
              />
              <FilterSidebar
                categories={categoriesMeta}
                selectedCategory={selectedCategory}
                setSelectedCategory={selectCategory}
                selectedFee={selectedFee}
                setSelectedFee={setSelectedFee}
                selectedMode={selectedMode}
                setSelectedMode={setSelectedMode}
                selectedOrganizer={selectedOrganizer}
                setSelectedOrganizer={setSelectedOrganizer}
                categoryCounts={categoryCounts}
                onResetFilters={handleResetFilters}
                hasActiveFilters={hasActiveFilters}
              />
            </aside>
          )}

          <main className={`${activeOpportunity ? '' : 'lg:col-span-3'} space-y-4`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-display text-xl font-semibold text-ink tracking-tight">
                  {filteredOpportunities.length}{' '}
                  {filteredOpportunities.length === 1 ? 'opportunity' : 'opportunities'}
                </p>
                {(selectedGrade !== 'all' || selectedCategory !== 'all') && (
                  <p className="text-sm text-ink/45 mt-0.5">
                    {selectedGrade !== 'all' ? `Class ${selectedGrade}` : ''}
                    {selectedGrade !== 'all' && selectedCategory !== 'all' ? ' · ' : ''}
                    {selectedCategory !== 'all'
                      ? categoriesMeta[selectedCategory]?.name.split('&')[0]
                      : ''}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsMobileFilterOpen(true)}
                  className="lg:hidden flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/80 border border-ink/10 text-ink text-xs font-semibold cursor-pointer"
                >
                  <Filter className="w-3.5 h-3.5 text-myark" />
                  <span>Filters</span>
                  {activeFiltersCount > 0 && (
                    <span className="min-w-4 h-4 px-1 rounded-md bg-myark text-white text-[10px] font-bold inline-flex items-center justify-center">
                      {activeFiltersCount}
                    </span>
                  )}
                </button>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-ink/10 bg-white/80 text-xs font-semibold text-ink/70 focus:outline-none focus:border-myark/40 cursor-pointer"
                >
                  <option value="open">Open first</option>
                  <option value="featured">Recommended</option>
                  <option value="popular">Most watched</option>
                  <option value="deadline">By deadline</option>
                  <option value="title">A to Z</option>
                </select>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2">
                {searchQuery.trim() !== '' && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 border border-ink/10 text-xs font-medium text-ink/70 cursor-pointer"
                  >
                    <span>“{searchQuery}”</span>
                    <X className="w-3 h-3 text-ink/35" />
                  </button>
                )}
                {activeSegment !== 'all' && (
                  <button
                    onClick={() => setActiveSegment('all')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-myark-light text-xs font-medium text-myark cursor-pointer"
                  >
                    <span>{activeSegment}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {selectedGrade !== 'all' && (
                  <button
                    onClick={() => rememberGrade('all')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-myark-light text-xs font-medium text-myark cursor-pointer"
                  >
                    <span>Class {selectedGrade}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {selectedInterests.length > 0 && (
                  <button
                    onClick={() => setSelectedInterests([])}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-myark-light text-xs font-medium text-myark cursor-pointer"
                  >
                    <span>{selectedInterests.length} interests</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {selectedCategory !== 'all' && (
                  <button
                    onClick={() => selectCategory('all')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-myark-light text-xs font-medium text-myark cursor-pointer"
                  >
                    <span>{categoriesMeta[selectedCategory]?.name.split('&')[0]}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {selectedFee !== 'all' && (
                  <button
                    onClick={() => setSelectedFee('all')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 border border-ink/10 text-xs font-medium text-ink/70 cursor-pointer"
                  >
                    <span>Fee: {selectedFee}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {selectedMode !== 'all' && (
                  <button
                    onClick={() => setSelectedMode('all')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 border border-ink/10 text-xs font-medium text-ink/70 cursor-pointer"
                  >
                    <span>{selectedMode}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {selectedOrganizer !== 'all' && (
                  <button
                    onClick={() => setSelectedOrganizer('all')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 border border-ink/10 text-xs font-medium text-ink/70 cursor-pointer"
                  >
                    <span>{selectedOrganizer}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                <button
                  onClick={handleResetFilters}
                  className="text-xs font-semibold text-ink/40 hover:text-ink px-2 py-1 cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}

            {selectedCategory === 'all' &&
              !searchQuery.trim() &&
              activeSegment === 'all' &&
              spotlightItems.length > 0 && (
                <div className="p-4 rounded-2xl bg-white border border-ink/8 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-ink/55">
                      Handpicked for {selectedGrade !== 'all' ? `Class ${selectedGrade}` : 'Students & Parents'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveSegment('closing')}
                      className="text-xs font-semibold text-myark hover:underline cursor-pointer"
                    >
                      See closing soon
                    </button>
                  </div>
                  <div className="flex sm:grid sm:grid-cols-3 gap-2.5 overflow-x-auto scrollbar-none pb-0.5">
                    {spotlightItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openOpportunity(item)}
                        className="shrink-0 w-[220px] sm:w-auto text-left p-3 rounded-xl bg-surface border border-ink/8 hover:border-myark/40 transition-colors cursor-pointer space-y-1"
                      >
                        <div className="text-xs font-bold text-ink line-clamp-1">
                          {item.shortTitle || item.title}
                        </div>
                        <div className="text-[11px] text-ink/55 truncate">
                          {item.gradeRange} · {item.deadline}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

            {filteredOpportunities.length === 0 ? (
              <div className="py-16 text-center max-w-sm mx-auto space-y-3">
                <h3 className="font-display text-xl font-semibold text-ink">
                  Nothing matches this view
                </h3>
                <p className="text-sm text-ink/50 leading-relaxed">
                  Clear a filter or pick All classes. Many school cycles reopen each year.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-4 py-2.5 bg-ink hover:bg-ink/90 text-white rounded-2xl text-sm font-semibold transition-colors cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredOpportunities.map((item) => (
                  <OpportunityCard
                    key={item.id}
                    item={item}
                    isBookmarked={bookmarkedIds.includes(item.id)}
                    onToggleBookmark={toggleBookmark}
                    onSelect={openOpportunity}
                  />
                ))}
              </div>
            )}
          </main>

          {activeOpportunity && (
            <aside className="hidden lg:block">
              <OpportunityModal
                item={activeOpportunity}
                onClose={closeOpportunity}
                isBookmarked={bookmarkedIds.includes(activeOpportunity.id)}
                onToggleBookmark={toggleBookmark}
                inlinePane
              />
            </aside>
          )}

        </div>

      </section>
        </>
      )}

      {!activeOpportunity && (
        <div
          id="bottom-bar"
          className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-slate-200 bg-white px-3 pt-2 pb-[calc(env(safe-area-inset-bottom)+8px)] lg:hidden"
        >
          <button
            type="button"
            onClick={() => setIsMobileFilterOpen(true)}
            className="h-12 flex-1 rounded-xl border border-slate-300 bg-white text-[15px] font-semibold text-ink active:scale-[.97] transition-transform duration-75 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Filter className="w-4 h-4 text-myark" />
            <span>Filters</span>
            {activeFiltersCount > 0 && (
              <span className="min-w-5 h-5 px-1.5 rounded-lg bg-myark text-white text-[11px] font-bold inline-flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </button>

          {showStickyWa && (
            <div className="flex flex-[1.4] items-stretch gap-1">
              <a
                href="https://whatsapp.com/channel/0029VbBdZ5O545uvzvZf5V1A?utm_source=getmyark&utm_medium=sticky_bar"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (window.clarity) window.clarity('event', 'wa_click_sticky');
                  dismissStickyWa(true);
                }}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#0B7A6C] px-3 text-[15px] font-semibold text-white active:scale-[.97] transition-transform duration-75"
              >
                Follow on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => dismissStickyWa(false)}
                aria-label="Hide WhatsApp bar"
                className="h-12 w-9 shrink-0 rounded-xl border border-slate-200 text-slate-400 hover:text-slate-700 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Mobile Bottom-Sheet Filter Drawer */}
      <MobileFilterDrawer
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        categories={categoriesMeta}
        selectedCategory={selectedCategory}
        setSelectedCategory={selectCategory}
        selectedGrade={selectedGrade}
        setSelectedGrade={rememberGrade}
        selectedFee={selectedFee}
        setSelectedFee={setSelectedFee}
        selectedMode={selectedMode}
        setSelectedMode={setSelectedMode}
        selectedOrganizer={selectedOrganizer}
        setSelectedOrganizer={setSelectedOrganizer}
        categoryCounts={categoryCounts}
        onResetFilters={handleResetFilters}
        totalResults={filteredOpportunities.length}
      />

      {/* Mobile/Tablet Bottom-Sheet Opportunity Modal */}
      {activeOpportunity && (
        <div className="lg:hidden">
          <OpportunityModal
            item={activeOpportunity}
            onClose={closeOpportunity}
            isBookmarked={bookmarkedIds.includes(activeOpportunity.id)}
            onToggleBookmark={toggleBookmark}
          />
        </div>
      )}

      <WhatsAppNudgeStrip
        visible={nudgeOpen && !activeOpportunity && !isMobileFilterOpen}
        savedClass={selectedGrade !== 'all' ? selectedGrade : loadSavedProfile()?.cls || null}
        onClose={() => setNudgeOpen(false)}
      />

      {isCheckerOpen && (
        <EligibilityCheckerModal
          onClose={() => setIsCheckerOpen(false)}
          onApplyFilters={handleApplyWizardFilters}
          totalOpportunities={opportunities}
        />
      )}

      {isWhatsAppOpen && (
        <WhatsAppAlertModal
          onClose={() => setIsWhatsAppOpen(false)}
        />
      )}

      {isWellnessOpen && (
        <WellnessModal
          onClose={() => setIsWellnessOpen(false)}
          onExploreSports={() => {
            selectCategory('sports_wellness');
            const el = document.getElementById('explore-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />
      )}

      {isSubmitOpen && (
        <SubmitOpportunityModal
          onClose={() => setIsSubmitOpen(false)}
          onSubmitNewOpportunity={handleAddNewOpportunity}
          categories={categoriesMeta}
        />
      )}

      <BookmarksDrawer
        isOpen={isBookmarksOpen}
        onClose={() => setIsBookmarksOpen(false)}
        bookmarkedItems={bookmarkedItems}
        onRemoveBookmark={toggleBookmark}
        onClearAll={clearAllBookmarks}
        onSelect={openOpportunity}
        onOpenWellness={() => setIsWellnessOpen(true)}
      />

      {/* Footer */}
      <Footer
        onSelectCategory={(cat) => {
          setIsAboutRoute(false);
          selectCategory(cat);
          const el = document.getElementById('explore-section');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenWhatsApp={() => setIsWhatsAppOpen(true)}
        onOpenWellness={() => setIsWellnessOpen(true)}
        onOpenAbout={openAbout}
        onOpenAdmin={openAdmin}
      />

      {bookmarkToast && (
        <div className="fixed bottom-20 lg:bottom-5 left-4 right-4 sm:left-auto sm:right-5 z-50 bg-ink text-white px-4 py-2.5 rounded-2xl shadow-lg flex items-center justify-between sm:justify-start gap-3 text-xs font-semibold animate-fade-in">
          <span>{bookmarkToast.text}</span>
          {bookmarkToast.action && (
            <button
              type="button"
              onClick={() => {
                setBookmarkToast(null);
                setIsBookmarksOpen(true);
              }}
              className="text-myark-subtle hover:text-white underline underline-offset-2 cursor-pointer"
            >
              View shortlist
            </button>
          )}
        </div>
      )}

    </div>
  );
}
