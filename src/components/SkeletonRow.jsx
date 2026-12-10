const SkeletonRow = ({ rows = 5 }) => {
    return (
        <>
            {Array.from({ length: rows }).map((_, index) => (
                <tr
                    key={index}
                    className="animate-pulse border-b border-zinc-900"
                    aria-hidden="true"
                >
                    {/* Employee details */}
                    <td className="py-5 px-8">
                        <div className="flex items-center gap-4">
                            {/* Avatar */}
                            <div className="w-10 h-10 shrink-0 rounded-xl bg-zinc-800" />

                            <div className="space-y-2">
                                {/* Employee ID */}
                                <div className="h-5 w-16 rounded-full bg-zinc-800" />

                                {/* Employee name */}
                                <div className="h-4 w-36 rounded bg-zinc-800" />

                                {/* Email */}
                                <div className="h-3 w-48 rounded bg-zinc-800" />
                            </div>
                        </div>
                    </td>

                    {/* Department */}
                    <td className="py-5 px-6">
                        <div className="flex justify-center">
                            <div className="h-9 w-28 rounded-full bg-zinc-800" />
                        </div>
                    </td>

                    {/* Joining date */}
                    <td className="py-5 px-6">
                        <div className="flex justify-center">
                            <div className="h-4 w-24 rounded bg-zinc-800" />
                        </div>
                    </td>

                    {/* Actions */}
                    <td className="py-5 px-4">
                        <div className="flex items-center gap-2">
                            <div className="w-9 h-9 rounded-xl bg-zinc-800" />
                            <div className="w-9 h-9 rounded-xl bg-zinc-800" />
                        </div>
                    </td>
                </tr>
            ))}
        </>
    )
}

export default SkeletonRow