'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

interface DashboardStats {
    to_ship_count: number;
    sold_out_count: number;
    daily_revenue: number;
}

export default function SellerDashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user?.id) {
            fetch(`/api/dashboard/stats?seller_id=${user.id}`)
                .then((res) => res.json())
                .then((data) => {
                    setStats(data);
                    setLoading(false);
                })
                .catch((err) => {
                    console.error('Failed to fetch stats', err);
                    setLoading(false);
                });
        }
    }, [user]);

    if (!user) {
        return <div className="p-4">Please log in to view your dashboard.</div>;
    }

    if (loading) {
        return <div className="p-4">Loading stats...</div>;
    }

    return (
        <div>
            <h1 className="text-2xl font-bold mb-6 text-gray-800">Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* To Ship Card */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <div className="text-gray-500 text-sm font-medium uppercase tracking-wide">To Ship</div>
                    <div className="mt-2 flex items-baseline">
                        <span className="text-4xl font-bold text-orange-600">{stats?.to_ship_count || 0}</span>
                        <span className="ml-2 text-gray-500">orders</span>
                    </div>
                    <p className="mt-2 text-xs text-gray-400">Orders paid and waiting for shipment</p>
                </div>

                {/* Sold Out Card */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <div className="text-gray-500 text-sm font-medium uppercase tracking-wide">Sold Out</div>
                    <div className="mt-2 flex items-baseline">
                        <span className="text-4xl font-bold text-red-600">{stats?.sold_out_count || 0}</span>
                        <span className="ml-2 text-gray-500">variants</span>
                    </div>
                    <p className="mt-2 text-xs text-gray-400">Products with 0 stock</p>
                </div>

                {/* Revenue Card */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <div className="text-gray-500 text-sm font-medium uppercase tracking-wide">Today's Revenue</div>
                    <div className="mt-2 flex items-baseline">
                        <span className="text-4xl font-bold text-green-600">฿{stats?.daily_revenue?.toLocaleString() || 0}</span>
                    </div>
                    <p className="mt-2 text-xs text-gray-400">Total from paid orders today</p>
                </div>
            </div>
        </div>
    );
}
