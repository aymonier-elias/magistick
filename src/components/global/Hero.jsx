// Style
import styles from "@/css/global/hero.module.css";


export default function Hero({
    surtitre,
    titrePlein,
    titreContour,
    description,
    image = "/object3D/images/hero.jpeg",
    alt = "Illustration de style magique",
}) {
    return (
        <section
            className={styles.hero}>
            <img
                src={image}
                alt={alt}
                className={styles.fond}
                fetchPriority="high"
            />
            <div className={styles.contenu}>
                {surtitre && <span className={styles.surtitre}>{surtitre}</span>}

                <h1 className={styles.titre}>
                    {titrePlein && <span className={styles.titrePlein}>{titrePlein}</span>}
                    {titreContour && <span className={styles.titreContour}>{titreContour}</span>}
                </h1>

                {description && <p className={styles.description}>{description}</p>}
            </div>
        </section>
    );
}