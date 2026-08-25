import type { PresetId } from './presets'
import { getPreset } from './presets'

export type PresetFacts = {
  title: string
  facts: string[]
}

const FACTS: Record<PresetId, string[]> = {
  helix: [
    'A helix azonos lépésű emelkedésű spirál: cos(t), sin(t), t paraméterezéssel.',
    'A DNS kettős spirálja is helix, bár két csavart tartalmaz.',
    'Ha feltekered egy henger palástjára, egyenes vonal lesz belőle.',
  ],
  'helix-dense': [
    'Sűrűbb lépés: ugyanannyi forduló alatt kisebb emelkedés (t/6 a Z-ben).',
    'A csomag sűrűségének változtatása anélkül, hogy a alapforma megváltozna.',
  ],
  'helix-left': [
    'A sin(t) előjelének megfordítása balmenetes (balkezes) spirált ad.',
    'A kézfejed csavarmintája is lehet bal- vagy jobbmenetes.',
  ],
  'helix-cone': [
    'A sugár nő t-vel: kúpos spirál, mintha csúcs felé tekernél.',
    'A tengely körüli sugarú spirálok gyakoriak a természetben (páfrányok).',
  ],
  spiral: [
    'Archimédeszi típusú síkbeli spirál, Z-ben egyenletesen emelkedik.',
    'A csillagrendszerek spirálkarjai logaritmikus spirált követnek inkább.',
  ],
  viviani: [
    'Viviani (1622–1703) gömbön húzott görbe: két nagykör metszete.',
    'A gömbön minden pontból ugyanakkora ívhosszú út vezet a „dél-pólushoz”.',
    'A síkbeli vetület egy kör — itt a teljes 3D görbe látszik.',
  ],
  'sphere-spiral': [
    'A gömb felületén futó spirál: a szélesség cos(t), a hosszúság gyorsan forog.',
    'Hasonlít a szélességi-körök és meridiánok kombinációjához.',
  ],
  'lissajous-3d': [
    'Lissajous-görbék rezgő rendszerek pályái: különböző frekvenciák aránya adja a formát.',
    '3D-ben mindhárom tengelyen rezgés — a vetület síkban is bonyolult lehet.',
    'Jules Antoine Lissajous 1857-ben vizsgálta rezgő tükrökkel.',
  ],
  trefoil: [
    'A trefoil a legegyszerűbb nem-triviális csomó — „háromlevelű” hurkok.',
    'A topológiában nem bontható egyszerű körre átformálás nélkül.',
    'Gyakori díszítőmotívum és heraldikai szimbólum.',
  ],
  twisted: [
    'Egyszerű polinom-görbe: (t, t², t³) — a torzió növekszik t-vel.',
    'A sebességvektor és gyorsulás nem párhuzamos: valódi csavarodás.',
  ],
  'axis-x': [
    'A derékszögű koordináta-rendszer X tengelye.',
    'Descartes 1637-ben vezette be a koordinátageometriát.',
  ],
  'axis-y': [
    'A függőleges tengely a síkban; a függvénygrafikonok itt „magasodnak”.',
  ],
  'axis-z': [
    'A térbeli magassági tengely; 2D nézetben rejtett.',
    'A fxViz Z-felfelé orientációt használ.',
  ],
  'line-y-x': [
    'Az y = x egyenes: minden pontban x és y egyenlő.',
    '45°-os szöget zár be a tengelyekkel.',
  ],
  'line-linear': [
    'Lineáris függvény: y = 2x + 1 — meredekség 2, tengelymetszet 1.',
    'A paraméteres forma (t, 2t+1) bármely egyeneshez használható.',
  ],
  'line-space': [
    'A térátló iránya (1, 1, 1): egyenlő arányban halad mindhárom tengely mentén.',
    'A síkbeli vetülete 45°-os átlók.',
  ],
  abs: [
    'Az abszolútérték grafikonja V alakú a nullában.',
    'Nem differenciálható x = 0-n, de folytonos.',
  ],
  parabola: [
    'A parabola y = x² szimmetrikus az y tengelyre.',
    'Egyenlő szögből érkező párhuzamos sugarak egy pontban fókuszálódnak.',
    'A labdák dobása parabolikus pályát követ.',
  ],
  cubic: [
    'A köbfüggvény origóra szimmetrikus: f(-x) = -f(x) — furcsa függvény.',
    'Három valós gyök lehet, ha vízszintes egyenest metsz.',
  ],
  sqrt: [
    'A négyzetgyök csak nemnegatív x-en értelmezett (valós számokban).',
    'A görbe meredeksége végtelen x → 0+ esetén — függőleges érintő.',
  ],
  reciprocal: [
    'y = 1/x hiperbola: sosem éri el a tengelyeket (asztota).',
    'A tengelyek körüli inverzió fix pontjai.',
    'x = 0-n nincs értelmezve — a görbe két ágra esik.',
  ],
  exp: [
    'Az eˣ függvény deriváltja önmaga — exponenciális növekedés modellje.',
    'Euler száma e ≈ 2,718… természetes logaritmus alapja.',
    'Radioaktív bomlás, kamatos kamat: mind exp-modellek.',
  ],
  ln: [
    'A természetes logaritmus az eˣ inverze.',
    'A görbe csak x > 0-n létezik; x = 1-nél metszi az x tengelyt.',
    'A ln(x) növekedése egyre lassabb.',
  ],
  powers: [
    'x, x² és x³ egy képen: a páros függvények szimmetrikusak, a páratlan nem.',
    'Nagy |x|-nél a legmagasabb fok uralja a viselkedést.',
  ],
  sine: [
    'A szinusz periodikus: 2π után ismétli önmagát.',
    'A körfüggvény y-koordinátája: sin(t) = y/r.',
    'Fourier szerint szinte bármely periodikus jel szinuszok összege.',
  ],
  cosine: [
    'A koszinusz a szinusz fázistolása: cos(t) = sin(t + π/2).',
    't = 0-n cos(0) = 1 — a szinuszhoz képest eltolva indul.',
  ],
  'sine-cosine': [
    'Egységkörön szinusz és koszinusz egymás párja — Pitagorasz-tétel: sin²+cos²=1.',
    'A két hullám 90°-os fáziskülönbséggel.',
  ],
  tangent: [
    'A tangens végtelen meredekségű a (2k+1)π/2 pontokban — szakadások.',
    'Periodikus π hosszúságú szakaszokkal, nem periodikus egész valós vonalon.',
  ],
  'sine-2t': [
    'sin(2t) kétszer olyan gyorsan rezgő mint sin(t) — frekvencia duplázódik.',
    'A csillapítás nélküli rezgők frekvencia-összehasonlításához jó példa.',
  ],
  damped: [
    'Csillapított rezgés: e^(-at)·sin(ωt) — amplitúdó exponenciálisan csökken.',
    'Autó rugózása, hangszerek rezgése így modellezhető.',
    'A burkoló görbe ±e^(-0.25t) exponenciális.',
  ],
  beats: [
    'sin(6t) + sin(7t) lebegést (beat) okoz: közel azonos frekvenciák interferálnak.',
    'A lebegés frekvenciája |f₁−f₂|/2, itt kb. fél periodus.',
    'Két hanglyom hangmagasság-különbsége így hallható.',
  ],
  'unit-circle-wave': [
    'Az egységkör paraméteres (cos, sin) és a szinuszhullám ugyanabból a mozgásból származik.',
    'A kör eltolva van, hogy ne fedje a hullámot.',
  ],
  circle: [
    'A kör a leghosszabb körvonal adott kerület mellett — izoperimetriai tulajdonság.',
    'Kerülete 2πr, területe πr²; r=1 esetén mindkettő π-t tartalmaz.',
  ],
  ellipse: [
    'Az ellipszis két fókuszpontja: a fókusztávolságok összege állandó.',
    'A bolygópályák ellipszisek (Kepler I. törvénye).',
  ],
  'parabola-conic': [
    'Parabola kúpszelet: egyenlő távolság fókusztól és vezérlőegyenestől.',
    'Satellite dish parabolikus tükröződése fókuszál.',
  ],
  hyperbola: [
    'Hiperbola: cosh(t), sinh(t) — az egységhiperbola x²−y²=1 pontjai.',
    'Két fókuszpont; a különbség állandó a fókusztávolságokból.',
  ],
  cycloid: [
    'A ciklois: kerék gördülésekor a peremén lévő pont pályája.',
    'Brachistochrone: legrövidebb esési idő — Galilei és Bernoulli vitája.',
    'Ismerős: fogaskerekek profilja.',
  ],
  cardioid: [
    'Kardioid: r = 1 − cos(θ) poláris formában — szív alakú.',
    'Egy kör kerületén gördülő másik kör nyomvonala (epicykloid speciális eset).',
  ],
  astroid: [
    'Asztroid: x^(2/3) + y^(2/3) = a^(2/3) — négy csúcsú hipocikloid.',
    'Egy négyzeten belül gördülő kör nyomvonala.',
    'A csillagászatban asztroid csak névrokon — más görbe.',
  ],
  lemniscate: [
    'Bernoulli lemniszkátája: „végtelen” jel (∞) formájú görbe.',
    'Polárisan r² = a² cos(2θ); két fókuszpont a Bernoulli család nevéhez kötődik.',
  ],
  rose4: [
    'Rózsagörbe: r = cos(2θ) — 4 szirmú, poláris koordinátából származtatva.',
    'Rhodonea görbék családja: cos(kθ) szirmú számát k adja.',
  ],
  rose3: [
    '3 szirmú rózsa: r = cos(3θ); k páratlan esetén k szirmú.',
    'A szirmok szimmetriája a paraméter k többszörösei miatt van.',
  ],
  archimedes: [
    'Archimédeszi spirál: r = a·θ — egyenletes távolságok a fordulók között.',
    'Archimédesz ezt a spirált vizsgálta; a „Arkhimédész csavar” vízemelésre.',
  ],
  'log-spiral': [
    'Logaritmikus (equiangular) spirál: r = e^(aθ); a spirál szöge állandó.',
    'Nautilus kagyló, galaxis karok, viharmaradványok gyakran közelítik.',
    'Önmagával kongrens: nagyítás után ugyanolyan alakú.',
  ],
  heart: [
    'Klasszikus szívgörbe paraméteres egyenletei — 16 sin³(t) és koszinusz kombináció.',
    'Valentin-napi grafikonok kedvence; nem szimmetrikus minden skálán.',
  ],
  butterfly: [
    'Tierek rózsa / pillangógörbe: poláris egyenlet trigonometrikus tagokkal.',
    'A sin(t/12)^5 lassú moduláció adja a szárnyak finom részletét.',
    'A Gielis-superformula család rokona — természetes formák modellezésére.',
  ],
  'lissajous-2d': [
    'Frekvenciaarány 3:2 — zárt görbe, mert a arány racionális.',
    'CRT oszcilloszkópokon két rezgés kombinációjaként rajzolható.',
  ],
  'lissajous-54': [
    '5:4 arányú Lissajous — bonyolultabb, de még mindig zárt pálya.',
    'Irracionális arány esetén a görbe sosem záródna be pontosan.',
  ],
  epicycloid: [
    'Epicykloid: kör gördül egy másik kör külső pereme mentén.',
    'R=5, r=1 esetén 6 csúcs — a csúcsok száma R/gcd(R,r).',
    'A Wankel-motor háromszög helyett hasonló elven mozog.',
  ],
  hypotrochoid: [
    'Hypotrochoid: belső gördülés — a Spirograph rajzolós játék pontosan ezt rajzolja.',
    'A d paraméter (távolság a belső kör középpontjától) változtatja a hurkokat.',
  ],
  superflower: [
    'Gielis superformula (2003): egy képlettel sok természetes formát ír le.',
    'A |cos|^n és |sin|^n tagok „laposítják” vagy „hegyesítik” a szirmokat.',
    'Biológia, kagylók, virágok modellezésére használják.',
  ],
  'maurer-rose': [
    'Maurer rózsa: r = sin(nθ) poláris rózsa; Maurer 1979-ben kapcsolta össze csillagmintával.',
    'A csillag alakú vonalak θ lépésközönkénti összekötésével is rajzolható.',
  ],
  folium: [
    'Descartes foliuma (1638): x³ + y³ = 3axy — klasszikus algebrai görbe.',
    'Descartes „küldte” Fermatnak titokban; a t = −1 pont singuláris.',
    'Három „levél” egy csomópontban találkozik.',
  ],
  gerono: [
    'Gerono lemniszkátája: y² = x²(1−x²) — 8-as alakú görbe.',
    'Más mint a Bernoulli-féle ∞-lemniskata; egyszerűbb polinomokkal.',
  ],
  fish: [
    'Temple Fay hal-görbe (2002): organikus sziluett kevés trigonometriával.',
    'A sin(t)²/2 és sin(2t)/2 tagok adják a uszony-szerű részleteket.',
  ],
  harmonograph: [
    'Harmonográf: két pendulum rezgésének szuperpozíciója — 19. századi eszköz.',
    'Különböző frekvenciák aránya mintázatot hagy a papíron.',
    'A mai preset két összeadott szinusz közelítés.',
  ],
  quadrifolium: [
    'Quadrifolium: négy levél; r = cos(4θ) modulálja a sugarat.',
    'Néha „négylevelű lóhere” formaként emlegetik — matematikai idealizáció.',
  ],
  involute: [
    'Kör involutája: feszített zsinór letekeredése a körből.',
    'Fogaskerekek evolvent fogprofilja ebből származik — egyenletes sebességátvitel.',
    'A t paraméter a letekeredett ívhossz.',
  ],
  seashell: [
    'Paraméteres kagylóspirál: sugár csökken, miközben a csavarodás nő.',
    'A logaritmikus spirál 3D-s, modulált változata — természetes kagylókhoz hasonlít.',
  ],
  'torus-knot': [
    'Torus csomó (2,3): a torusz felületén futó egyszerű csomó.',
    'p=2, q=3: két körüljárás, három átfordulás a torusz lyukán.',
    'A topológiában nem bontható szét húzással.',
  ],
  scarab: [
    'Scarabée-görbe: a pillangóhoz hasonló család, cos(8t) helyett cos(4t) a pillangóban.',
    'Kis paraméter-változtatás nagy vizuális különbséget okoz.',
  ],
  'polar-bloom': [
    'Modulált polár forma: a sugár rezgő cos(5t/2) és cos(7t) tagokkal.',
    'Virág- és mandala-szerű minták paraméteres kísérletezéshez.',
  ],
}

export function getPresetFacts(id: PresetId): PresetFacts | null {
  const facts = FACTS[id]
  if (!facts || facts.length === 0) return null
  const preset = getPreset(id)
  return { title: preset.label, facts }
}

export function hasPresetFacts(id: PresetId): boolean {
  return Boolean(FACTS[id]?.length)
}
