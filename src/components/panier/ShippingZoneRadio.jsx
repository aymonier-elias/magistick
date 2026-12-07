import { getZoneMethods } from "@/bdd/shipping/shipping";

export default async function ShippingZoneRadio({ id }){
    const zone = await getZoneMethods(id);

    console.log(zone);

    return (
        <div className="methodeZone">

        </div>
    );
}