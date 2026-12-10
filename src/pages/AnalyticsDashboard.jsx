import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
    Package,
    Truck,
    AlertTriangle,
    CheckCircle2,
    Scale,
    TrendingUp,
    RefreshCw,
    CalendarDays,
} from "lucide-react";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    PieChart,
    Pie,
    Cell,
    AreaChart,
    Area,
    ComposedChart,
    Line,
} from "recharts";
import apis from "../apis";
import StatsCard from "../components/StatsCard";

const STATUS_COLOR = {
    draft: "#a78bfa",
    pending: "#fbbf24",
    booked: "#6366f1",
    "pickup-scheduled": "#38bdf8",
    "picked-up": "#22d3ee",
    "in-progress": "#3b82f6",
    "in-transit": "#8b5cf6",
    "at-destination": "#e879f9",
    "out-for-delivery": "#fb923c",
    delivered: "#34d399",
    completed: "#10b981",
    "on-hold": "#facc15",
    exception: "#f87171",
    cancelled: "#fb7185",
};

const DIR_COLOR = { import: "#3b82f6", export: "#f97316", transit: "#14b8a6" };
const MODE_COLOR = { air: "#8b5cf6", sea: "#06b6d4", road: "#f59e0b" };
const PIE_COLORS = ["#3b82f6", "#f97316", "#10b981", "#eab308", "#ef4444", "#8b5cf6", "#06b6d4"];

const card = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";
const tip = {
    backgroundColor: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: 12,
    fontSize: 12,
};

const fmt = (n) =>
    n == null || Number.isNaN(Number(n)) ? "—" : Number(n).toLocaleString("en-PK");

// function Kpi({ title, value, hint, icon, color }) {
//     return (
//         <div className={`${card} relative overflow-hidden`}>
//             <div className="absolute inset-x-0 top-0 h-1" style={{ background: color }} />
//             <div className="flex items-start justify-between gap-3 pt-1">
//                 <div>
//                     <p className="text-sm font-medium text-slate-500">{title}</p>
//                     <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
//                     {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
//                 </div>
//                 <span className="rounded-xl p-2.5 text-white" style={{ background: color }}>
//                     {icon}
//                 </span>
//             </div>
//         </div>
//     );
// }

