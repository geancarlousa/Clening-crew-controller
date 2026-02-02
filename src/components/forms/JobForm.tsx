"use client";

import { useState } from "react";
import { addDoc, collection } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Job, JobCategory, JobFrequency } from "@/types";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function JobForm({ onSuccess }: { onSuccess: () => void }) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState<Partial<Job>>({
        date: new Date().toISOString().split("T")[0],
        time: "09:00",
        category: "regular",
        frequency: "weekly",
        commissionRate: 30, // Default 30%
        price: 150,
        status: "new",
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const price = Number(formData.price) || 0;
            const commissionRate = Number(formData.commissionRate) || 0;
            const netValue = price * (1 - commissionRate / 100);

            const payload = {
                ...formData,
                price,
                commissionRate,
                netValue,
                customerName: formData.customerName || "Unknown",
                customerPhone: formData.customerPhone || "",
                customerAddress: formData.customerAddress || "",
                createdAt: new Date().toISOString(),
            }; // Note: We are using "snapshot" fields for simple prototyping as per plan

            await addDoc(collection(db, "jobs"), payload);
            toast.success("Job created successfully");
            onSuccess();
        } catch (error) {
            console.error(error);
            toast.error("Failed to create job");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                    <input type="date" name="date" required value={formData.date} onChange={handleChange} className="w-full px-3 py-2 border rounded-md" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                    <input type="time" name="time" required value={formData.time} onChange={handleChange} className="w-full px-3 py-2 border rounded-md" />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
                <input type="text" name="customerName" required placeholder="John Doe" value={formData.customerName || ""} onChange={handleChange} className="w-full px-3 py-2 border rounded-md" />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Customer Phone</label>
                <input type="tel" name="customerPhone" required placeholder="+1234567890" value={formData.customerPhone || ""} onChange={handleChange} className="w-full px-3 py-2 border rounded-md" />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input type="text" name="customerAddress" required placeholder="123 Main St" value={formData.customerAddress || ""} onChange={handleChange} className="w-full px-3 py-2 border rounded-md" />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
                    <input type="number" name="price" required min="0" value={formData.price} onChange={handleChange} className="w-full px-3 py-2 border rounded-md" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Commission (%)</label>
                    <input type="number" name="commissionRate" required min="0" max="100" value={formData.commissionRate} onChange={handleChange} className="w-full px-3 py-2 border rounded-md" />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select name="category" value={formData.category} onChange={handleChange} className="w-full px-3 py-2 border rounded-md">
                        <option value="regular">Regular</option>
                        <option value="deep">Deep Cleaning</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Frequency</label>
                    <select name="frequency" value={formData.frequency} onChange={handleChange} className="w-full px-3 py-2 border rounded-md">
                        <option value="weekly">Weekly</option>
                        <option value="biweekly">Bi-weekly</option>
                        <option value="monthly">Monthly</option>
                        <option value="one-time">One-time</option>
                    </select>
                </div>
            </div>

            <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70 transition-colors"
            >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save Job"}
            </button>
        </form>
    );
}
