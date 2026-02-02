"use client";

import { useState } from "react";
import WeeklyGrid from "@/components/schedule/WeeklyGrid";
import { format, startOfWeek, addWeeks, subWeeks } from "date-fns";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import JobForm from "@/components/forms/JobForm";

export default function DashboardPage() {
    const [currentWeekStart, setCurrentWeekStart] = useState(
        startOfWeek(new Date(), { weekStartsOn: 1 }) // Monday start
    );
    const [isNewJobOpen, setIsNewJobOpen] = useState(false);

    const nextWeek = () => setCurrentWeekStart((prev: Date) => addWeeks(prev, 1));
    const prevWeek = () => setCurrentWeekStart((prev: Date) => subWeeks(prev, 1));

    return (
        <div className="p-4 md:p-6 h-full flex flex-col">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Weekly Schedule</h1>
                    <p className="text-gray-500">
                        {format(currentWeekStart, "MMMM d, yyyy")} - {format(addWeeks(currentWeekStart, 1), "MMM d")}
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center bg-white rounded-lg shadow-sm border border-gray-200">
                        <button onClick={prevWeek} className="p-2 hover:bg-gray-50 text-gray-600 border-r border-gray-200">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button onClick={() => setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))} className="px-4 py-2 text-sm font-medium hover:bg-gray-50 text-gray-700">
                            Today
                        </button>
                        <button onClick={nextWeek} className="p-2 hover:bg-gray-50 text-gray-600 border-l border-gray-200">
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>

                    <button
                        onClick={() => setIsNewJobOpen(true)}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-lg shadow-sm hover:bg-indigo-700 transition font-medium"
                    >
                        <Plus className="w-4 h-4" />
                        New Job
                    </button>
                </div>
            </div>

            <div className="flex-1 min-h-[600px] bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <WeeklyGrid startDate={currentWeekStart} />
            </div>

            <Modal isOpen={isNewJobOpen} onClose={() => setIsNewJobOpen(false)} title="New Job">
                <JobForm onSuccess={() => setIsNewJobOpen(false)} />
            </Modal>
        </div>
    );
}
