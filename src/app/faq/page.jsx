// Composants
import QuestionReponse from "@/components/faq/QuestionReponse";
import Hero from "@/components/global/Hero";

export default function Faq() {
    return (
        <div>
            <Hero
                surtitre="Faq"
                titrePlein="FAQ"
                description="Vous avez des questions à nous poser ? Vous n'êtes pas les seuls !"
            />

            <QuestionReponse
                question="Est ce que vos sceptres fonctionnent réellement ?"
                reponse="Bien sur pourquoi vous poseriez vous cette question ? Nous n'allons pas vendre quelque chose qui ne fonctionne pas."
            />

            <QuestionReponse
                question="Est ce que vous êtes les meilleurs ?"
                reponse="Oui"
            />
        </div>
    );
}