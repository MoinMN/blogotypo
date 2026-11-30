"use client";

import DashboardSkeleton from "@components/Skeletons/AdminDashSkeleton";
import { useEffect, useMemo, useState } from "react";
import StatCard from "./StatCard";
import STAT_CARDS from "./StatCards";
import TrendChart from "./TrendChart";
import ModerationCard from "./ModerationCard";
import TopAuthors from "./TopAuthors";
import BreakdownCard from "./BreakdownCard";
import { getDashboardStats } from "@actions/admin/stats/getDashboardStat";
import { getDashboardAnalytics } from "@actions/admin/stats/getDashboardAnalytics";
import ModerationStatsCard from "./ModerationStatsCard";

const EMPTY_INSIGHTS = {
  growth: 0,
  activeAuthors: 0,
  engagementRate: 0,
  engagementLabel: "-",
};

const EMPTY_ANALYTICS = {
  monthly: [],
  daily: [],
  topAuthors: [],
  categories: [],
  roles: [],
  moderationStats: {},
};

const AdminDashboardPage = () => {
  const [userStats, setUserStats] = useState({});
  const [blogStats, setBlogStats] = useState({});
  const [insights, setInsights] = useState(EMPTY_INSIGHTS);
  const [analytics, setAnalytics] = useState(EMPTY_ANALYTICS);
  const [showSkeleton, setShowSkeleton] = useState(true);

  const fetchDashboard = async () => {
    try {
      const [statsResult, analyticsResult] = await Promise.all([
        getDashboardStats(),
        getDashboardAnalytics(),
      ]);

      if (statsResult.success) {
        setUserStats(statsResult.userStats || {});
        setBlogStats(statsResult.blogStats || {});
        setInsights(statsResult.insights || EMPTY_INSIGHTS);
      } else {
        console.error(statsResult.msg);
      }

      if (analyticsResult.success) {
        setAnalytics(analyticsResult.analytics || EMPTY_ANALYTICS);
      } else {
        console.error(analyticsResult.msg);
      }
    } catch (error) {
      console.error("Error while fetching dashboard:", error);
    } finally {
      setShowSkeleton(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const cards = useMemo(
    () => STAT_CARDS(userStats, blogStats),
    [userStats, blogStats]
  );

  if (showSkeleton) return <DashboardSkeleton />;

  return (
    <div className="flex flex-col gap-5 md:gap-7">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl border border-gray-200 dark:border-gray-100/[0.06] bg-gray-100 dark:bg-[#0f0f22] px-4 py-5 md:px-8 md:py-7">
        {/* bg glow */}
        <div className="absolute top-0 right-0 w-56 h-56 bg-indigo-300/20 dark:bg-indigo-500/10 blur-3xl rounded-full" />

        {/* grid */}
        <div
          className="
            absolute inset-0 opacity-[0.04] dark:opacity-[0.03]
            [background-image:linear-gradient(to_right,#000_1px,transparent_1px),linear-gradient(to_bottom,#000_1px,transparent_1px)]
            dark:[background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)]
            [background-size:24px_24px]
          "
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-px bg-indigo-500" />
              <span className="text-[11px] uppercase tracking-[0.2em] font-semibold text-indigo-600 dark:text-indigo-400">
                Overview
              </span>
            </div>

            <h1
              className="text-3xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 leading-tight"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Admin Dashboard
            </h1>

            <p className="mt-2 text-sm md:text-base text-gray-500 dark:text-gray-400 max-w-2xl">
              Monitor platform growth, user engagement and publishing activity
              across Blogotypo.
            </p>
          </div>

          {/* mini insights (real data) */}
          <div className="grid grid-cols-2 gap-3 md:min-w-[320px]">
            <div className="rounded-2xl border border-gray-200 dark:border-gray-100/[0.06] bg-gray-200 dark:bg-gray-100/[0.03] px-4 py-3">
              <p className="text-[10px] uppercase tracking-widest text-gray-500">
                User growth (MoM)
              </p>
              <h3
                className={`mt-1 text-xl font-bold ${insights.growth >= 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-red-600 dark:text-red-400"
                  }`}
              >
                {insights.growth > 0 ? "+" : ""}
                {insights.growth}%
              </h3>
            </div>

            <div className="rounded-2xl border border-gray-200 dark:border-gray-100/[0.06] bg-gray-200 dark:bg-gray-100/[0.03] px-4 py-3">
              <p className="text-[10px] uppercase tracking-widest text-gray-500">
                Engagement
              </p>
              <h3 className="mt-1 text-xl font-bold text-gray-900 dark:text-gray-100">
                {insights.engagementLabel}
                <span className="ml-2 text-xs font-medium text-gray-500">
                  {insights.engagementRate}%
                </span>
              </h3>
              <p className="text-[11px] text-gray-500 mt-0.5">
                {insights.activeAuthors} authors active in 30 days
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-5">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      {/* Analytics */}
      <div className="flex items-center gap-2 -mb-2">
        <div className="w-5 h-px bg-violet-500" />
        <span className="text-[11px] uppercase tracking-[0.18em] font-semibold text-violet-600 dark:text-violet-400">
          Analytics
        </span>
      </div>

      {/* Row 1: monthly trend + moderation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 md:gap-5">
        <div className="lg:col-span-2">
          <TrendChart
            title="Last 6 months"
            subtitle="New users and published blogs per month"
            data={analytics.monthly}
          />
        </div>
        <ModerationCard userStats={userStats} blogStats={blogStats} />
      </div>

      {/* Row 2: weekly trend + top authors */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 md:gap-5">
        <div className="lg:col-span-2">
          <TrendChart
            title="Last 7 days"
            subtitle="Daily signups and published blogs"
            data={analytics.daily}
          />
        </div>
        <TopAuthors authors={analytics.topAuthors} />
      </div>

      {/* Row 3: categories + roles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
        <BreakdownCard
          title="Top categories"
          subtitle="Where most blogs are published"
          items={analytics.categories}
          bar="bg-violet-500"
        />
        <BreakdownCard
          title="Users by role"
          subtitle="How accounts are split across roles"
          items={analytics.roles}
          bar="bg-emerald-500"
        />
      </div>

      {/* Row 4: moderation statistics */}
      <div className="grid grid-cols-1 gap-3 md:gap-5">
        <ModerationStatsCard
          stats={analytics.moderationStats}
        />
      </div>
    </div>
  );
};

export default AdminDashboardPage;