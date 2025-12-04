'use client';

export default function OrderHistory() {
    const orders = [
        { id: 'ORD-001', date: '01/12/2025', total: '1,250', status: 'จัดส่งแล้ว', items: ['น้ำมันเครื่องสังเคราะห์ 100%'] },
        { id: 'ORD-002', date: '25/11/2025', total: '450', status: 'รอชำระเงิน', items: ['ไส้กรองน้ำมันเครื่อง'] },
    ];

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'จัดส่งแล้ว': return 'bg-green-100 text-green-800';
            case 'รอชำระเงิน': return 'bg-yellow-100 text-yellow-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="bg-white p-6 shadow-sm rounded-sm mt-6">
            <h3 className="text-lg font-bold mb-4 border-b pb-2 text-gray-900">ประวัติการสั่งซื้อ</h3>

            <div className="space-y-4">
                {orders.map((order) => (
                    <div key={order.id} className="border border-gray-200 p-4 rounded-sm">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <span className="font-bold text-orange-500">#{order.id}</span>
                                <span className="text-gray-500 text-sm ml-2">สั่งเมื่อ {order.date}</span>
                            </div>
                            <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(order.status)}`}>{order.status}</span>
                        </div>
                        <div className="text-sm text-gray-900 mb-2">
                            {order.items.join(', ')} ...
                        </div>
                        <div className="flex justify-between items-center border-t pt-2 mt-2">
                            <span className="font-bold text-gray-900">฿{order.total}</span>
                            <div className="flex gap-2">
                                <button className="text-xs border border-gray-300 px-2 py-1 rounded hover:bg-gray-50">แจ้งเคลม/คืน</button>
                                <button className="text-xs bg-orange-500 text-white px-2 py-1 rounded hover:bg-orange-600">ซื้อซ้ำ</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
