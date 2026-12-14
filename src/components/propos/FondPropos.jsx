// Fond de la page À propos (DA de la page avec la roue magique, version discrète) :
// halos colorés + bords assombris. La brume, elle, est en 3D dans ScenePropos (vrais nuages).
// Tout est en CSS (voir « Fond » dans propos.css) : pas de "use client".

export default function FondPropos() {
    return (
        <>
            {/* Halos colorés, mélangés en « screen » avec la scène 3D */}
            <div className="propos-fond" aria-hidden="true">
                <div className="propos-halos" />
            </div>

            {/* Bords assombris : à part, car un mélange « screen » ne peut pas assombrir */}
            <div className="propos-vignette" aria-hidden="true" />
        </>
    );
}