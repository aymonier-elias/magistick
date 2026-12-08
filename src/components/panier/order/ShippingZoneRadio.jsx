"use client"

// React
import { useState, useEffect } from "react";

// bdd
import { getZoneMethods } from "@/bdd/shipping/shipping";


export default function ShippingZoneRadio({ id }) {
    const [methodes, setMethodes] = useState([]);

    useEffect(() => {
        if (id === null) return;
        let annule = false;

        async function charger() {
            const data = await getZoneMethods(id);
            if (!annule) setMethodes(data ?? []);
        }
        charger();

        return () => { annule = true; };
    }, [id]);

    return (
        <div className="methodeZone">
            {methodes.map((m) => (
                <label key={m.instance_id}>
                    {m.title}
                    <input name="methode" type="radio" value={m.instance_id} />
                </label>
            ))}
        </div>
    );
}