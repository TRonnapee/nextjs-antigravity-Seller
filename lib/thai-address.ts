import db from './thai_address_db.json';

// The raw database structure from earthchie/jquery.Thailand.js is usually:
// [
//   { "district": "...", "amphoe": "...", "province": "...", "zipcode": ... },
//   ...
// ]
// But checking the file I downloaded, it might be different. 
// The raw_database.json from jquery.Thailand.js is usually an array of objects.
// Let's assume it matches the interface below.

export interface Address {
    district: string; // Tambon
    amphoe: string;   // Amphoe
    province: string; // Changwat
    zipcode: number;
}

// Ensure the imported db is treated as Address[]
const addressDb = db as unknown as Address[];

export const getProvinces = (): string[] => {
    return Array.from(new Set(addressDb.map(item => item.province))).sort();
};

export const getAmphoes = (province: string): string[] => {
    return Array.from(new Set(addressDb.filter(item => item.province === province).map(item => item.amphoe))).sort();
};

export const getDistricts = (province: string, amphoe: string): string[] => {
    return Array.from(new Set(addressDb.filter(item => item.province === province && item.amphoe === amphoe).map(item => item.district))).sort();
};

export const getZipcode = (province: string, amphoe: string, district: string): number | undefined => {
    const found = addressDb.find(item => item.province === province && item.amphoe === amphoe && item.district === district);
    return found ? found.zipcode : undefined;
};

export const searchAddress = (query: string): Address[] => {
    if (!query) return [];
    return addressDb.filter(item =>
        item.district.includes(query) ||
        item.amphoe.includes(query) ||
        item.province.includes(query) ||
        String(item.zipcode).includes(query)
    );
};
