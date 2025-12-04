'use client';

import { useState, useEffect, useRef } from 'react';
import { getProvinces, getAmphoes, getDistricts, getZipcode } from '@/lib/thai-address';

interface AddressModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (address: any) => void;
    initialData?: any;
}

type Tab = 'province' | 'amphoe' | 'district' | 'zipcode';

export default function AddressModal({ isOpen, onClose, onSave, initialData }: AddressModalProps) {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        addressDetails: '',
        subdistrict: '', // district in db
        district: '',    // amphoe in db
        province: '',
        zipcode: '',
        label: 'บ้าน',
        isDefault: false,
    });

    const [activeTab, setActiveTab] = useState<Tab>('province');
    const [showDropdown, setShowDropdown] = useState(false);

    // Data lists for current selection state
    const [provinces, setProvinces] = useState<string[]>([]);
    const [amphoes, setAmphoes] = useState<string[]>([]);
    const [districts, setDistricts] = useState<string[]>([]);

    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen) {
            setProvinces(getProvinces());
            if (initialData) {
                setFormData({
                    name: initialData.name || '',
                    phone: initialData.phone || '',
                    addressDetails: initialData.address || '',
                    subdistrict: initialData.subdistrict || '',
                    district: initialData.district || '',
                    province: initialData.province || '',
                    zipcode: initialData.zipcode || '',
                    label: initialData.label || 'บ้าน',
                    isDefault: initialData.is_default === 1 || initialData.isDefault || false,
                });
                // Pre-fetch cascading data if editing
                if (initialData.province) setAmphoes(getAmphoes(initialData.province));
                if (initialData.province && initialData.district) setDistricts(getDistricts(initialData.province, initialData.district));
            } else {
                setFormData({
                    name: '',
                    phone: '',
                    addressDetails: '',
                    subdistrict: '',
                    district: '',
                    province: '',
                    zipcode: '',
                    label: 'บ้าน',
                    isDefault: false,
                });
            }
            setActiveTab('province');
            setShowDropdown(false);
        }
    }, [isOpen, initialData]);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [wrapperRef]);

    if (!isOpen) return null;

    const handleChange = (e: any) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value,
        });
    };

    const handleProvinceSelect = (p: string) => {
        setFormData(prev => ({ ...prev, province: p, district: '', subdistrict: '', zipcode: '' }));
        setAmphoes(getAmphoes(p));
        setActiveTab('amphoe');
    };

    const handleAmphoeSelect = (a: string) => {
        setFormData(prev => ({ ...prev, district: a, subdistrict: '', zipcode: '' }));
        setDistricts(getDistricts(formData.province, a));
        setActiveTab('district');
    };

    const handleDistrictSelect = (d: string) => {
        const zip = getZipcode(formData.province, formData.district, d);
        setFormData(prev => ({ ...prev, subdistrict: d, zipcode: zip ? String(zip) : '' }));
        setActiveTab('zipcode');
    };

    const handleZipcodeSelect = (z: string) => {
        setShowDropdown(false);
    };

    const getDisplayText = () => {
        const parts = [];
        if (formData.province) parts.push(`จังหวัด${formData.province}`);
        if (formData.district) parts.push(`อำเภอ${formData.district}`);
        if (formData.subdistrict) parts.push(`ตำบล${formData.subdistrict}`);
        if (formData.zipcode) parts.push(formData.zipcode);

        return parts.length > 0 ? parts.join(', ') : '';
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const fullAddress = `${formData.addressDetails} ${formData.subdistrict} ${formData.district} ${formData.province} ${formData.zipcode}`;
        onSave({ ...formData, address: fullAddress });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-lg relative">
                <h2 className="text-xl font-bold mb-4 text-gray-900">{initialData ? 'แก้ไขที่อยู่' : 'ที่อยู่ใหม่'}</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <input
                            type="text"
                            name="name"
                            placeholder="ชื่อ-นามสกุล"
                            value={formData.name}
                            onChange={handleChange}
                            className="border border-gray-300 rounded px-3 py-2 w-full focus:outline-none focus:border-orange-500 text-gray-900"
                            required
                        />
                        <input
                            type="text"
                            name="phone"
                            placeholder="หมายเลขโทรศัพท์"
                            value={formData.phone}
                            onChange={handleChange}
                            className="border border-gray-300 rounded px-3 py-2 w-full focus:outline-none focus:border-orange-500 text-gray-900"
                            required
                        />
                    </div>

                    {/* Custom Cascading Dropdown */}
                    <div className="relative z-50" ref={wrapperRef}>
                        <div
                            className="border border-gray-300 rounded px-3 py-2 w-full cursor-pointer flex justify-between items-center bg-white"
                            onClick={() => setShowDropdown(!showDropdown)}
                        >
                            <span className={getDisplayText() ? 'text-gray-900' : 'text-gray-400'}>
                                {getDisplayText() || 'จังหวัด, เขต/อำเภอ, แขวง/ตำบล, รหัสไปรษณีย์'}
                            </span>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-gray-400">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                            </svg>
                        </div>

                        {showDropdown && (
                            <div className="absolute w-full bg-white border border-gray-200 rounded-b shadow-lg mt-1 overflow-hidden">
                                {/* Tabs */}
                                <div className="flex border-b border-gray-200">
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('province')}
                                        className={`flex-1 py-2 text-sm font-medium ${activeTab === 'province' ? 'text-orange-500 border-b-2 border-orange-500' : 'text-gray-500 hover:text-gray-700'}`}
                                    >
                                        จังหวัด
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => formData.province && setActiveTab('amphoe')}
                                        className={`flex-1 py-2 text-sm font-medium ${activeTab === 'amphoe' ? 'text-orange-500 border-b-2 border-orange-500' : 'text-gray-500 hover:text-gray-700'} ${!formData.province && 'opacity-50 cursor-not-allowed'}`}
                                    >
                                        เขต/อำเภอ
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => formData.district && setActiveTab('district')}
                                        className={`flex-1 py-2 text-sm font-medium ${activeTab === 'district' ? 'text-orange-500 border-b-2 border-orange-500' : 'text-gray-500 hover:text-gray-700'} ${!formData.district && 'opacity-50 cursor-not-allowed'}`}
                                    >
                                        แขวง/ตำบล
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => formData.subdistrict && setActiveTab('zipcode')}
                                        className={`flex-1 py-2 text-sm font-medium ${activeTab === 'zipcode' ? 'text-orange-500 border-b-2 border-orange-500' : 'text-gray-500 hover:text-gray-700'} ${!formData.subdistrict && 'opacity-50 cursor-not-allowed'}`}
                                    >
                                        รหัสไปรษณีย์
                                    </button>
                                </div>

                                {/* Content */}
                                <div className="max-h-60 overflow-y-auto">
                                    {activeTab === 'province' && (
                                        <ul>
                                            {provinces.map(p => (
                                                <li
                                                    key={p}
                                                    onClick={() => handleProvinceSelect(p)}
                                                    className={`px-4 py-2 hover:bg-orange-50 cursor-pointer text-sm ${formData.province === p ? 'text-orange-500 font-medium' : 'text-gray-700'}`}
                                                >
                                                    {p}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    {activeTab === 'amphoe' && (
                                        <ul>
                                            {amphoes.map(a => (
                                                <li
                                                    key={a}
                                                    onClick={() => handleAmphoeSelect(a)}
                                                    className={`px-4 py-2 hover:bg-orange-50 cursor-pointer text-sm ${formData.district === a ? 'text-orange-500 font-medium' : 'text-gray-700'}`}
                                                >
                                                    {a}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    {activeTab === 'district' && (
                                        <ul>
                                            {districts.map(d => (
                                                <li
                                                    key={d}
                                                    onClick={() => handleDistrictSelect(d)}
                                                    className={`px-4 py-2 hover:bg-orange-50 cursor-pointer text-sm ${formData.subdistrict === d ? 'text-orange-500 font-medium' : 'text-gray-700'}`}
                                                >
                                                    {d}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    {activeTab === 'zipcode' && formData.zipcode && (
                                        <ul>
                                            <li
                                                onClick={() => handleZipcodeSelect(formData.zipcode)}
                                                className="px-4 py-2 hover:bg-orange-50 cursor-pointer text-sm text-orange-500 font-medium"
                                            >
                                                {formData.zipcode}
                                            </li>
                                        </ul>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <textarea
                        name="addressDetails"
                        placeholder="บ้านเลขที่,ซอย,หมู่,ถนน,แขวง/ตำบล"
                        value={formData.addressDetails}
                        onChange={handleChange}
                        className="border border-gray-300 rounded px-3 py-2 w-full h-20 resize-none focus:outline-none focus:border-orange-500 text-gray-900"
                        required
                    />

                    <div className="bg-gray-100 h-32 rounded flex items-center justify-center text-gray-400 border border-dashed border-gray-300">
                        + เพิ่มตำแหน่งในแผนที่
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">ติดป้ายเป็น:</label>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, label: 'บ้าน' })}
                                className={`px-4 py-1 border rounded ${formData.label === 'บ้าน' ? 'border-orange-500 text-orange-500 bg-orange-50' : 'border-gray-300 text-gray-600'}`}
                            >
                                บ้าน
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, label: 'ที่ทำงาน' })}
                                className={`px-4 py-1 border rounded ${formData.label === 'ที่ทำงาน' ? 'border-orange-500 text-orange-500 bg-orange-50' : 'border-gray-300 text-gray-600'}`}
                            >
                                ที่ทำงาน
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            name="isDefault"
                            checked={formData.isDefault}
                            onChange={handleChange}
                            id="defaultAddress"
                            className="rounded text-orange-500 focus:ring-orange-500"
                        />
                        <label htmlFor="defaultAddress" className="text-sm text-gray-400">เลือกเป็นที่อยู่ตั้งต้น</label>
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2 text-gray-600 hover:bg-gray-100 rounded"
                        >
                            ยกเลิก
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
                        >
                            ยืนยัน
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