function Panel({ title, subtitle, children, className = "" }) {
    return (
        <div className={`${card} ${className}`}>
            <div className="mb-4">
                <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
                {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
            </div>
            {children}
        </div>
    );
}

export default function AnalyticsDashboard() {
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const [direction, setDirection] = useState("all");
    const [mode, setMode] = useState("all");
    const [data, setData] = useState(null);

    const { mutate: load, isPending: loading } = useMutation({
        mutationFn: () =>
            apis.getAnalyticsOverview({
                ...(from && { from }),
                ...(to && { to }),
                ...(direction !== "all" && { shipmentDirection: direction }),
                ...(mode !== "all" && { modeOfTransport: mode }),
            }),
        onSuccess: (res) => setData(res?.data?.data ?? res?.data ?? null),
        onError: () => toast.error("Unable to load analytics"),
    });

    useEffect(() => {
        load();
    }, [from, to, direction, mode]);

    const k = data?.kpis;
    const pipeline = data?.pipeline || [];
    const byDirection = data?.byDirection || [];
    const byTransport = data?.byTransport || [];
    const byTemperature = data?.byTemperature || [];
    const trend = data?.trend || [];
    const topRoutes = data?.topRoutes || [];
    const statusByDirection = data?.statusByDirection || [];

    return (
        <div className="min-h-full space-y-6 text-slate-800">
            {/* Header + GLOBAL filters */}
            <header className="space-y-4">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
                        <TrendingUp size={16} /> Operations <span className="text-slate-300">/</span>{" "}
                        <span className="text-slate-700">Executive / Analytics</span>
                    </div>
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                        Shipment Analytics
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-500">
                        Shipment volume, pipeline health, trade direction, transport mode, and service
                        reliability.<br />Filtered once for the whole board.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                    <CalendarDays size={16} className="text-slate-400" />
                    <input
                        type="date"
                        value={from}
                        onChange={(e) => setFrom(e.target.value)}
                        className="h-9 rounded-lg border border-slate-200 px-2 text-sm"
                    />
                    <span className="text-slate-300">to</span>
                    <input
                        type="date"
                        value={to}
                        onChange={(e) => setTo(e.target.value)}
                        className="h-9 rounded-lg border border-slate-200 px-2 text-sm"
                    />

                    <select
                        value={direction}
                        onChange={(e) => setDirection(e.target.value)}
                        className="h-9 rounded-lg border border-slate-200 px-2 text-sm font-medium"
                    >
                        <option value="all">All directions</option>
                        <option value="import">Import</option>
                        <option value="export">Export</option>
                        {/* <option value="transit">Transit</option> */}
                    </select>

                    <select
                        value={mode}
                        onChange={(e) => setMode(e.target.value)}
                        className="h-9 rounded-lg border border-slate-200 px-2 text-sm font-medium"
                    >
                        <option value="all">All modes</option>
                        <option value="air">Air</option>
                        <option value="sea">Sea</option>
                        <option value="road">Road</option>
                    </select>

                    {(from || to || direction !== "all" || mode !== "all") && (
                        <button
                            type="button"
                            onClick={() => {
                                setFrom("");
                                setTo("");
                                setDirection("all");
                                setMode("all");
                            }}
                            className="h-9 rounded-lg px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                            Reset
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => load()}
                        disabled={loading}
                        className="ml-auto flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                        <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                        Refresh
                    </button>
                </div>
            </header>

            {/* KPI row — industry standard */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
                <StatsCard
                    title="Total shipments"
                    value={loading ? "…" : fmt(k?.totalOrders)}
                    hint="Active records in filter"
                    icon={<Package size={18} />}
                    color="#6366f1"
                />
                <StatsCard
                    title="In motion"
                    value={loading ? "…" : fmt(k?.inMotion)}
                    hint="Picked up → out for delivery"
                    icon={<Truck size={18} />}
                    color="#3b82f6"
                />
                <StatsCard
                    title="Delivered / completed"
                    value={loading ? "…" : fmt(k?.delivered)}
                    hint="Closed successfully"
                    icon={<CheckCircle2 size={18} />}
                    color="#10b981"
                />
                <StatsCard
                    title="Exceptions & holds"
                    value={loading ? "…" : fmt(k?.exceptions)}
                    hint={`${k?.exceptionRate ?? 0}% of volume`}
                    icon={<AlertTriangle size={18} />}
                    color="#f43f5e"
                />
                <StatsCard
                    title="Arrival"
                    value={loading ? "…" : `${k?.onTimeArrivalRate ?? 0}%`}
                    hint={`Departure ${k?.onTimeDepartureRate ?? 0}%`}
                    icon={<TrendingUp size={18} />}
                    color="#f59e0b"
                />
                <StatsCard
                    title="Total weight"
                    value={loading ? "…" : `${fmt(k?.totalWeight)} kg`}
                    hint={`Avg ${fmt(k?.avgWeight)} kg · ${fmt(k?.totalPieces)} pcs`}
                    icon={<Scale size={18} />}
                    color="#06b6d4"
                />
            </div>

            {/* 1. Pipeline + Direction mix */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                <Panel
                    title="Shipment pipeline"
                    subtitle="Where orders sit in the lifecycle"
                    className="xl:col-span-2"
                >
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={pipeline}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis
                                    dataKey="label"
                                    interval={0}
                                    angle={-30}
                                    textAnchor="end"
                                    height={70}
                                    tick={{ fontSize: 10 }}
                                />
                                <YAxis tick={{ fontSize: 11 }} />
                                <Tooltip contentStyle={tip} />
                                <Bar dataKey="count" name="Shipments" radius={[6, 6, 0, 0]}>
                                    {pipeline.map((e) => (
                                        <Cell key={e.status} fill={STATUS_COLOR[e.status] || "#94a3b8"} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Panel>

                <Panel title="Trade direction" subtitle="Import · Export">
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={byDirection}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius={55}
                                    outerRadius={95}
                                    paddingAngle={3}
                                >
                                    {byDirection.map((e) => (
                                        <Cell key={e.name} fill={DIR_COLOR[e.name] || "#94a3b8"} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={tip} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </Panel>
            </div>

            {/* 2. CORE: Status by direction */}
            <Panel
                title="Status by trade direction"
                subtitle="For each pipeline stage how many import vs export"
            >
                <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={statusByDirection}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis
                                dataKey="label"
                                interval={0}
                                angle={-25}
                                textAnchor="end"
                                height={70}
                                tick={{ fontSize: 10 }}
                            />
                            <YAxis tick={{ fontSize: 11 }} />
                            <Tooltip contentStyle={tip} />
                            <Legend />
                            <Bar dataKey="import" name="Import" stackId="a" fill={DIR_COLOR.import} />
                            <Bar dataKey="export" name="Export" stackId="a" fill={DIR_COLOR.export} />
                            {/* <Bar
                dataKey="transit"
                name="Transit"
                stackId="a"
                fill={DIR_COLOR.transit}
                radius={[4, 4, 0, 0]}
              /> */}
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </Panel>

            {/* 3. Volume trend + Mode */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
                <Panel
                    title="Volume over time"
                    subtitle="Daily shipments and weight"
                    className="lg:col-span-3"
                >
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <ComposedChart data={trend}>
                                <defs>
                                    <linearGradient id="vol" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
                                        <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                                <YAxis yAxisId="l" tick={{ fontSize: 11 }} />
                                <YAxis yAxisId="r" orientation="right" tick={{ fontSize: 11 }} />
                                <Tooltip contentStyle={tip} />
                                <Legend />
                                <Area
                                    yAxisId="l"
                                    type="monotone"
                                    dataKey="orders"
                                    name="Orders"
                                    stroke="#6366f1"
                                    fill="url(#vol)"
                                />
                                <Line
                                    yAxisId="r"
                                    type="monotone"
                                    dataKey="weight"
                                    name="Weight kg"
                                    stroke="#f97316"
                                    strokeWidth={2}
                                    dot={false}
                                />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>
                </Panel>

                <Panel title="Transport mode" subtitle="Air / sea / road" className="lg:col-span-2">
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={byTransport}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                <YAxis tick={{ fontSize: 11 }} />
                                <Tooltip contentStyle={tip} />
                                <Bar dataKey="value" name="Shipments" radius={[8, 8, 0, 0]}>
                                    {byTransport.map((e) => (
                                        <Cell key={e.name} fill={MODE_COLOR[e.name] || "#94a3b8"} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Panel>
            </div>

            {/* 4. Lanes + Temperature */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                <Panel title="Top trade lanes" subtitle="Origin → destination by volume" className="xl:col-span-2">
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={topRoutes} layout="vertical" margin={{ left: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis type="number" tick={{ fontSize: 11 }} />
                                <YAxis type="category" dataKey="route" width={140} tick={{ fontSize: 10 }} />
                                <Tooltip contentStyle={tip} />
                                <Bar dataKey="count" name="Shipments" fill="#6366f1" radius={[0, 6, 6, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Panel>

                <Panel title="Temperature profile" subtitle="Cold-chain vs ambient">
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={byTemperature} dataKey="value" nameKey="name" outerRadius={95}>
                                    {byTemperature.map((_, i) => (
                                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={tip} />
                                <Legend wrapperStyle={{ fontSize: 11 }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </Panel>
            </div>
        </div>
    );
}