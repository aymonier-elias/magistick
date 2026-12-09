'use client';

// bdd
import { deconnexion } from "@/bdd/auth/actions";

// React
import { ChevronDown, Settings, User, ShoppingCart } from "lucide-react";
import { useState } from "react";

// Style
import "@/css/global/userCard.css";

function DropDown() {

    return (
        <div className="dropDown">
            <ShoppingCart />
            <a href="/profile"><User />Mon Profile</a>
            <a href="/profile"><Settings />Paramèretre</a>
            <form action={deconnexion}>
                <button type="submit">Déconnexion</button>
            </form>
        </div>
    )
}

export default function UserCard({ user }) {
    const [dropDown, setDropDown] = useState(false);

    return (
        <>
            <button className="userCard" onClick={() => setDropDown((dropDown) => !dropDown)}>
                <p>{user.first_name} {user.last_name}</p>
                <ChevronDown />
            </button>
            {dropDown && <DropDown />}
        </>
    );
}
