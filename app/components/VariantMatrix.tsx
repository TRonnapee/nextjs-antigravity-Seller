'use client';

import { useState, useEffect } from 'react';

interface Variant {
    sku: string;
    price: number;
    stock: number;
    attributes: Record<string, string>;
}

interface VariantMatrixProps {
    onVariantsChange: (variants: Variant[], attributes: Record<string, string[]>) => void;
}

export default function VariantMatrix({ onVariantsChange }: VariantMatrixProps) {
    const [attributes, setAttributes] = useState<Record<string, string[]>>({});
    const [variants, setVariants] = useState<Variant[]>([]);

    // New Attribute Input State
    const [newAttrKey, setNewAttrKey] = useState('');
    const [newAttrValue, setNewAttrValue] = useState('');

    // Helper to generate Cartesian Product
    const generateVariants = (attrs: Record<string, string[]>) => {
        const keys = Object.keys(attrs);
        if (keys.length === 0) return [];

        let combinations: Record<string, string>[] = attrs[keys[0]].map(val => ({ [keys[0]]: val }));

        for (let i = 1; i < keys.length; i++) {
            const key = keys[i];
            const values = attrs[key];
            const newCombinations: Record<string, string>[] = [];

            for (const combo of combinations) {
                for (const val of values) {
                    newCombinations.push({ ...combo, [key]: val });
                }
            }
            combinations = newCombinations;
        }

        // Map combinations to Variant objects
        // Preserve existing data if possible (simple matching by attributes)
        return combinations.map(combo => {
            // Generate a default SKU
            const defaultSku = Object.values(combo).join('-').toUpperCase();

            return {
                sku: defaultSku,
                price: 0,
                stock: 0,
                attributes: combo
            };
        });
    };

    const addAttribute = () => {
        if (!newAttrKey || !newAttrValue) return;

        const currentValues = attributes[newAttrKey] || [];
        if (!currentValues.includes(newAttrValue)) {
            const newAttributes = {
                ...attributes,
                [newAttrKey]: [...currentValues, newAttrValue]
            };
            setAttributes(newAttributes);
            const newVariants = generateVariants(newAttributes);
            setVariants(newVariants);
            onVariantsChange(newVariants, newAttributes);
        }
        setNewAttrValue('');
    };

    const removeAttributeValue = (key: string, value: string) => {
        const newValues = attributes[key].filter(v => v !== value);
        const newAttributes = { ...attributes };
        if (newValues.length === 0) {
            delete newAttributes[key];
        } else {
            newAttributes[key] = newValues;
        }
        setAttributes(newAttributes);
        const newVariants = generateVariants(newAttributes);
        setVariants(newVariants);
        onVariantsChange(newVariants, newAttributes);
    };

    const updateVariant = (index: number, field: keyof Variant, value: string | number) => {
        const newVariants = [...variants];
        newVariants[index] = { ...newVariants[index], [field]: value };
        setVariants(newVariants);
        onVariantsChange(newVariants, attributes);
    };

    return (
        <div className="space-y-6">
            {/* Attribute Input Section */}
            <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
                <h3 className="text-sm font-medium text-gray-700 mb-3">1. Add Attributes</h3>
                <div className="flex gap-2 mb-4">
                    <input
                        type="text"
                        placeholder="Name (e.g. Color)"
                        className="border p-2 rounded text-sm w-1/3"
                        value={newAttrKey}
                        onChange={e => setNewAttrKey(e.target.value)}
                    />
                    <input
                        type="text"
                        placeholder="Value (e.g. Red)"
                        className="border p-2 rounded text-sm w-1/3"
                        value={newAttrValue}
                        onChange={e => setNewAttrValue(e.target.value)}
                    />
                    <button
                        type="button"
                        onClick={addAttribute}
                        className="bg-orange-600 text-white px-4 py-2 rounded text-sm hover:bg-orange-700"
                    >
                        Add
                    </button>
                </div>

                {/* Display Current Attributes */}
                <div className="space-y-2">
                    {Object.entries(attributes).map(([key, values]) => (
                        <div key={key} className="flex items-center gap-2">
                            <span className="font-medium text-sm w-20">{key}:</span>
                            <div className="flex flex-wrap gap-2">
                                {values.map(val => (
                                    <span key={val} className="bg-white border px-2 py-1 rounded text-xs flex items-center gap-1">
                                        {val}
                                        <button
                                            type="button"
                                            onClick={() => removeAttributeValue(key, val)}
                                            className="text-red-500 hover:text-red-700 ml-1"
                                        >
                                            ×
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Variant Table Section */}
            {variants.length > 0 && (
                <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-3">2. Set Variant Details</h3>
                    <div className="overflow-x-auto border rounded-md">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    {Object.keys(attributes).map(key => (
                                        <th key={key} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{key}</th>
                                    ))}
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price (฿)</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SKU</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {variants.map((variant, idx) => (
                                    <tr key={idx}>
                                        {Object.keys(attributes).map(key => (
                                            <td key={key} className="px-4 py-2 text-sm text-gray-900">{variant.attributes[key]}</td>
                                        ))}
                                        <td className="px-4 py-2">
                                            <input
                                                type="number"
                                                className="border rounded p-1 w-24 text-sm"
                                                value={variant.price}
                                                onChange={e => updateVariant(idx, 'price', Number(e.target.value))}
                                            />
                                        </td>
                                        <td className="px-4 py-2">
                                            <input
                                                type="number"
                                                className="border rounded p-1 w-24 text-sm"
                                                value={variant.stock}
                                                onChange={e => updateVariant(idx, 'stock', Number(e.target.value))}
                                            />
                                        </td>
                                        <td className="px-4 py-2">
                                            <input
                                                type="text"
                                                className="border rounded p-1 w-32 text-sm"
                                                value={variant.sku}
                                                onChange={e => updateVariant(idx, 'sku', e.target.value)}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
