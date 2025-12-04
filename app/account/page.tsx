'use client';

import { useState } from 'react';
import PersonalInfo from '../components/account/PersonalInfo';
import AddressBook from '../components/account/AddressBook';
import OrderHistory from '../components/account/OrderHistory';
import Security from '../components/account/Security';

export default function AccountPage() {
    const [activeTab, setActiveTab] = useState('info');

    const tabs = [
        { id: 'info', label: 'ข้อมูลส่วนตัว' },
        { id: 'address', label: 'สมุดที่อยู่' },
        { id: 'orders', label: 'ประวัติการสั่งซื้อ' },
        { id: 'security', label: 'ความปลอดภัย' },
    ];

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-2xl font-bold mb-6">บัญชีของฉัน</h1>

            <div className="flex flex-col md:flex-row gap-8">
                {/* Sidebar Navigation */}
                <aside className="w-full md:w-1/4">
                    <div className="bg-white shadow-sm rounded-sm overflow-hidden">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full text-left px-4 py-3 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition ${activeTab === tab.id ? 'bg-orange-50 text-orange-600 font-bold border-l-4 border-l-orange-500' : 'text-gray-600'
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </aside>

                {/* Main Content */}
                <main className="w-full md:w-3/4">
                    {activeTab === 'info' && <PersonalInfo />}
                    {activeTab === 'address' && <AddressBook />}
                    {activeTab === 'orders' && <OrderHistory />}
                    {activeTab === 'security' && <Security />}
                </main>
            </div>
        </div>
    );
}
