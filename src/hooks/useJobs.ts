"use client";

import { useState, useEffect } from "react";
import { collection, query, where, onSnapshot, orderBy, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Job } from "@/types";
import { startOfDay, endOfDay, addDays } from "date-fns";

export function useJobs(startDate: Date, days = 6) {
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Range query: from start of monday to end of saturday
        const start = startOfDay(startDate);
        const end = endOfDay(addDays(startDate, days - 1));

        // Storing dates as strings YYYY-MM-DD in Firestore for simplicity in filtering?
        // Or Timestamps? Implementation plan said YYYY-MM-DD string for 'date'.
        // Let's use string comparison for the 'date' field.

        // Note: String comparison works if format is YYYY-MM-DD.
        const startStr = start.toISOString().split("T")[0];
        const endStr = end.toISOString().split("T")[0];

        // Query jobs where date >= startStr AND date <= endStr
        const q = query(
            collection(db, "jobs"),
            where("date", ">=", startStr),
            where("date", "<=", endStr)
            // orderBy("date"), // Requires index if combined with inequality
            // orderBy("time")
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedJobs: Job[] = [];
            snapshot.forEach((doc) => {
                fetchedJobs.push({ id: doc.id, ...doc.data() } as Job);
            });
            // Client-side sort to avoid complex index requirements during prototyping
            fetchedJobs.sort((a, b) => {
                if (a.date !== b.date) return a.date.localeCompare(b.date);
                return a.time.localeCompare(b.time);
            });
            setJobs(fetchedJobs);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching jobs:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [startDate, days]);

    return { jobs, loading };
}
