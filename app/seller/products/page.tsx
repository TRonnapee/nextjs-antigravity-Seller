'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

interface Product {
    id: number;
    name: string;
    category: string;
    status: string;
    variants: any[];
}

export default function ProductListPage() {
    const { user } = useAuth();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState<number | null>(null);

    const loadProducts = async () => {
        if (!user?.id) return;
        try {
            const res = await fetch(`/api/products?seller_id=${user.id}`);
            if (!res.ok) {
                const text = await res.text();
                console.error('API error fetching products', res.status, text);
                setLoading(false);
                return;
            }
            const data = await res.json();
            setProducts(data);
        } catch (err) {
            console.error('Network error fetching products', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
    }, [user]);

    const handleDelete = async (productId: number) => {
        if (!confirm('Are you sure you want to delete this product?')) {
            return;
        }
        setDeleting(productId);
        try {
            const res = await fetch(`/api/products/${productId}?seller_id=${user?.id}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
            });
            if (!res.ok) {
                console.error('Error deleting product:', res.status);
                alert('Failed to delete product');
                return;
            }
            setProducts(products.filter(p => p.id !== productId));
            alert('Product deleted successfully');
        } catch (err) {
            console.error('Network error deleting product:', err);
            alert('Error deleting product');
        } finally {
            setDeleting(null);
        }
    };

    if (loading) return <div className="p-4">Loading products...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">My Products</h1>
                <Link
                    href="/seller/products/create"
                    className="bg-orange-600 text-white px-4 py-2 rounded-md hover:bg-orange-700 shadow-sm"
                >
                    + Add New Product
                </Link>
            </div>

            <div className="bg-white shadow-sm rounded-md overflow-hidden border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Variants</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {products.map((product) => (
                            <tr key={product.id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">{product.name}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-500">{product.category}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-500">{product.variants?.length || 0} variants</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                        {product.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                                    <Link
                                        href={`/seller/products/${product.id}/edit`}
                                        className="text-orange-600 hover:text-orange-900"
                                    >
                                        Edit
                                    </Link>
                                    <button
                                        onClick={() => handleDelete(product.id)}
                                        disabled={deleting === product.id}
                                        className="text-red-600 hover:text-red-900 disabled:opacity-50"
                                    >
                                        {deleting === product.id ? 'Deleting...' : 'Delete'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {products.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">
                                    No products found. Start selling by adding a product!
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
