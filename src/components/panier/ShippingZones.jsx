"use client"

import { useState } from "react";
import ShippingZoneRadio from "@/components/panier/ShippingZoneRadio";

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

            <div className="methodeZone">Méthode
                <label>1
                    <input name="methode" type="radio" value="1" />
                </label>
                <label>2
                    <input name="methode" type="radio" value="2" />
                </label>
            </div>

            {/* <ShippingZoneRadio id={IDPays} /> */}

        </form>
        </div >
    );
}