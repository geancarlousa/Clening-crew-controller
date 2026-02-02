"use client";

import { Job } from "@/types";
import { cn } from "@/lib/utils";
import { Clock, MapPin, DollarSign, CheckCircle2, Car, Play, CheckSquare } from "lucide-react";
import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

export default function JobCard({ job }: { job: Job }) {
    const [loading, setLoading] = useState(false);
    const { isLeader, isAdmin } = useAuth();

    const statusColors = {
        new: "bg-blue-50 border-blue-100 text-blue-700",
        confirmed: "bg-purple-50 border-purple-100 text-purple-700",
        arriving: "bg-yellow-50 border-yellow-100 text-yellow-700",
        started: "bg-orange-50 border-orange-100 text-orange-700",
        finished: "bg-green-50 border-green-100 text-green-700",
        canceled: "bg-gray-50 border-gray-100 text-gray-400 opacity-60",
    };

    const updateStatus = async (newStatus: Job['status']) => {
        setLoading(true);
        try {
            await updateDoc(doc(db, "jobs", job.id), { status: newStatus });
            toast.success(`Status updated to ${newStatus}`);

            if (newStatus === 'arriving') {
                // Trigger SMS
                // Note: We need a phone number. For prototype, we'll send a dummy one or if we had it in job.
                // Let's assume we want to test the flow.
                fetch('/api/sms/send', {
                    method: 'POST',
                    body: JSON.stringify({
                        jobId: job.id,
                        phone: job.customerPhone || '',
                        message: `Hello ${job.customerName}, our team is arriving at ${job.customerAddress}!`
                    }),
                }).catch(err => console.error("SMS trigger failed", err));
            }

        } catch (e) {
            toast.error("Failed to update status");
        } finally {
            setLoading(false);
        }
    };

    // Simplistic Status Workflow buttons
    const renderActions = () => {
        if (!isLeader && !isAdmin) return null;

        return (
            <div className="flex gap-2 mt-3 pt-2 border-t border-black/5">
                {job.status === 'confirmed' && (
                    <button onClick={() => updateStatus('arriving')} disabled={loading} className="flex-1 text-xs py-1.5 bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200 transition font-medium flex items-center justify-center gap-1">
                        <Car className="w-3 h-3" /> Arriving
                    </button>
                )}
                {job.status === 'arriving' && (
                    <button onClick={() => updateStatus('started')} disabled={loading} className="flex-1 text-xs py-1.5 bg-orange-100 text-orange-700 rounded hover:bg-orange-200 transition font-medium flex items-center justify-center gap-1">
                        <Play className="w-3 h-3" /> Start
                    </button>
                )}
                {job.status === 'started' && (
                    <button onClick={() => updateStatus('finished')} disabled={loading} className="flex-1 text-xs py-1.5 bg-green-100 text-green-700 rounded hover:bg-green-200 transition font-medium flex items-center justify-center gap-1">
                        <CheckSquare className="w-3 h-3" /> Finish
                    </button>
                )}
                {job.status === 'new' && (isAdmin || isLeader) && (
                    <button onClick={() => updateStatus('confirmed')} disabled={loading} className="flex-1 text-xs py-1.5 bg-purple-100 text-purple-700 rounded hover:bg-purple-200 transition font-medium">
                        Confirm
                    </button>
                )}
            </div>
        );
    };

    return (
        <div className={cn("rounded-lg border p-3 shadow-sm transition-all hover:shadow-md mb-2", statusColors[job.status])}>
            <div className="flex justify-between items-start mb-1">
                <span className="font-bold text-sm flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {job.time}
                </span>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-full bg-white/50 border border-black/5">
                    {job.status}
                </span>
            </div>

            <h4 className="font-semibold text-sm line-clamp-1">{job.customerName}</h4>
            <div className="flex items-center gap-1 text-xs opacity-90 mt-0.5 line-clamp-1">
                <MapPin className="w-3 h-3" />
                {job.customerAddress}
            </div>

            <div className="flex items-center justify-between mt-2 text-xs font-medium opacity-80">
                <span className="flex items-center gap-1">
                    {job.category === 'deep' ? '🧽 Deep' : '🧹 Regular'}
                </span>
                <span className="flex items-center gap-1">
                    <DollarSign className="w-3 h-3" /> {job.price}
                </span>
            </div>

            {renderActions()}
        </div>
    );
}
