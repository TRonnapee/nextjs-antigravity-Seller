'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Header() {
    const { user, logout } = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const router = useRouter();

    return (
        <header className="bg-black text-white relative z-50">
            <div className="container mx-auto px-4 py-3 flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="text-2xl font-bold tracking-tighter">
                    <span className="text-white">ขาย</span>
                    <span className="text-orange-500">อะไหล่</span>
                </Link>

                {/* Search Bar */}
                <div className="flex-1 mx-8 max-w-xl hidden md:block">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="ค้นหาอะไหล่..."
                            className="w-full bg-white text-black px-4 py-2 rounded-sm focus:outline-none"
                        />
                        <button className="absolute right-0 top-0 h-full px-4 text-gray-600">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Right Nav */}
                <div className="flex items-center space-x-6 text-sm">
                    <Link href="/browse" className="hover:text-orange-500">
                        Browse Products
                    </Link>
                    {user ? (
                        <div className="relative">
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="hover:text-orange-500 flex items-center gap-1 focus:outline-none"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                                </svg>
                                {user.name}
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 ml-1">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                                </svg>
                            </button>

                            {isDropdownOpen && (
                                <div className="absolute left-1/2 -translate-x-1/2 mt-2 w-48 bg-white rounded-md shadow-lg py-1 text-black z-50">
                                    <div className="px-4 py-2 text-xs text-gray-500 border-b border-gray-100">
                                        Signed in as <br /> <span className="font-bold text-gray-900">{user.email}</span>
                                    </div>
                                    <Link
                                        href="/seller"
                                        className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 hover:text-orange-500"
                                        onClick={() => setIsDropdownOpen(false)}
                                    >
                                        Seller Centre
                                    </Link>
                                    <Link
                                        href="/account"
                                        className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 hover:text-orange-500"
                                        onClick={() => setIsDropdownOpen(false)}
                                    >
                                        ตั้งค่าบัญชี (Account)
                                    </Link>
                                    <button
                                        onClick={() => {
                                            logout();
                                            setIsDropdownOpen(false);
                                            router.push('/');
                                        }}
                                        className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 hover:text-orange-500"
                                    >
                                        ออกจากระบบ (Sign Out)
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link href="/signin" className="hover:text-orange-500 flex items-center gap-1">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                            </svg>
                            ลงชื่อเข้าใช้
                        </Link>
                    )}

                    <Link href="/cart" className="hover:text-orange-500 flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                        </svg>
                        (0)
                    </Link>
                    <Link href="/track" className="hover:text-orange-500 flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 0 0-10.026 0 1.106 1.106 0 0 0-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
                        </svg>
                        ติดตามสถานะ
                    </Link>
                </div>
            </div>

            {/* Secondary Nav (Optional - based on image usually having categories below) */}
            <div className="bg-zinc-900 text-gray-300 text-xs py-2 border-t border-zinc-800">
                <div className="container mx-auto px-4 flex space-x-6 overflow-x-auto">
                    <Link href="#" className="hover:text-white whitespace-nowrap">สินค้าใหม่</Link>
                    <Link href="#" className="hover:text-white whitespace-nowrap">สินค้าโปรโมชั่น</Link>
                    <Link href="#" className="hover:text-white whitespace-nowrap">สินค้าแนะนำ</Link>
                    <Link href="#" className="hover:text-white whitespace-nowrap">สินค้าขายดี</Link>
                </div>
            </div>
        </header>
    );
}
