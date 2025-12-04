'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

interface OrderItem {
    id: number;
    product_variant_id: number;
    quantity: number;
    price: number;
    product_name?: string;
}

interface Order {
    id: number;
    buyer_id: number;
    total_amount: number;
    status: string;
    created_at: string;
    items: OrderItem[];
}

export default function OrderManagementPage() {
    const { user } = useAuth();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [variantToProduct, setVariantToProduct] = useState<{ [key: number]: string }>({});

    // Fetch all products to map variants to product names
    const fetchProductsMapping = async () => {
        try {
            const res = await fetch(`/api/products?seller_id=${user?.id}`);
            if (!res.ok) return;
            const products = await res.json();
            const mapping: { [key: number]: string } = {};
            products.forEach((product: any) => {
                product.variants?.forEach((variant: any) => {
                    mapping[variant.id] = product.name;
                });
            });
            setVariantToProduct(mapping);
        } catch (err) {
            console.error('Error fetching products:', err);
        }
    };

    useEffect(() => {
        if (user?.id) {
            fetchProductsMapping();
            fetch(`/api/orders?seller_id=${user.id}`)
                .then(res => {
                    if (!res.ok) throw new Error('Failed to fetch');
                    return res.json();
                })
                .then(data => {
                    setOrders(data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error(err);
                    setLoading(false);
                });
        }
    }, [user]);

    const handleShip = async (orderId: number) => {
        if (!user?.id) return;
        try {
            const res = await fetch(`/api/orders/${orderId}/ship?seller_id=${user.id}`, {
                method: 'POST'
            });
            if (!res.ok) throw new Error('Failed to ship');

            // Refresh orders
            setOrders(orders.map(o => o.id === orderId ? { ...o, status: 'shipped' } : o));
            alert('Order marked as shipped!');
        } catch (err) {
            alert('Error shipping order');
        }
    };

    const filteredOrders = filter === 'all'
        ? orders
        : orders.filter(o => o.status === filter);

    const tabs = [
        { id: 'all', label: 'All' },
        { id: 'unpaid', label: 'Unpaid' },
        { id: 'paid', label: 'To Ship' },
        { id: 'shipped', label: 'Shipped' },
        { id: 'completed', label: 'Completed' },
        { id: 'cancelled', label: 'Cancelled' },
    ];

    if (loading) return <div className="p-4">Loading orders...</div>;

    return (
        <div>
            <h1 className="text-2xl font-bold mb-6 text-gray-800">Order Management</h1>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6">
                <nav className="-mb-px flex space-x-8">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setFilter(tab.id)}
                            className={`
                whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm
                ${filter === tab.id
                                    ? 'border-orange-500 text-orange-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}
              `}
                        >
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Order List */}
            <div className="space-y-4">
                {filteredOrders.map((order) => (
                    <div key={order.id} className="bg-white border rounded-lg p-6 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <div className="text-sm text-gray-500">Order #{order.id}</div>
                                <div className="text-xs text-gray-400">{new Date(order.created_at).toLocaleString()}</div>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize
                ${order.status === 'paid' ? 'bg-yellow-100 text-yellow-800' :
                                    order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                                        order.status === 'completed' ? 'bg-green-100 text-green-800' :
                                            'bg-gray-100 text-gray-800'}
              `}>
                                {order.status === 'paid' ? 'To Ship' : order.status}
                            </span>
                        </div>

                        <div className="border-t border-b py-4 my-4">
                            {order.items.map((item) => (
                                <div key={item.id} className="flex justify-between text-sm mb-2">
                                    <span>
                                        {variantToProduct[item.product_variant_id] || `Variant ${item.product_variant_id}`} × {item.quantity}
                                    </span>
                                    <span>฿{((item.price * item.quantity) / 100).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-between items-center">
                            <div className="font-bold text-lg">
                                Total: ฿{(order.total_amount / 100).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                            </div>

                            {order.status === 'paid' && (
                                <button
                                    onClick={() => handleShip(order.id)}
                                    className="bg-orange-600 text-white px-4 py-2 rounded text-sm hover:bg-orange-700"
                                >
                                    Ship Order
                                </button>
                            )}
                        </div>
                    </div>
                ))}

                {filteredOrders.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                        No orders found in this category.
                    </div>
                )}
            </div>
        </div>
    );
}
