import React from 'react';
import logo from './InfoMan-removebg-preview.png';

// Exemple de comment importer vos propres images :
// import maPhoto1 from './ma-photo.jpg';

function InfoManStory({ onBack }) {
    return (
        <div className="App-header" style={{ alignItems: 'flex-start', padding: '40px', overflowY: 'auto', textAlign: 'left' }}>
            <button onClick={onBack} style={{ marginBottom: '20px', fontSize: '16px', padding: '10px 20px', cursor: 'pointer' }}>
                &larr; Retour
            </button>

            <h1 style={{ alignSelf: 'center', marginBottom: '40px' }}>L'Incroyable Histoire d'InfoMan</h1>

            <section style={{ marginBottom: '40px', width: '100%', maxWidth: '800px', alignSelf: 'center' }}>
                <h2>Les Origines</h2>
                <p>
                    Il était une fois, dans les tréfonds du code binaire, une entité nommée InfoMan.
                    Né d'un bug matrixien et d'une tasse de café renversée sur un serveur, il commença son voyage...
                    (Écrivez votre histoire ici...)
                </p>
                <div style={{ display: 'flex', gap: '20px', marginTop: '20px', justifyContent: 'center' }}>
                    {/* PHOTOS : Remplacez 'src={logo}' par le chemin de vos images importées */}
                    <img
                        src={logo}
                        alt="Moment historique 1"
                        style={{ width: '200px', height: '200px', objectFit: 'contain', border: '2px solid white', backgroundColor: 'rgba(255,255,255,0.1)' }}
                    />
                    <img
                        src={logo}
                        alt="Moment historique 2"
                        style={{ width: '200px', height: '200px', objectFit: 'contain', border: '2px solid white', backgroundColor: 'rgba(255,255,255,0.1)' }}
                    />
                </div>
            </section>

            <section style={{ marginBottom: '40px', width: '100%', maxWidth: '800px', alignSelf: 'center' }}>
                <h2>L'Ascension</h2>
                <p>
                    Au fil des années, InfoMan a acquis de la force grâce aux clics de ses fidèles supporters.
                    Il a combattu les virus, les bugs de production et les délais impossibles.
                    (Continuez l'histoire ici...)
                </p>

                {/* VIDÉO : Exemple avec YouTube. Pour une vidéo locale, utilisez la balise <video> */}
                <div style={{ marginTop: '20px', width: '100%', height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                     <iframe
                        width="100%"
                        height="100%"
                        src="https://www.youtube.com/embed/dQw4w9WgXcQ"
                        title="Vidéo InfoMan"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        style={{ border: '2px solid white' }}
                     ></iframe>
                </div>
            </section>

             <section style={{ marginBottom: '40px', width: '100%', maxWidth: '800px', alignSelf: 'center' }}>
                <h2>Le Futur</h2>
                <p>
                    Aujourd'hui, InfoMan veille sur le monde numérique.
                </p>
                <div style={{ display: 'flex', gap: '20px', marginTop: '20px', justifyContent: 'center' }}>
                     <img src={logo} alt="InfoMan Actuel" style={{ width: '150px' }} />
                </div>
            </section>
        </div>
    );
}

export default InfoManStory;
