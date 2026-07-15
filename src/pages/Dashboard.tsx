import {
  ArrowUpRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Target,
  Trophy,
  XCircle,
} from "lucide-react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Area,
  AreaChart,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { Card, Empty } from "../components/ui";
import { useAppStore } from "../store/useAppStore";
export default function Dashboard() {
  const { applications, interviews, tasks, activities, loading } =
    useAppStore();
  const a = applications.filter((x) => !x.archived);
  if (loading)
    return (
      <div className="animate-pulse space-y-5">
        <div className="h-10 w-64 rounded bg-slate-200" />
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((x) => (
            <div key={x} className="h-28 rounded-2xl bg-slate-200" />
          ))}
        </div>
      </div>
    );
  const active = a.filter(
    (x) => !["Accepted", "Rejected", "Withdrawn"].includes(x.status),
  ).length;
  const interviewed = a.filter((x) =>
    [
      "Interview",
      "Technical Interview",
      "Final Interview",
      "Offer",
      "Accepted",
    ].includes(x.status),
  ).length;
  const offers = a.filter((x) =>
    ["Offer", "Accepted"].includes(x.status),
  ).length;
  const responded = a.filter(
    (x) => !["Saved", "Applied"].includes(x.status),
  ).length;
  const stats = [
    ["Total applications", a.length, Briefcase],
    ["Active", active, Target],
    ["Interviews", interviewed, Calendar],
    ["Offers", offers, Trophy],
    ["Rejections", a.filter((x) => x.status === "Rejected").length, XCircle],
    [
      "Response rate",
      a.length ? Math.round((responded / a.length) * 100) + "%" : "0%",
      ArrowUpRight,
    ],
    [
      "Interview conversion",
      a.length ? Math.round((interviewed / a.length) * 100) + "%" : "0%",
      CheckCircle2,
    ],
    [
      "Offer conversion",
      a.length ? Math.round((offers / a.length) * 100) + "%" : "0%",
      Trophy,
    ],
  ] as const;
  const byStatus = Object.entries(
    a.reduce<Record<string, number>>(
      (m, x) => ((m[x.status] = (m[x.status] || 0) + 1), m),
      {},
    ),
  ).map(([name, value]) => ({ name, value }));
  const dates = [...a]
    .sort((x, y) => x.applicationDate.localeCompare(y.applicationDate))
    .map((x, i) => ({ date: x.applicationDate.slice(5), applications: i + 1 }));
  const upcoming = interviews
    .filter((x) => new Date(x.date) >= new Date(new Date().toDateString()))
    .sort((x, y) => x.date.localeCompare(y.date))
    .slice(0, 4);
  const todo = tasks
    .filter((x) => !x.completed)
    .sort((x, y) => x.dueDate.localeCompare(y.dueDate))
    .slice(0, 4);
  return (
    <>
      <div className="mb-7">
        <p className="text-sm font-semibold text-indigo-600">OVERVIEW</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">
          Your job search, at a glance
        </h1>
        <p className="mt-2 text-slate-500">
          Track momentum, stay on top of interviews, and keep every opportunity
          moving.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([label, value, Icon]) => (
          <Card key={label} className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">{label}</p>
                <p className="mt-2 text-3xl font-bold">{value}</p>
              </div>
              <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600 dark:bg-indigo-950">
                <Icon size={19} />
              </div>
            </div>
          </Card>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-semibold">Application momentum</h2>
          <p className="text-sm text-slate-500">
            Cumulative applications over time
          </p>
          <div className="mt-5 h-64">
            {dates.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dates}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="date" fontSize={12} />
                  <YAxis allowDecimals={false} fontSize={12} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="applications"
                    stroke="currentColor"
                    fill="currentColor"
                    fillOpacity={0.08}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <Empty
                title="No data yet"
                body="Add applications to see your momentum."
              />
            )}
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold">Applications by status</h2>
          <p className="text-sm text-slate-500">
            Where your opportunities stand
          </p>
          <div className="mt-5 h-64">
            {byStatus.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={byStatus}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={85}
                  >
                    {byStatus.map((_, i) => (
                      <Cell key={i} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <Empty
                title="Nothing to chart"
                body="Your pipeline distribution will appear here."
              />
            )}
          </div>
        </Card>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-5">
          <h2 className="font-semibold">Upcoming interviews</h2>
          <div className="mt-4 space-y-3">
            {upcoming.length ? (
              upcoming.map((x) => (
                <div
                  key={x.id}
                  className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800"
                >
                  <b className="text-sm">{x.type}</b>
                  <p className="mt-1 text-xs text-slate-500">
                    {x.date} · {x.time}
                  </p>
                </div>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-slate-500">
                No upcoming interviews
              </p>
            )}
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold">Upcoming tasks</h2>
          <div className="mt-4 space-y-3">
            {todo.length ? (
              todo.map((x) => (
                <div
                  key={x.id}
                  className="flex gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800"
                >
                  <CheckCircle2 size={18} className="mt-0.5 text-slate-400" />
                  <div>
                    <b className="text-sm">{x.title}</b>
                    <p className="text-xs text-slate-500">Due {x.dueDate}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-slate-500">
                No open tasks
              </p>
            )}
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold">Recent activity</h2>
          <div className="mt-4 space-y-4">
            {activities.slice(0, 5).map((x) => (
              <div key={x.id} className="border-l-2 border-indigo-200 pl-3">
                <p className="text-sm">{x.message}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {new Date(x.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
