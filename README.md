# IGEO Webentwicklung und Datenvisualisierung: swisstopo-API-Demo

Dieses Projekt ist ein React-Frontend (Vite), das direkt die öffentliche REST-API von [geo.admin.ch](https://docs.geo.admin.ch/) abfragt. Ein eigenes Backend ist nicht nötig: Die API erlaubt Anfragen von jeder Website (CORS-Header `access-control-allow-origin: *`).

## Funktionen

- **Alle Layer auflisten:** Beim Start werden alle Layer des Themas `ech` geladen und alphabetisch angezeigt. Ein Suchfeld filtert nach Name oder technischer ID (`layerBodId`).
- **Metadaten anzeigen:** Ein Klick auf einen Layer zeigt dessen Metadaten (Beschreibung, Datenherr, Massstabsgrenze, Links usw.).
- **Attribute laden:** Gleichzeitig werden die Attribute des Layers nachgeladen und als Tabelle mit Name, Typ, Alias und möglichen Werten angezeigt.

## Verwendete API-Endpunkte

| Zweck | Endpunkt | Doku |
| --- | --- | --- |
| Alle Layer inkl. Metadaten | `GET https://api3.geo.admin.ch/rest/services/ech/MapServer?lang=de` | [Get Layer Metadata](https://docs.geo.admin.ch/explore-data/get-layer-metadata.html) |
| Attribute eines Layers | `GET https://api3.geo.admin.ch/rest/services/ech/MapServer/{layerBodId}?lang=de` | [Get Layer Attributes](https://docs.geo.admin.ch/explore-data/get-layer-attributes.html) |

Beispiel: [`…/MapServer/ch.swisstopo.swissboundaries3d-land-flaeche.fill`](https://api3.geo.admin.ch/rest/services/ech/MapServer/ch.swisstopo.swissboundaries3d-land-flaeche.fill)

**Hinweis:** Raster-Layer (z.B. `ch.swisstopo.pixelkarte-farbe`) haben keine Attributtabelle. Die API antwortet dann mit HTTP 400 und `{"detail": "No Vector Table was found for …"}`. Die App zeigt diese Meldung an, die Metadaten bleiben sichtbar.

## Starten

Voraussetzung: [Node.js](https://nodejs.org/) ist installiert.

```bash
npm install     # Abhängigkeiten installieren
npm run dev     # Entwicklungsserver starten (http://localhost:5173)
npm run build   # Produktions-Build nach dist/ erstellen
npm run lint    # Code mit ESLint prüfen
```

## Projektstruktur

```
├── index.html        # HTML-Einstiegspunkt
├── src/
│   ├── main.jsx      # React-Root
│   ├── App.jsx       # Layer-Liste, Detailansicht und API-Aufrufe
│   └── App.css       # Styling
├── vite.config.js
└── eslint.config.js
```
