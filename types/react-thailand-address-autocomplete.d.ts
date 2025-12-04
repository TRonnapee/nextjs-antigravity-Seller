declare module 'react-thailand-address-autocomplete' {
    import { ComponentType } from 'react';

    interface ThailandAddressTypeaheadProps {
        value?: string;
        onSelect?: (address: any) => void;
        containerStyle?: React.CSSProperties;
        children?: React.ReactNode;
    }

    const ThailandAddressTypeahead: ComponentType<ThailandAddressTypeaheadProps>;
    export default ThailandAddressTypeahead;
}
