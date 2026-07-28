"use client";

import React, { useMemo, useState } from "react";
import { Download } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import { useAppData } from "@/lib/store";
import { useToast } from "@/components/ui/toast";
import { PageHeader, Card, StatCard } from "@/components/ui/layout-bits";
import { Button } from "@/components/ui/button";
import { FilterBar, FilterDropdown } from "@/components/ui/filter-bar";
import { approvalRate, projectStats, innovatorParticipation } from "@/lib/selectors";
import { formatPercent } from "@/lib/utils";

const TONE_HEX: Record<string, string> = {
  neutral: "#6b7280",
  info: "#2c6e9e",
  warning: "#b8791a",
  success: "#1f7a5c",
  danger: "#b23a3a",
};

export default function ReportsPage() {
  const { ideas, categories, strategicGoals, projects, users, decisions } = useAppData();
  const { show } = useToast();
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filteredIdeas = useMemo(
    () => ideas.filter((i) => (categoryFilter ? i.categoryId === categoryFilter : true)).filter((i) => (statusFilter ? i.status === statusFilter : true)),
    [ideas, categoryFilter, statusFilter]
  );

  const byCategory = categories.map((c) => ({
    name: c.name,
    value: filteredIdeas.filter((i) => i.categoryId === c.id).length,
  }));

  const byGoal = strategicGoals.map((g) => ({
    name: g.name,
    value: filteredIdeas.filter((i) => i.strategicGoalIds.includes(g.id)).length,
  }));

  const decisionOutcomes = [
    { name: "اعتماد", value: decisions.filter((d) => d.decisionType === "APPROVE").length, tone: "success" },
    { name: "إعادة للمراجعة", value: decisions.filter((d) => d.decisionType === "RETURN_FOR_REVIEW").length, tone: "warning" },
    { name: "تأجيل", value: decisions.filter((d) => d.decisionType === "DEFER").length, tone: "neutral" },
    { name: "عدم متابعة", value: decisions.filter((d) => d.decisionType === "NOT_PURSUE").length, tone: "danger" },
  ];

  // Simple synthetic monthly volume trend derived from submission dates
  const volumeTrend = useMemo(() => {
    const buckets = new Map<string, number>();
    ideas.forEach((i) => {
      const d = new Date(i.submittedAt);
      const key = `${d.getMonth() + 1}/${d.getFullYear()}`;
      buckets.set(key, (buckets.get(key) ?? 0) + 1);
    });
    return Array.from(buckets.entries())
      .map(([month, count]) => ({ month, count }))
      .slice(-6);
  }, [ideas]);

  const pStats = projectStats(projects);
  const projectStatusDist = [
    { name: "قيد التنفيذ", value: pStats.active, tone: "success" },
    { name: "متوقفة/معلَّقة", value: pStats.onHold, tone: "warning" },
    { name: "مكتملة/مؤرشفة", value: pStats.completed, tone: "neutral" },
  ];

  return (
    <div>
      <PageHeader
        title="التقارير والمؤشرات"
        description="مؤشرات أداء منظومة الابتكار داخل الجهة، قابلة للتصفية والتصدير."
        breadcrumbs={[{ label: "لوحة التحكم", href: "/org/dashboard" }, { label: "التقارير والمؤشرات" }]}
        actions={
          <Button
            variant="outline"
            icon={<Download size={15} />}
            onClick={() => show("تم تجهيز التقرير للتنزيل (محاكاة)", "info")}
          >
            تصدير التقرير
          </Button>
        }
      />

      <div className="mb-5">
        <FilterBar>
          <FilterDropdown label="التصنيف" value={categoryFilter} onChange={setCategoryFilter} options={categories.map((c) => ({ value: c.id, label: c.name }))} />
          <FilterDropdown
            label="الحالة"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "APPROVED", label: "معتمدة" },
              { value: "PENDING_DECISION", label: "بانتظار القرار" },
              { value: "DEFERRED", label: "مؤجَّلة" },
              { value: "NOT_PURSUED", label: "غير متابَعة" },
            ]}
          />
        </FilterBar>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="إجمالي الأفكار" value={filteredIdeas.length} />
        <StatCard label="نسبة الاعتماد" value={formatPercent(approvalRate(filteredIdeas))} tone="beacon" />
        <StatCard label="مشاريع منفَّذة" value={pStats.total} tone="primary" />
        <StatCard label="مشاركة المبتكرين" value={formatPercent(innovatorParticipation(users))} tone="info" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-display text-base font-bold text-[var(--color-ink)]">حجم الأفكار المقدَّمة شهريًا</h2>
          <div style={{ width: "100%", height: 240 }}>
            <ResponsiveContainer>
              <LineChart data={volumeTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e3e0d4" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#e3a639" strokeWidth={2.5} dot={{ r: 3 }} name="عدد الأفكار" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-display text-base font-bold text-[var(--color-ink)]">الأفكار حسب التصنيف</h2>
          <div style={{ width: "100%", height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={byCategory} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e3e0d4" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#0e3b36" radius={[0, 6, 6, 0]} name="عدد الأفكار" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-display text-base font-bold text-[var(--color-ink)]">الأفكار حسب الهدف الاستراتيجي</h2>
          <div style={{ width: "100%", height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={byGoal} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e3e0d4" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-15} textAnchor="end" height={60} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#175951" radius={[6, 6, 0, 0]} name="عدد الأفكار" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-display text-base font-bold text-[var(--color-ink)]">نتائج القرارات</h2>
          <div className="flex items-center gap-6">
            <div style={{ width: 180, height: 180 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={decisionOutcomes} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={2}>
                    {decisionOutcomes.map((entry, i) => (
                      <Cell key={i} fill={TONE_HEX[entry.tone]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              {decisionOutcomes.map((o) => (
                <div key={o.name} className="flex items-center gap-2 text-xs">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: TONE_HEX[o.tone] }} />
                  <span className="text-[var(--color-ink-soft)]">{o.name}</span>
                  <span className="font-mono-num font-semibold text-[var(--color-ink)]">{o.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="mb-4 font-display text-base font-bold text-[var(--color-ink)]">توزيع حالة المشاريع</h2>
          <div className="grid grid-cols-3 gap-3">
            {projectStatusDist.map((s) => (
              <div key={s.name} className="rounded-xl border border-[var(--color-border-soft)] p-4 text-center">
                <p className="font-mono-num text-3xl font-bold" style={{ color: TONE_HEX[s.tone] }}>
                  {s.value}
                </p>
                <p className="mt-1 text-xs text-[var(--color-ink-soft)]">{s.name}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
