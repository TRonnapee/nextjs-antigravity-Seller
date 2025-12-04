declare module 'thai-address-database' {
    export interface Address {
        district: string;
        amphoe: string;
        province: string;
        zipcode: number;
        district_code: number;
        amphoe_code: number;
        province_code: number;
    }

    export function search(query: string): Address[];
    export function filter(callback: (item: Address) => boolean): Address[];
}
