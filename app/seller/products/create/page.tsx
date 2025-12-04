'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import VariantMatrix from '@/app/components/VariantMatrix';

interface Variant {
    sku: string;
    price: number;
    stock: number;
    attributes: Record<string, string>;
}

interface ProductImage {
    url: string;
    is_primary: boolean;
}

export default function CreateProductPage() {
    const router = useRouter();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        category: 'Clothing', // Default
    });

    const [variants, setVariants] = useState<Variant[]>([]);
    const [attributes, setAttributes] = useState<Record<string, string[]>>({});
    const [images, setImages] = useState<ProductImage[]>([]);
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;

        const newImages: ProductImage[] = [];
        const newPreviews: string[] = [];

        Array.from(files).forEach((file, index) => {
            const reader = new FileReader();
            reader.onload = (event) => {
                const dataUrl = event.target?.result as string;
                newPreviews.push(dataUrl);
                newImages.push({
                    url: dataUrl, // In a real app, upload to cloud storage and get URL
                    is_primary: index === 0, // First image is primary
                });
                
                // Update state when all files are read
                if (newPreviews.length === files.length) {
                    setImages([...images, ...newImages]);
                    setImagePreviews([...imagePreviews, ...newPreviews]);
                }
            };
            reader.readAsDataURL(file);
        });
    };

    const removeImage = (index: number) => {
        setImages(images.filter((_, i) => i !== index));
        setImagePreviews(imagePreviews.filter((_, i) => i !== index));
    };

    const setPrimaryImage = (index: number) => {
        const updatedImages = images.map((img, i) => ({
            ...img,
            is_primary: i === index,
        }));
        setImages(updatedImages);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        setLoading(true);
        setError('');

        try {
            const payload = {
                seller_id: user.id,
                name: formData.name,
                description: formData.description,
                category: formData.category,
                attributes: attributes,
                status: 'published',
                variants: variants.map(v => ({
                    sku: v.sku,
                    price: v.price, // Assuming input is already correct unit or handled
                    stock: v.stock,
                    attributes: v.attributes
                })),
                images: images
            };

            const res = await fetch('/api/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.detail || 'Failed to create product');
            }

            router.push('/seller/products');
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto bg-white p-8 shadow-sm rounded-sm">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">Add New Product</h1>

            {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Info */}
                <div className="space-y-4">
                    <h2 className="text-lg font-medium text-gray-700 border-b pb-2">Basic Information</h2>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Product Name</label>
                        <input
                            type="text"
                            required
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Category</label>
                        <select
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            value={formData.category}
                            onChange={e => setFormData({ ...formData, category: e.target.value })}
                        >
                            <option value="Clothing">Clothing</option>
                            <option value="Electronics">Electronics</option>
                            <option value="Home">Home</option>
                            <option value="Beauty">Beauty</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea
                            rows={4}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>
                </div>

                {/* Images */}
                <div className="space-y-4">
                    <h2 className="text-lg font-medium text-gray-700 border-b pb-2">Product Images</h2>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Upload Images</label>
                        <input
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={handleImageChange}
                            className="block w-full text-sm text-gray-500
                                file:mr-4 file:py-2 file:px-4
                                file:rounded-md file:border-0
                                file:text-sm file:font-semibold
                                file:bg-orange-50 file:text-orange-600
                                hover:file:bg-orange-100"
                        />
                        <p className="text-xs text-gray-500 mt-1">You can upload multiple images. The first image will be set as primary.</p>
                    </div>

                    {/* Image Previews */}
                    {imagePreviews.length > 0 && (
                        <div>
                            <p className="text-sm font-medium text-gray-700 mb-2">Image Previews ({imagePreviews.length})</p>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {imagePreviews.map((preview, index) => (
                                    <div key={index} className="relative group">
                                        <img
                                            src={preview}
                                            alt={`Preview ${index + 1}`}
                                            className={`w-full h-32 object-cover rounded-md border-2 ${
                                                images[index]?.is_primary
                                                    ? 'border-orange-500'
                                                    : 'border-gray-300'
                                            }`}
                                        />
                                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 rounded-md transition-all flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                                            <button
                                                type="button"
                                                onClick={() => setPrimaryImage(index)}
                                                className="bg-orange-600 text-white px-2 py-1 rounded text-xs hover:bg-orange-700"
                                                title="Set as primary"
                                            >
                                                Primary
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => removeImage(index)}
                                                className="bg-red-600 text-white px-2 py-1 rounded text-xs hover:bg-red-700"
                                                title="Remove image"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                        {images[index]?.is_primary && (
                                            <div className="absolute top-1 right-1 bg-orange-500 text-white text-xs px-2 py-1 rounded">
                                                Primary
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Variants */}
                <div className="space-y-4">
                    <h2 className="text-lg font-medium text-gray-700 border-b pb-2">Sales Information</h2>
                    <VariantMatrix
                        onVariantsChange={(newVariants, newAttrs) => {
                            setVariants(newVariants);
                            setAttributes(newAttrs);
                        }}
                    />
                </div>

                <div className="flex justify-end gap-4 pt-4 border-t">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 disabled:opacity-50"
                    >
                        {loading ? 'Saving...' : 'Save & Publish'}
                    </button>
                </div>
            </form>
        </div>
    );
}
