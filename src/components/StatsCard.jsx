const StatsCard = ({ title, value, hint, icon, color }) => {
    const card = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";

    return (
        <div className={`${card} relative overflow-hidden`}>
            <div className="absolute inset-x-0 top-0 h-1" style={{ background: color }} />
            <div className="flex items-start justify-between gap-3 pt-1">
                <div>
                    <p className="text-sm font-medium text-slate-500">{title}</p>
                    <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
                    {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
                </div>
                <span className="rounded-xl p-2.5 text-white" style={{ background: color }}>
                    {icon}
                </span>
            </div>
        </div>
    );
}

export default StatsCard