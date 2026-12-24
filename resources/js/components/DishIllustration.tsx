type Props = { category: string };

// Original illustrations used until the restaurant supplies licensed food photos.
export default function DishIllustration({ category }: Props) {
    const isDrink = category === 'drinks';
    const isSide = category === 'sides';

    return (
        <svg viewBox="0 0 320 180" className="h-full w-full" role="img" aria-label="Decorative food illustration">
            <circle cx="160" cy="90" r="68" fill="#e7cdb3" opacity=".7" />
            <circle cx="160" cy="90" r="57" fill="#faf0dc" stroke="#b89373" strokeWidth="2" />
            {isDrink ? (
                <>
                    <path d="M132 53h56l-6 68q-22 12-44 0z" fill="#829064" stroke="#505d3b" strokeWidth="2" />
                    <ellipse cx="160" cy="53" rx="28" ry="8" fill="#a8b382" />
                    <path d="M189 64q25 0 15 22q-6 12-20 12" fill="none" stroke="#505d3b" strokeWidth="5" />
                </>
            ) : (
                <>
                    <ellipse cx="160" cy="91" rx="44" ry="34" fill={isSide ? '#bd7756' : '#d7a95e'} />
                    {[0, 1, 2, 3].map((n) => <path key={n} d={`M125 ${78 + n * 8}q18 -16 35 0t35 0`} fill="none" stroke="#f5d696" strokeWidth="4" strokeLinecap="round" />)}
                    <circle cx="144" cy="74" r="7" fill="#708158" />
                    <circle cx="176" cy="100" r="6" fill="#708158" />
                    <path d="M205 39l-34 43M214 43l-35 42" stroke="#76503b" strokeWidth="3" strokeLinecap="round" />
                </>
            )}
        </svg>
    );
}
