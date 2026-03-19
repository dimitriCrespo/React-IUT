import React, { useState, useEffect } from 'react';
import logo from './InfoMan-removebg-preview.png';

const LEVELS = {
    easy: { label: 'Facile', nbImages: 4, minHueDef: 90, size: '200px' },
    medium: { label: 'Moyen', nbImages: 12, minHueDef: 45, size: '130px' },
    hard: { label: 'Difficile', nbImages: 42, minHueDef: 10, size: '80px' },
};

function InfoManGame({ onBack, extraLives = 0 }) {
    const [images, setImages] = useState([]);
    const [message, setMessage] = useState("Trouvez le vrai InfoMan (original) !");
    const [gameOver, setGameOver] = useState(false);
    const [difficulty, setDifficulty] = useState('medium');
    const [lives, setLives] = useState(3 + extraLives);

    useEffect(() => {
        startNewGame();
    }, [difficulty]);

    const startNewGame = () => {
        setLives(3 + extraLives);
        const level = LEVELS[difficulty];
        const totalImages = level.nbImages;
        const correctIndex = Math.floor(Math.random() * totalImages);
        const newImages = [];

        for (let i = 0; i < totalImages; i++) {
            if (i === correctIndex) {
                newImages.push({ id: i, isCorrect: true, filter: 'none' });
            } else {
                // Générer un filtre aléatoire
                // Plus c'est facile, plus on s'éloigne de 0 (la couleur originale)
                const min = level.minHueDef;
                // L'intervalle valide est [min, 360 - min] pour éviter la couleur d'origine (0deg / 360deg)
                const range = 360 - (2 * min);
                const randomHue = Math.floor(Math.random() * range) + min;

                newImages.push({ id: i, isCorrect: false, filter: `hue-rotate(${randomHue}deg)` });
            }
        }
        setImages(newImages);
        setMessage("Trouvez le vrai InfoMan !");
        setGameOver(false);
    };

    const handleImageClick = (isCorrect) => {
        if (gameOver) return;

        if (isCorrect) {
            setMessage("Bravo ! Vous avez trouvé le vrai InfoMan !");
            setGameOver(true);
        } else {
            const newLives = lives - 1;
            setLives(newLives);
            if (newLives <= 0) {
                alert("Perdu ! Vous n'avez plus de vies.");
                onBack();
            } else {
                setMessage(`Non, ce n'est pas lui. Il vous reste ${newLives} vies !`);
            }
        }
    };

    return (
        <div className="App-header">
            <h2>{message}</h2>
            <h3>Vies restantes : {lives}</h3>

            <div style={{ marginBottom: '20px' }}>
                <span style={{ marginRight: '10px' }}>Difficulté :</span>
                {Object.keys(LEVELS).map((levelKey) => (
                    <button
                        key={levelKey}
                        onClick={() => setDifficulty(levelKey)}
                        disabled={difficulty === levelKey}
                        style={{
                            margin: '0 5px',
                            padding: '5px 10px',
                            backgroundColor: difficulty === levelKey ? '#61dafb' : '#ccc',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: difficulty === levelKey ? 'default' : 'pointer',
                            fontWeight: difficulty === levelKey ? 'bold' : 'normal'
                        }}
                    >
                        {LEVELS[levelKey].label}
                    </button>
                ))}
            </div>

            <div className="images-grid" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', maxWidth: '90%' }}>
                {images.map((img) => (
                    <img
                        key={img.id}
                        src={logo}
                        alt="InfoMan"
                        className="game-logo"
                        style={{
                            filter: img.filter,
                            cursor: 'pointer',
                            width: LEVELS[difficulty].size,
                            height: LEVELS[difficulty].size,
                            margin: '10px',
                            border: gameOver && img.isCorrect ? '5px solid lightgreen' : 'none',
                            borderRadius: '50%',
                            transition: 'all 0.3s ease'
                        }}
                        onClick={() => handleImageClick(img.isCorrect)}
                    />
                ))}
            </div>
            <div style={{ marginTop: '20px' }}>
                {gameOver && <button onClick={startNewGame} style={{ fontSize: '20px', padding: '10px 20px', marginRight: '10px', cursor: 'pointer' }}>Rejouer</button>}
                <button onClick={onBack} style={{ fontSize: '20px', padding: '10px 20px', cursor: 'pointer' }}>Retour à l'accueil</button>
            </div>
        </div>
    );
}

export default InfoManGame;
