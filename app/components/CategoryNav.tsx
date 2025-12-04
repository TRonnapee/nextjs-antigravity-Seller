import Link from 'next/link';

const categories = [
    { name: 'ไส้กรอง', icon: 'M12 3v18m9-9H3' }, // Placeholder icons
    { name: 'ใบปัดน้ำฝน', icon: 'M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z' },
    { name: 'น้ำมันเครื่อง', icon: 'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9' },
    { name: 'ระบบเบรก', icon: 'M15 12a3 3 0 11-6 0 3 3 0 016 0z' },
    { name: 'แบตเตอรี่', icon: 'M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z' },
    { name: 'ช่วงล่าง', icon: 'M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z' },
];

export default function CategoryNav() {
    return (
        <section className="bg-white py-8 border-b border-gray-100">
            <div className="container mx-auto px-4">
                <h2 className="text-lg font-bold mb-6">เลือกตามหมวดหมู่</h2>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                    {categories.map((cat, index) => (
                        <Link key={index} href="#" className="flex flex-col items-center justify-center p-4 border border-gray-100 hover:border-orange-500 hover:shadow-md rounded-sm transition group">
                            <div className="w-12 h-12 mb-3 text-gray-400 group-hover:text-orange-500 transition">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-full h-full">
                                    <path strokeLinecap="round" strokeLinejoin="round" d={cat.icon} />
                                </svg>
                            </div>
                            <span className="text-sm text-gray-600 group-hover:text-black">{cat.name}</span>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
