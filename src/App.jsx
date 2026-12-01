import { useState, useEffect } from "react";
import "./App.css";

// Docs: https://docs.geo.admin.ch/explore-data/get-layer-metadata.html
//       https://docs.geo.admin.ch/explore-data/get-layer-attributes.html
const API_BASE = "https://api3.geo.admin.ch/rest/services/ech/MapServer";

function App() {
  // Liste aller Layer (GET /MapServer)
  const [layers, setLayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("");

  // Ausgewählter Layer + dessen Attribute (GET /MapServer/{layerBodId})
  const [selectedLayer, setSelectedLayer] = useState(null);
  const [details, setDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState(null);

  // 1) Beim Start: alle Layer laden
  useEffect(() => {
    fetch(`${API_BASE}?lang=de`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Layer konnten nicht geladen werden (HTTP ${response.status})`);
        }
        return response.json();
      })
      .then((data) => {
        const sorted = [...data.layers].sort((a, b) =>
          a.name.localeCompare(b.name, "de"),
        );
        setLayers(sorted);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // 2) Bei Klick auf einen Layer: dessen Attribute laden
  useEffect(() => {
    if (!selectedLayer) return;

    fetch(`${API_BASE}/${selectedLayer.layerBodId}?lang=de`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          // z.B. Raster-Layer: {"detail": "No Vector Table was found for ...", "code": 400}
          throw new Error(data.detail || `HTTP ${response.status}`);
        }
        return data;
      })
      .then((data) => {
        setDetails(data);
        setDetailsLoading(false);
      })
      .catch((err) => {
        setDetailsError(err.message);
        setDetailsLoading(false);
      });
  }, [selectedLayer]);

  // Klick-Handler: Detail-Zustand zurücksetzen und Layer auswählen.
  // Das Zurücksetzen passiert hier (im Event) statt im Effect, damit React
  // nicht unnötig doppelt rendert. Der Effect oben übernimmt nur das Laden.
  function selectLayer(layer) {
    if (layer.layerBodId === selectedLayer?.layerBodId) return;
    setDetails(null);
    setDetailsError(null);
    setDetailsLoading(true);
    setSelectedLayer(layer);
  }

  if (loading) {
    return <div>Layer werden geladen...</div>;
  }

  if (error) {
    return <div>Fehler: {error}</div>;
  }

  const visibleLayers = layers.filter((layer) =>
    `${layer.name} ${layer.layerBodId}`
      .toLowerCase()
      .includes(filter.toLowerCase()),
  );

  return (
    <div className="app">
      <h1>geo.admin.ch Layer ({layers.length})</h1>

      <div className="layout">
        <aside className="layer-list">
          <input
            type="search"
            placeholder="Layer filtern..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <ul>
            {visibleLayers.map((layer) => (
              <li key={layer.layerBodId}>
                <button
                  className={
                    selectedLayer?.layerBodId === layer.layerBodId
                      ? "selected"
                      : ""
                  }
                  onClick={() => selectLayer(layer)}
                >
                  {layer.name}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <main className="layer-details">
          {!selectedLayer && <p>Wähle links einen Layer aus.</p>}

          {selectedLayer && (
            <>
              <h2>{selectedLayer.fullName || selectedLayer.name}</h2>
              <code>{selectedLayer.layerBodId}</code>

              <h3>Metadaten</h3>
              <dl>
                {Object.entries(selectedLayer.attributes || {}).map(
                  ([key, value]) => (
                    <div key={key} className="meta-row">
                      <dt>{key}</dt>
                      <dd>{formatValue(value)}</dd>
                    </div>
                  ),
                )}
              </dl>

              <h3>Attribute</h3>
              {detailsLoading && <p>Attribute werden geladen...</p>}
              {detailsError && <p className="hint">{detailsError}</p>}
              {details && (
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Typ</th>
                      <th>Alias</th>
                      <th>Werte</th>
                    </tr>
                  </thead>
                  <tbody>
                    {details.fields.map((field) => (
                      <tr key={field.name}>
                        <td>{field.name}</td>
                        <td>{field.type}</td>
                        <td>{field.alias}</td>
                        <td>{(field.values || []).join(", ")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

// Metadaten-Werte sind meist Strings, teils mit <br> oder als URL.
function formatValue(value) {
  if (value === null || value === undefined || value === "") return "–";
  const text = String(value).replace(/<br\s*\/?>/gi, "\n");
  if (/^https?:\/\//.test(text)) {
    return (
      <a href={text} target="_blank" rel="noreferrer">
        {text}
      </a>
    );
  }
  return text;
}

export default App;
