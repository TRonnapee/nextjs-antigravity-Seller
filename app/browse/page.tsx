'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

interface ProductVariant {
    id: number;
    sku: string;
    price: number;
    stock: number;
    attributes: Record<string, string>;
}

interface Product {
    id: number;
    seller_id: number;
    name: string;
    description: string;
    category: string;
    status: string;
    variants: ProductVariant[];
}

export default function BrowseProductsPage() {
    const { user } = useAuth();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [cart, setCart] = useState<{ [key: number]: number }>({});
    const [creatingOrder, setCreatingOrder] = useState(false);

    useEffect(() => {
        const loadProducts = async () => {
            try {
                const res = await fetch('/api/products?status=published');
                if (!res.ok) {
                    console.error('Error fetching products:', res.status);
                    setLoading(false);
                    return;
                }
                const data = await res.json();
                setProducts(data);
            } catch (err) {
                console.error('Network error fetching products:', err);
            } finally {
                setLoading(false);
            }
        };

        loadProducts();
    }, []);

    const addToCart = (variantId: number) => {
        setCart((prev) => ({
            ...prev,
            [variantId]: (prev[variantId] || 0) + 1,
        }));
    };

    const removeFromCart = (variantId: number) => {
        setCart((prev) => {
            const updated = { ...prev };
            delete updated[variantId];
            return updated;
        });
    };

    const getVariantBySellerId = (product: Product) => {
        return product.variants.length > 0 ? product.variants[0] : null;
    };

    const handleCheckout = async () => {
        if (!user?.id) {
            alert('Please log in to place an order');
            return;
        }

        if (Object.keys(cart).length === 0) {
            alert('Your cart is empty');
            return;
        }

        // Group items by seller
        const itemsBySeller: { [key: number]: { variant_id: number; quantity: number }[] } = {};

        for (const [variantIdStr, quantity] of Object.entries(cart)) {
            const variantId = parseInt(variantIdStr);
            const product = products.find((p) =>
                p.variants.some((v) => v.id === variantId)
            );

            if (!product) continue;

            if (!itemsBySeller[product.seller_id]) {
                itemsBySeller[product.seller_id] = [];
            }

            itemsBySeller[product.seller_id].push({
                variant_id: variantId,
                quantity,
            });
        }

        setCreatingOrder(true);
        try {
            // Create orders for each seller
            const orderIds: number[] = [];

            for (const [sellerId, items] of Object.entries(itemsBySeller)) {
                const res = await fetch('/api/orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        buyer_id: user.id,
                        seller_id: parseInt(sellerId),
                        items: items.map((item) => ({
                            product_variant_id: item.variant_id,
                            quantity: item.quantity,
                        })),
                    }),
                });

                if (!res.ok) {
                    console.error(`Error creating order with seller ${sellerId}:`, res.status);
                    alert(`Failed to create order with seller ${sellerId}`);
                    return;
                }

                const order = await res.json();
                orderIds.push(order.id);
            }

            alert(`Order(s) created successfully! Order IDs: ${orderIds.join(', ')}`);
            setCart({});
        } catch (err) {
            console.error('Network error creating order:', err);
            alert('Error creating order');
        } finally {
            setCreatingOrder(false);
        }
    };

    if (loading) {
        return <div className="p-4">Loading products...</div>;
    }

    const cartTotal = Object.entries(cart).reduce((sum, [variantIdStr]) => {
        const variantId = parseInt(variantIdStr);
        const product = products.find((p) =>
            p.variants.some((v) => v.id === variantId)
        );
        if (product) {
            const variant = product.variants.find((v) => v.id === variantId);
            if (variant) {
                return sum + variant.price * cart[variantId];
            }
        }
        return sum;
    }, 0);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-gray-800">Browse Products</h1>
                    <div className="text-right">
                        <div className="text-sm text-gray-500">Cart Items: {Object.keys(cart).length}</div>
                        <div className="text-lg font-bold text-orange-600">฿{(cartTotal / 100).toFixed(2)}</div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-6">
                {/* Products Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {products.length === 0 ? (
                        <div className="col-span-full text-center py-12">
                            <p className="text-gray-500">No products available</p>
                        </div>
                    ) : (
                        products.map((product) => {
                            const variant = getVariantBySellerId(product);
                            if (!variant) return null;

                            const cartQty = cart[variant.id] || 0;

                            return (
                                <div
                                    key={product.id}
                                    className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition"
                                >
                                    {/* Product Header */}
                                    <div className="p-4 bg-gradient-to-r from-gray-100 to-gray-50">
                                        <h2 className="text-lg font-semibold text-gray-900">{product.name}</h2>
                                        <p className="text-xs text-gray-500 mt-1">{product.category}</p>
                                    </div>

                                    {/* Product Body */}
                                    <div className="p-4">
                                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>

                                        {/* Variant Info */}
                                        <div className="bg-gray-50 p-3 rounded mb-4">
                                            <div className="text-sm font-medium text-gray-700">
                                                Price: ฿{(variant.price / 100).toFixed(2)}
                                            </div>
                                            <div className="text-sm text-gray-600">Stock: {variant.stock}</div>
                                            {Object.entries(variant.attributes || {}).map(([key, val]) => (
                                                <div key={key} className="text-xs text-gray-600">
                                                    {key}: {val}
                                                </div>
                                            ))}
                                        </div>

                                        {/* Cart Controls */}
                                        <div className="flex gap-2 items-center">
                                            {cartQty > 0 ? (
                                                <>
                                                    <button
                                                        onClick={() => {
                                                            const newQty = cartQty - 1;
                                                            if (newQty === 0) {
                                                                removeFromCart(variant.id);
                                                            } else {
                                                                setCart((prev) => ({
                                                                    ...prev,
                                                                    [variant.id]: newQty,
                                                                }));
                                                            }
                                                        }}
                                                        className="px-2 py-1 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
                                                    >
                                                        -
                                                    </button>
                                                    <span className="flex-1 text-center font-semibold">{cartQty}</span>
                                                    <button
                                                        onClick={() => addToCart(variant.id)}
                                                        disabled={cartQty >= variant.stock}
                                                        className="px-2 py-1 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 disabled:opacity-50"
                                                    >
                                                        +
                                                    </button>
                                                    <button
                                                        onClick={() => removeFromCart(variant.id)}
                                                        className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                                                    >
                                                        Remove
                                                    </button>
                                                </>
                                            ) : (
                                                <button
                                                    onClick={() => addToCart(variant.id)}
                                                    disabled={variant.stock === 0}
                                                    className="w-full px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 disabled:opacity-50"
                                                >
                                                    {variant.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Checkout Section */}
                {Object.keys(cart).length > 0 && (
                    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg max-h-64 overflow-y-auto">
                        <div className="max-w-7xl mx-auto px-4 py-4">
                            {/* Cart Items Summary */}
                            <div className="mb-4 max-h-32 overflow-y-auto">
                                <p className="text-sm font-semibold text-gray-700 mb-2">Order Summary:</p>
                                {Object.entries(cart).map(([variantIdStr]) => {
                                    const variantId = parseInt(variantIdStr);
                                    const product = products.find((p) =>
                                        p.variants.some((v) => v.id === variantId)
                                    );
                                    if (!product) return null;
                                    const quantity = cart[variantId];
                                    return (
                                        <div key={variantId} className="text-sm text-gray-600">
                                            {product.name} × {quantity}
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Checkout Footer */}
                            <div className="flex justify-between items-center border-t border-gray-200 pt-4">
                                <div>
                                    <div className="text-sm text-gray-600">Total:</div>
                                    <div className="text-2xl font-bold text-orange-600">฿{(cartTotal / 100).toFixed(2)}</div>
                                </div>
                                <button
                                    onClick={handleCheckout}
                                    disabled={creatingOrder}
                                    className="px-8 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 font-semibold"
                                >
                                    {creatingOrder ? 'Creating Order...' : 'Checkout'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
