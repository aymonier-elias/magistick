import { ChevronDown } from "lucide-react";

export default function QuestionReponse({ question, reponse }) {
    return (
        <details className="faq-item aura-bordure">
            <summary className="faq-question">
                <span className="faq-question-texte">{question}</span>
                <span className="faq-icone" aria-hidden="true">
                    <ChevronDown size={20} />
                </span>
            </summary>
            <div className="faq-reponse">
                <p>{reponse}</p>
            </div>
        </details>
    );
}