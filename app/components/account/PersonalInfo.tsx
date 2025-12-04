'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function PersonalInfo() {
    const { user, login } = useAuth();
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
    });
    const [status, setStatus] = useState<{ type: 'success' | 'error' | null, message: string }>({ type: null, message: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        setIsSubmitting(true);
        setStatus({ type: null, message: '' });
        try {
            const res = await fetch('/api/user/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (res.ok) {
                setStatus({ type: 'success', message: 'บันทึกข้อมูลสำเร็จ' });
                // Update context with new user data
                login(data.user);
            } else {
                setStatus({ type: 'error', message: data.message || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล' });
            }
        } catch (error) {
            setStatus({ type: 'error', message: 'เกิดข้อผิดพลาดในการเชื่อมต่อ' });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-white p-6 shadow-sm rounded-sm">
            <h3 className="text-lg font-bold mb-4 border-b pb-2 text-gray-900">ข้อมูลส่วนตัวพื้นฐาน</h3>

            {status.message && (
                <div className={`mb-4 p-3 rounded text-sm ${status.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {status.message}
                </div>
            )}

            <div className="flex items-center mb-6">
                <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center text-gray-400 mr-4">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                    </svg>
                </div>
                <button className="text-orange-500 text-sm hover:underline">เปลี่ยนรูปโปรไฟล์</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อ-นามสกุล</label>
                    <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full border border-gray-300 px-3 py-2 rounded-sm focus:outline-none focus:border-orange-500 text-gray-900"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">เบอร์โทรศัพท์</label>
                    <input
                        type="text"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full border border-gray-300 px-3 py-2 rounded-sm focus:outline-none focus:border-orange-500 text-gray-900"
                        placeholder="0xx-xxx-xxxx"
                    />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">อีเมล (สำหรับส่งใบสั่งซื้อ)</label>
                    <input
                        type="email"
                        value={formData.email}
                        disabled
                        className="w-full border border-gray-300 px-3 py-2 rounded-sm bg-gray-50 text-gray-500"
                    />
                </div>
            </div>

            <div className="mt-6 flex justify-end">
                <button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="bg-orange-500 text-white px-6 py-2 rounded-sm hover:bg-orange-600 disabled:opacity-50"
                >
                    {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
                </button>
            </div>
        </div>
    );
}
