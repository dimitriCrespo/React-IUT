import logo from './InfoMan-removebg-preview.png';
import './App.css';
import {useState, useEffect} from 'react';
import InfoManGame from './InfoManGame';
import InfoManStory from './InfoManStory';

const INFOMAN_QUOTES = [
    "Le savoir est une boucle infinie.",
    "Un bug n'est qu'une fonctionnalité inattendue !",
    "N'oubliez pas de sauvegarder votre travail.",
    "Ctrl+Z est votre meilleur ami.",
    "La force du code est en toi.",
    "Je suis root !",
    "404: InfoMan not found... Ah si, je suis là !",
    "Avez-vous essayé de redémarrer ?",
    "Le binaire coule dans mes veines.",
    "Restez connectés !"
];

const products = [
  { title: 'KIKO', isFruit: false, id: 1 },
  { title: 'Mimojeej', isFruit: false, id: 2 },
  { title: 'GRM II', isFruit: false, id: 3 },
];
function App() {

  const [count, setCount] = useState(0);
  const [playingGame, setPlayingGame] = useState(false);
  const [viewingStory, setViewingStory] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
      const interval = setInterval(() => {
          setQuoteIndex((prevIndex) => (prevIndex + 1) % INFOMAN_QUOTES.length);
      }, 10000); // 10 secondes

      return () => clearInterval(interval);
  }, []);

  function handleClick() {
    setCount(count + 1);
  }

  if (playingGame) {
    return <InfoManGame onBack={() => { setPlayingGame(false); setCount(0); }} extraLives={Math.floor(count / 10)} />;
  }

  if (viewingStory) {
    return <InfoManStory onBack={() => setViewingStory(false)} />;
  }

  const listItems = products.map(product =>
      <li
          key={product.id}
          style={{
            color: product.isFruit ? 'magenta' : 'darkgreen'
          }}
      >
        {product.title}
      </li>
  );
  return (
    <div className="App">
      <header className="App-header">
        <h1>INFOMAN</h1>
        <img src={logo} className="App-logo" alt="logo" />
        <p>
          Gouzi Gouzi infoman le goat
        </p>
        <p style={{ fontStyle: 'italic', fontSize: '0.8em', color: '#ffeb3b', minHeight: '1.2em' }}>
            "{INFOMAN_QUOTES[quoteIndex]}"
        </p>
        <button className="play-button" onClick={() => setPlayingGame(true)}>
          Jouer au jeu InfoMan
        </button>
        <button className="play-button" style={{ marginLeft: '10px', backgroundColor: '#9c27b0' }} onClick={() => setViewingStory(true)}>
          L'Histoire d'InfoMan
        </button>
        <MyButton count={count} onClick={handleClick} />
        <a
          className="App-link"
          href="https://reactjs.org"
          target="_blank"
          rel="noopener noreferrer"
        >
          Learn React
        </a>
      </header>
      <ul>{listItems}</ul>
    </div>
  );
}
function MyButton({count, onClick}) {
  const bonusLives = Math.floor(count / 10);
  return (
      <button className="force-button" onClick={onClick}>
        Donne de la force a InfoMan ({count} clics = +{bonusLives} vies)
      </button>
  );
}

export default App;