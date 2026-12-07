const MODEL_PAGE =
  'https://sketchfab.com/3d-models/audi-r8-low-poly-rigged-aa85b87618174a20b07bffaa7315ba14';
const MODEL_EMBED =
  'https://sketchfab.com/models/aa85b87618174a20b07bffaa7315ba14/embed?autostart=1&ui_infos=0&ui_controls=1';
const PREVIEW_SOURCE =
  'https://sketchfab.com/3d-models/audi-r8-0e5c6feed3ff489093e33e686dd8f796';

const specs = [
  ['Двигатель', '5.2 л, V10'],
  ['Мощность', '525 л.с.'],
  ['Разгон 0–100 км/ч', '3.9 с'],
  ['Привод', 'quattro'],
];

function App() {
  return (
    <main className="page">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Audi R8 showroom">
          <span className="brand-mark">A</span>
          <span>AUDI SHOWROOM</span>
        </a>
        <span className="topbar-note">R8 V10 · TYPE 42</span>
      </header>

      <section className="showroom">
        <div className="viewer">
          <img
            className="viewer-poster"
            src={`${import.meta.env.BASE_URL}audi-r8-preview.jpg`}
            alt="Audi R8 V10"
          />
          <iframe
            className="viewer-frame"
            title="Интерактивная 3D-модель Audi R8"
            src={MODEL_EMBED}
            allow="autoplay; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>

        <aside className="details">
          <p className="eyebrow">СПОРТИВНЫЙ АВТОМОБИЛЬ · 2009–2015</p>
          <h1>Audi <span>R8 V10</span></h1>
          <p className="description">
            Среднемоторный спорткар с атмосферным V10 и полным приводом quattro.
          </p>

          <dl className="specs">
            {specs.map(([label, value]) => (
              <div className="spec" key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <div className="price">
            <span>ДЕМОНСТРАЦИОННАЯ ЦЕНА</span>
            <strong>€ 119 000</strong>
          </div>

          <a className="model-link" href={MODEL_PAGE} target="_blank" rel="noreferrer">
            Открыть модель на Sketchfab ↗
          </a>

          <p className="credit">
            3D-модель: <a href={MODEL_PAGE} target="_blank" rel="noreferrer">juandiegozp.art</a>,
            {' '}CC BY 4.0. Превью: <a href={PREVIEW_SOURCE} target="_blank" rel="noreferrer">Randomness</a>,
            {' '}CC BY 4.0.
          </p>
        </aside>
      </section>

      <footer>ATELIER MOTORS <span>·</span> AUDI R8 V10</footer>
    </main>
  );
}

export default App;
