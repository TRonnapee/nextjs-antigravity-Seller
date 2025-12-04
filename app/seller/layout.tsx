'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function SellerLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const { user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!user) {
            // router.push('/signin'); // Uncomment to enforce auth
        }
    }, [user, router]);

    const navigation = [
        { name: 'Dashboard', href: '/seller' },
        { name: 'My Products', href: '/seller/products' },
        { name: 'Orders', href: '/seller/orders' },
    ];

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-white shadow-md hidden md:block">
                <div className="p-6">
                    <h2 className="text-2xl font-bold text-orange-600">Seller Center</h2>
                    <p className="text-sm text-gray-500 mt-1">Welcome, {user?.name || 'Seller'}</p>
                </div>
                <nav className="mt-6">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href || (item.href !== '/seller' && pathname.startsWith(item.href));
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`block px-6 py-3 text-sm font-medium transition-colors ${isActive
                                        ? 'bg-orange-50 text-orange-600 border-r-4 border-orange-600'
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                    }`}
                            >
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-8">
                {children}
            </main>
        </div>
    );
}
