// React
import Link from "next/link";
import { Sparkles, MessageCircleQuestion } from "lucide-react";

// Composants
import QuestionReponse from "@/components/faq/QuestionReponse";
import Hero from "@/components/global/Hero";

// Style
import "@/css/faq/faq.css";

export default function Faq() {
    return (
        <div className="faq-page">
            <Hero
                surtitre="Questions et assistance"
                titrePlein="Foire aux"
                titreContour="Questions"
                description="Vous avez des questions à nous poser ? Vous n'êtes pas les seuls !"
            />

            <div className="faq-conteneur">
                <section className="faq-liste" aria-label="Questions fréquentes">
                    <QuestionReponse
                        question="Je débute totalement en magie, quel sceptre choisir ?"
                        reponse="Nos artefacts sont classés selon quatre rangs de puissance : Apprenti, Adepte, Maître et Archimage. Si vous faites vos premiers pas, orientez-vous vers les modèles de rang Apprenti : ils sont conçus pour canaliser la magie en douceur, sécuriser vos premiers sortilèges et vous permettre d'apprendre plusieurs styles sans danger au quotidien."
                    />
                    <QuestionReponse
                        question="Vos sceptres conviennent-ils aussi aux mages expérimentés ?"
                        reponse="Tout à fait. Que vous soyez un praticien confirmé cherchant à explorer de nouvelles affinités (céleste, magie noir ou blanche, éléments…) ou un collectionneur en quête de pièces d'exception, nos gammes Maître et Archimage offrent une résonance arcanique bien plus poussée."
                    />
                    <QuestionReponse
                        question="Que se passe-t-il une fois ma commande validée ?"
                        reponse="Vous recevez une confirmation immédiate et retrouvez le détail de votre commande dans votre espace client. Dès réception de votre sceptre, vous êtes officiellement prêt à pratiquer. Si vous débutez, nous vous conseillons d'acquérir un manuel en rapport avec le type de magie que vous aurez choisi."
                    />
                    <QuestionReponse
                        question="Que signifie un sceptre simple, double ou triple ?"
                        reponse="Cela correspond au nombre de pierres arcaniques  combiner pserties sur le sceptre, et donc à sa capacité de canalisation. Un sceptre simple maîtrise une affinité unique avec précision, tandis qu'un modèle double ou triple permet d'accroître la puissance d'une magie, à condition d'avoir le rang requis pour la contrôler."
                    />
                    <QuestionReponse
                        question="Est-ce vraiment utile d'acheter un grimoire ou un manuel de sorts ?"
                        reponse="Avoir un sceptre sans connaître les incantations, c'est comme posséder un dragon sans savoir le dresser. Nos manuels détaillent les gestuelles, les formules et les combinaisons de runes indispensables pour exploiter tout le potentiel de votre sceptre."
                    />
                    <QuestionReponse
                        question="Quelles sont les différentes affinités magiques disponibles ?"
                        reponse="Nos artefacts couvrent un large spectre d'éléments et de disciplines : magie élémentaire, céleste, blanche ou noire, sanctuaire ou encore prestige. Chaque fiche produit précise les affinités compatibles pour vous aider à bâtir votre propre style."
                    />
                    <QuestionReponse
                        question="Que faire si mon sceptre ne produit aucune étincelle à la réception ?"
                        reponse="Pas de panique : vérifiez d'abord que vous n'essayez pas de lancer un sort de niveau plus puissant que votre rang actuel, et assurez-vous de bien prononcer l'incantation. Si le problème persiste, contactez notre atelier pour un réalignement arcanique."
                    />
                </section>

                <aside className="faq-contact-encart aura-bordure">
                    <div className="faq-contact-icone" aria-hidden="true">
                        <MessageCircleQuestion size={26} />
                    </div>
                    <div className="faq-contact-texte">
                        <h2>Votre question ne figure pas dans nos parchemins ?</h2>
                        <p>
                            Nos maîtres artisans vous répondent directement pour vous guider dans le choix de votre artefact.
                        </p>
                    </div>
                    <Link href="/contact" className="faq-contact-bouton">
                        <Sparkles size={16} aria-hidden="true" />
                        Nous contacter
                    </Link>
                </aside>
            </div>
        </div>
    );
}