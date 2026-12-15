import { div } from "three/tsl";

export default function FooterLinks({ liens }) {
    return(
        <>
            {liens.map((lien) => (
                <a key={lien.libelle} href={ lien.href }>{ lien.libelle }</a>
            ))}
        </>
    );
}