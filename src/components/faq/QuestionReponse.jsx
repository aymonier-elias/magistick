export default function QuestionReponse({ question, reponse}) {
    return (
        <details>
            <summary>{ question }</summary>
            <p>{ reponse }</p>
        </details>
    );
}