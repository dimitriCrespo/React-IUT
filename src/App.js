import logo from './InfoMan-removebg-preview.png';
import './App.css';
import {useState, useEffect} from 'react';
import DataList from './DataList';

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
  { title: 'Mimojeej', isFruit: true, id: 1 },
];
function App() {

  const [viewingDataList, setViewingDataList] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
      const interval = setInterval(() => {
          setQuoteIndex((prevIndex) => (prevIndex + 1) % INFOMAN_QUOTES.length);
      }, 10000); // 10 secondes

      return () => clearInterval(interval);
  }, []);

  if (viewingDataList) {
    return <DataList onBack={() => setViewingDataList(false)} />;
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
        <h1 className="title" >BIENVENUE</h1>
        <img src={logo} className="App-logo" alt="logo" />
        <p style={{ fontStyle: 'italic', fontSize: '0.8em', color: '#ffeb3b', minHeight: '1.2em' }}>
            "{INFOMAN_QUOTES[quoteIndex]}"
        </p>
        <button className="play-button" onClick={() => setViewingDataList(true)}>
          Voir les données
        </button>
        <a
          className="App-link"
          href="https://reactjs.org"
          target="_blank"
          rel="noopener noreferrer"
        >
          Learn React
        </a>
        <ul>{listItems}</ul>
      </header>
    </div>
  );
}

export default App;