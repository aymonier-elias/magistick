"use server"
// import 'server-only';
import { wc } from '../woocommerce';

export async function getShippingZones() {
    return wc((api) =>
        api.get('shipping/zones')
    );
}

export async function getZoneMethods(idZone) {
    return wc((api) =>
        api.get(`shipping/zones/${idZone}/methods`)
    );
}