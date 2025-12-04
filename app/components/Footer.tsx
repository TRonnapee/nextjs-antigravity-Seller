import Link from 'next/link';

export default function Footer() {
    return (
        <footer className="bg-black text-gray-400 text-sm py-10 mt-auto">
            <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
                <div>
                    <h3 className="text-white text-lg font-bold mb-4">ตลาดอะไหล่</h3>
                    <p className="mb-4">
                        ศูนย์รวมอะไหล่รถยนต์ครบวงจร มั่นใจในคุณภาพและบริการ
                    </p>
                    <p>Location Map</p>
                </div>

                <div>
                    <h4 className="text-white font-bold mb-4">หมวดหมู่</h4>
                    <ul className="space-y-2">
                        <li><Link href="#" className="hover:text-orange-500">ไส้กรอง</Link></li>
                        <li><Link href="#" className="hover:text-orange-500">ใบปัดน้ำฝน</Link></li>
                        <li><Link href="#" className="hover:text-orange-500">น้ำมันเครื่อง</Link></li>
                        <li><Link href="#" className="hover:text-orange-500">ระบบเบรก</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 className="text-white font-bold mb-4">บริการลูกค้า</h4>
                    <ul className="space-y-2">
                        <li><Link href="#" className="hover:text-orange-500">วิธีการสั่งซื้อ</Link></li>
                        <li><Link href="#" className="hover:text-orange-500">แจ้งชำระเงิน</Link></li>
                        <li><Link href="#" className="hover:text-orange-500">ติดตามสถานะ</Link></li>
                        <li><Link href="#" className="hover:text-orange-500">ติดต่อเรา</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 className="text-white font-bold mb-4">ข้อมูล</h4>
                    <ul className="space-y-2">
                        <li><Link href="#" className="hover:text-orange-500">เกี่ยวกับเรา</Link></li>
                        <li><Link href="#" className="hover:text-orange-500">นโยบายความเป็นส่วนตัว</Link></li>
                        <li><Link href="#" className="hover:text-orange-500">ข้อกำหนดและเงื่อนไข</Link></li>
                    </ul>
                </div>
            </div>
            <div className="container mx-auto px-4 mt-10 pt-4 border-t border-zinc-800 text-center text-xs">
                &copy; 2025 ตลาดอะไหล่. All rights reserved.
            </div>
        </footer>
    );
}
