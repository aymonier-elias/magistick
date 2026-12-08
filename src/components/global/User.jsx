'use client';

import { deconnexion } from "@/bdd/auth/actions";
import { ChevronDown, Settings, User } from "lucide-react";
import { useState } from "react";

function DropDown() {

    return (
        <div>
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
            <button onClick={() => setDropDown((dropDown) => !dropDown)}>
                <p>{user.first_name} {user.last_name}</p>
                <ChevronDown />
            </button>
            {dropDown && <DropDown />}
        </>
    );
}
