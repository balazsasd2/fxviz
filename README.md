# fxViz

Böngészős **3D parametrikus függvény-megjelenítő**: szerkeszthető \(x(t)\), \(y(t)\), \(z(t)\) képletekkel, forgatható koordinátarendszerben, beépített presetekkel és domain animációval.

Alap preset: helix — `x = cos(z)`, `y = sin(z)`, `z = z`, \(z \in [0, 4\pi]\).

**Élő demo:** [https://lfs.hu/fxviz](https://lfs.hu/fxviz)

## Funkciók

- Parametrikus görbék 2D (XY) és 3D nézetben
- mathjs alapú képletmotor, élő mintavételezés
- Beépített függvénykatalógus és typeahead a szerkesztőben
- Interaktív domain tengely (húzás, szerkesztés, play animáció)
- Több trace, színek, preset kategóriák élő előnézettel
- Három téma: Sötét, Világos, Matek
- Statikus hostingra optimalizált build (egyszerű `.js` bundle, relatív útvonalak)

## Technológia

- [Vite](https://vitejs.dev/) + [React](https://react.dev/) + TypeScript
- [Three.js](https://threejs.org/) / [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)
- [mathjs](https://mathjs.org/) — kifejezés kiértékelés
- [Zustand](https://github.com/pmndrs/zustand) — állapotkezelés

## Fejlesztés

```bash
npm install
npm run dev
```

Alapértelmezett dev szerver: `http://127.0.0.1:5173/`

```bash
npm run typecheck   # TypeScript ellenőrzés
npm run build       # production build → dist/
npm run preview     # dist helyi kiszolgálása
```

## Publikálás (statikus hosting)

```bash
npm run build
```

A **`dist/` mappa teljes tartalmát** töltsd fel a webszerverre (Apache, nginx, GitHub Pages, tárhely):

```
dist/
  index.html
  favicon.svg
  .htaccess          # Apache MIME típusok (opcionális)
  assets/
    app.js
    style.css
```

- Relatív útvonalak — almappából is működik
- Nincs szükség Node.js-re a szerveren
- Ne töltsd fel a `node_modules/` vagy `src/` mappát

## Projektstruktúra

```
src/
  components/     UI (konfigurátor, viewport, preset választó)
  math/           mathjs motor, presetek, skála, domain
  scene/          Three.js jelenet, kamera, hover
  store/          Zustand store (plot, téma)
  styles/         CSS téma tokenek
public/           favicon, .htaccess
```

## Licenc

**GNU General Public License v2.0** — lásd [LICENSE](LICENSE).

A program szabad szoftver; terjesztheted és/vagy módosíthatod a Free Software Foundation által közzétett GPL v2 feltételei mellett.
