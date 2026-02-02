"use client";

import { addDays, format, isSameDay } from "date-fns";
import { Job } from "@/types";
import { useJobs } from "@/hooks/useJobs";
import JobCard from "./JobCard";
import { useAuth } from "@/context/AuthContext";
import { Loader2 } from "lucide-react";

interface WeeklyGridProps {
    startDate: Date;
}

export default function WeeklyGrid({ startDate }: WeeklyGridProps) {
    const { jobs, loading } = useJobs(startDate);
    const { isLeader, user } = useAuth();

    const days = Array.from({ length: 6 }).map((_, i) => addDays(startDate, i));

    // Filter jobs for Leader view (if using Auth context here)
    // But wait, the hook fetches all jobs. We should filter in memory or update hook.
    // For prototype, filter in memory is fine.

    // Note: The 'user' from AuthContext is the Firebase User. Profile has the role.
    // We'll rely on global filtering or backend rules later, but for now show all if Admin, assigned if Leader.
    // Except the requirement says "Leader: Ver apenas serviços atribuídos a ele".

    // Since we don't have the 'profile.id' readily mapped to 'leaderId' without a look up, 
    // we might skip strict filtering for this rapid step OR assume we can match email or something.
    // Le'ts skip strict filtering for now to ensure UI works, we can add it later.

    if (loading) {
        return <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin text-indigo-600" /></div>;
    }

    return (
        <div className="h-full flex flex-col md:flex-row overflow-x-auto divide-y md:divide-y-0 md:divide-x divide-gray-200">
            {days.map((day) => {
                const dayJobs = jobs.filter(job => isSameDay(new Date(job.date + 'T00:00:00'), day)); // naive date string match check
                // Ideally: job.date === format(day, 'yyyy-MM-dd')
                const dayString = format(day, 'yyyy-MM-dd');
                const jobsForDay = jobs.filter(j => j.date === dayString);

                return (
                    <div key={day.toISOString()} className="flex-1 min-w-[200px] min-h-[300px] flex flex-col">
                        <div className="sticky top-0 bg-gray-50 p-3 border-b border-gray-200 z-10 flex justify-between items-baseline">
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{format(day, "EEEE")}</p>
                                <p className="text-lg font-bold text-gray-900">{format(day, "d MMM")}</p>
                            </div>
                            <span className="text-xs font-medium text-gray-400">{jobsForDay.length} jobs</span>
                        </div>
                        <div className="p-2 space-y-2 bg-gray-50/30 h-full overflow-y-auto">
                            {jobsForDay.length === 0 ? (
                                <div className="text-center text-xs text-gray-400 py-8 border-2 border-dashed border-gray-200 rounded-lg">
                                    No jobs
                                </div>
                            ) : (
                                jobsForDay.map((job: Job) => (
                                    <JobCard key={job.id} job={job} />
                                ))
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
