'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

interface ProductEditPageProps {
    params: {
        id: string;
    };
}

export default function EditProductPage() {
    const router = useRouter();
    const params = useParams();
    const { user } = useAuth();
    const productId = params?.id as string;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('Clothing');
    const [status, setStatus] = useState('draft');

    useEffect(() => {
        const loadProduct = async () => {
            if (!productId) return;
            try {
                const res = await fetch(`/api/products/${productId}`);
                if (!res.ok) {
                    console.error('Error loading product:', res.status);
                    alert('Failed to load product');
                    router.push('/seller/products');
                    return;
                }
                const data = await res.json();
                setName(data.name || '');
                setDescription(data.description || '');
                setCategory(data.category || 'Clothing');
                setStatus(data.status || 'draft');
            } catch (err) {
                console.error('Network error loading product:', err);
                alert('Error loading product');
                router.push('/seller/products');
            } finally {
                setLoading(false);
            }
        };

        loadProduct();
    }, [productId, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const res = await fetch(`/api/products/${productId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    seller_id: user?.id,
                    name,
                    description,
                    category,
                    attributes: {},
                    status,
                    variants: [],
                    images: [],
                }),
            });

            if (!res.ok) {
                const error = await res.text();
                console.error('Error updating product:', res.status, error);
                alert('Failed to update product');
                return;
            }

            alert('Product updated successfully');
            router.push('/seller/products');
        } catch (err) {
            console.error('Network error updating product:', err);
            alert('Error updating product');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="p-4">Loading product...</div>;
    }

    return (
        <div className="max-w-2xl mx-auto">
            <div className="mb-6">
                <Link href="/seller/products" className="text-orange-600 hover:text-orange-900">
                    ← Back to Products
                </Link>
            </div>

            <h1 className="text-3xl font-bold text-gray-800 mb-6">Edit Product</h1>

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-md shadow-md border border-gray-200">
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Product Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                        placeholder="e.g., Summer T-Shirt"
                    />
                </div>

                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={4}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                        placeholder="Describe your product..."
                    />
                </div>

                <div className="grid grid-cols-2 gap-6 mb-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                        >
                            <option value="Clothing">Clothing</option>
                            <option value="Electronics">Electronics</option>
                            <option value="Books">Books</option>
                            <option value="Home">Home</option>
                            <option value="Sports">Sports</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                        >
                            <option value="draft">Draft</option>
                            <option value="published">Published</option>
                            <option value="archived">Archived</option>
                        </select>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button
                        type="submit"
                        disabled={saving}
                        className="flex-1 bg-orange-600 text-white px-6 py-2 rounded-md hover:bg-orange-700 disabled:opacity-50"
                    >
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                        type="button"
                        onClick={() => router.push('/seller/products')}
                        className="flex-1 bg-gray-300 text-gray-800 px-6 py-2 rounded-md hover:bg-gray-400"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}
