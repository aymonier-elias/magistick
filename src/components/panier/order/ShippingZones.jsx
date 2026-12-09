"use client"

// React
import { useState } from "react";

// Composants
import ShippingZoneRadio from "@/components/panier/order/ShippingZoneRadio";


export default function ShippingZones({ zones }) {
    const [pays, setPays] = useState("");
    const [IDPays, setIDPays] = useState(0);

    console.log(zones);

    const valeursPays = (e) => {
    const option = e.target.selectedOptions[0];
    setPays(e.target.value);
    setIDPays(option.dataset.id);
  }

    return (
        <div>
            Zone = {pays} - {IDPays}
            <form action="">
                <label> Selectionnez votre zone
                    <select name="zone" onChange={ valeursPays }>
                    {
                        zones.map((zone) => (
                            <option key={zone.id} data-id={zone.id}>{zone.name}</option>
                        ))
                    }
                </select>
            </label>

            <ShippingZoneRadio id={IDPays} />

        </form>
        </div >
    );
}