interface StatCardProps {
    icon: string;
    label: string;
    value: number | string;
    loading?: boolean;
    // percentage?: string; // Optional: can add later
}

export default function StateCard({
                                      icon = 'groups',
                                      label = 'Total Appointment',
                                      value = 0,
                                      loading = false,
                                      // percentage = '16%',
                                  }: StatCardProps) {
    // const isNegative = percentage.trim().startsWith('-');

    return (
        <div className="p-3 rounded-sm shadow-sm border bg-white w-full relative">
            {/* Icon and Label */}
            <div className="flex flex-col">
                <div className="w-8 h-8 rounded-sm border flex items-center justify-center text-gray-600 mb-2">
                    <span className="material-symbols-outlined text-2xl">{icon}</span>
                </div>

                <p className="text-[14px] text-gray-500">{label}</p>

                {/* Value or Loading Skeleton */}
                {loading ? (
                    <div className="h-6 w-20 bg-gray-200 rounded animate-pulse mt-1" />
                ) : (
                    <p className="text-xl font-bold">{value}</p>
                )}
            </div>

            {/* Future: Percentage Badge */}
            {/*
            <div className="absolute bottom-3 right-4">
                <div className={`border text-[14px] px-1 rounded-full flex items-center gap-1
                    ${isNegative ? 'border-red-500 text-red-600' : 'border-green-500 text-green-600'}`}>
                    <span className="material-symbols-outlined text-sm">
                        {isNegative ? 'arrow_downward' : 'arrow_upward'}
                    </span>
                    {percentage}
                </div>
            </div>
            */}
        </div>
    );
}
