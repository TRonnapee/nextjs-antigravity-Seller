'use client';

import { useState, useEffect } from 'react';
import AddressModal from './AddressModal';
import { useAuth } from '@/context/AuthContext';

export default function AddressBook() {
    const { user } = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [addresses, setAddresses] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [editingAddress, setEditingAddress] = useState<any>(null);

    const fetchAddresses = async () => {
        if (!user?.email) {
            console.log('No user email, skipping fetch');
            setIsLoading(false);
            return;
        }
        try {
            console.log('Fetching addresses for:', user.email);
            const res = await fetch(`/api/user/address?email=${user.email}`);
            const data = await res.json();
            console.log('Fetch response:', res.status, data);
            if (res.ok) {
                setAddresses(data.addresses);
            }
        } catch (error) {
            console.error('Error fetching addresses:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAddresses();
    }, [user]);

    const handleSaveAddress = async (newAddress: any) => {
        if (!user?.email) {
            alert('กรุณาเข้าสู่ระบบก่อนเพิ่มที่อยู่');
            return;
        }

        try {
            const method = editingAddress ? 'PUT' : 'POST';
            const body = { ...newAddress, email: user.email, id: editingAddress?.id };

            const res = await fetch('/api/user/address', {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            if (res.ok) {
                fetchAddresses(); // Refresh list
                setIsModalOpen(false);
                setEditingAddress(null);
            } else {
                alert('Failed to save address');
            }
        } catch (error) {
            console.error('Error saving address:', error);
            alert('Error saving address');
        }
    };

    const handleEditAddress = (addr: any) => {
        setEditingAddress(addr);
        setIsModalOpen(true);
    };

    const handleDeleteAddress = async (id: number) => {
        if (!confirm('คุณต้องการลบที่อยู่นี้ใช่หรือไม่?')) return;
        if (!user?.email) return;

        try {
            const res = await fetch(`/api/user/address?id=${id}&email=${user.email}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                fetchAddresses();
            } else {
                alert('Failed to delete address');
            }
        } catch (error) {
            console.error('Error deleting address:', error);
            alert('Error deleting address');
        }
    };

    return (
        <div className="bg-white p-6 shadow-sm rounded-sm mt-6">
            <div className="flex justify-between items-center mb-4 border-b pb-2">
                <h3 className="text-lg font-bold text-gray-900">สมุดที่อยู่</h3>
                <button
                    onClick={() => {
                        setEditingAddress(null);
                        setIsModalOpen(true);
                    }}
                    disabled={!user}
                    className={`text-sm hover:underline ${!user ? 'text-gray-400 cursor-not-allowed' : 'text-orange-500'}`}
                >
                    + เพิ่มที่อยู่ใหม่
                </button>
            </div>

            <div className="space-y-4">
                {isLoading ? (
                    <p className="text-gray-500 text-sm">กำลังโหลด...</p>
                ) : addresses.length === 0 ? (
                    <p className="text-gray-500 text-sm">ไม่มีที่อยู่</p>
                ) : (
                    addresses.map((addr) => (
                        <div key={addr.id} className="border border-gray-200 p-4 rounded-sm relative">
                            {addr.is_default === 1 && (
                                <span className="absolute top-2 right-2 bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">ค่าเริ่มต้น</span>
                            )}
                            <div className="flex items-center gap-2 mb-2">
                                <span className="font-bold text-gray-900">{addr.label}</span>
                                <span className="text-gray-500 text-sm">| {addr.name} {addr.phone}</span>
                            </div>
                            <p className="text-gray-900 text-sm mb-2">{addr.address}</p>
                            <div className="flex gap-4 text-sm">
                                <button
                                    onClick={() => handleEditAddress(addr)}
                                    className="text-gray-500 hover:text-orange-500"
                                >
                                    แก้ไข
                                </button>
                                <button
                                    onClick={() => handleDeleteAddress(addr.id)}
                                    className="text-gray-500 hover:text-red-500"
                                >
                                    ลบ
                                </button>
                                <button className="text-gray-500 hover:text-blue-500 flex items-center gap-1">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                                    </svg>
                                    ปักหมุดแผนที่
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <AddressModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveAddress}
                initialData={editingAddress}
            />
        </div>
    );
}
