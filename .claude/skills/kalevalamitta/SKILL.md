---
name: kalevalamitta
description: Rules for writing and checking verses in Kalevala metre. Use when writing, editing or reviewing the verses of cards and endings.
---

# Kalevalamitta – tietopaketti

Tiivistelmä Kalevalaisen Runokielen Seuran (KaRuSe) 12 ohjesivusta (kirjoittajat Tiera Laitinen ja Aulis Rintala).
Käytä tätä, kun pitää **analysoida, tarkistaa tai kirjoittaa kalevalamittaista runoa**.
Aja jokainen säe tarkistimen läpi: `node tools/kalevalidate.js "säe"` (ks. README).
Henkilöt ja juonet ovat `kalevala`-skillissä.

## Tiedostot

| Tiedosto | Sisältö | Lue kun |
|---|---|---|
| `01-peruskasitteet.md` | tavujako, tavun pituus ja paino, trokee, nousu/lasku, tasa- ja murtosäe | tarvitset tavutuksen tai pituuden säännöt |
| `02-mittasaannot.md` | pääsääntö, lisäsäännöt 1–4, viskurilaki, 9- ja 10-tavuiset säkeet, harjoitukset ratkaisuineen | tarkistat säkeen mitan |
| `03-tyylikeinot.md` | alkusointu ja äänneharmonia, kerto, "loppusoinnut", säkeenylitys, jälkitavujen pitkät vokaalit | hiot tyyliä tai kirjoitat runoa |
| `04-saetyypit.md` | "metriset mutantit": säetyyppien merkintä, yleiset ja harvinaiset tyypit | haet vaihtelua rytmiin |
| `05-kalevalan-poikkeamat.md` | Kalevalan mittavirheet, ts- ja sk-säkeet, murrepiirteet | joku vetoaa Kalevalan "poikkeuksiin" |

## Pikasäännöt (muista nämä aina)

1. Säe = yleensä **8 tavua = 4 trokeeta** (`~-|~-|~-|~-`; nousu–lasku).
2. **Pääsääntö** (koskee sanojen ja yhdysosien *ensitavuja* runojaloissa 2–4):
   - pitkä ensitavu → runojalan **nousuun** (paritonta tavupaikkaa 3, 5, 7)
   - lyhyt ensitavu → runojalan **laskuun** (parillista tavupaikkaa 4, 6, 8)
3. **Ensimmäinen runojalka on vapaa**, ja siinä voi olla 3 (harvoin 4) tavua.
4. **Yksitavuiset sanat** eivät ole pääsäännön alaisia, mutta **ei säkeen loppuun** (eikä siis myöskään toiseksi viimeiseksi). Vältä pitkää (varsinkin pitkävokaalista) yksitavua laskussa.
5. **Kesuura**: nelitavuinen *yhdistämätön* sana ei saa olla tavupaikoilla 3–6 (runojalat 2–3).
6. **Säkeen viimeisessä tavussa ei pitkää vokaalia** (ei *kolkkaan*, *luontoon*).
7. **Viskurilaki** (suositus): pitkät sanat mieluummin säkeen loppuun.
8. Tyyli: alkusointua (ei liikaa vahvaa), kertoa runsaasti, ei jyrkkiä säkeenylityksiä, loppusointuja ei haeta.

## Tavun pituus (tiivis)

- **Lyhyt** tavu = päättyy lyhyeen vokaaliin: (K)V → *o-me-na, pu-hu-ri*.
- **Pitkä** = kaikki muut: pitkä vokaali, diftongi tai päättyy konsonanttiin → *an-nos, luo-vuus, kat-son*.

## Algoritmi säkeen tarkistamiseen

1. Tavuta säe (ks. `01`). Yhdyssanat paloitellaan osiinsa — jokaisen yhdysosan ensitavu on "ensitavu".
2. Jaa säe runojalkoihin **lopusta päin**: viimeiset 6 tavua = jalat 2–4, loput = jalka 1 (2–4 tavua).
3. Merkitse ensitavut (ei jalasta 1, ei yksitavuisista sanoista).
4. Kunkin merkityn tavun kohdalla: nousussa pitää olla pitkä, laskussa lyhyt.
5. Tarkista: ei yksitavua lopussa, ei pitkää vokaalia viimeisessä tavussa, kesuura.
6. Arvioi tyyli: alkusointu, viskurilaki, 9-tavuisen alun keveys, jälkitavujen pitkät vokaalit.

Nyrkkisääntö säkeen loppusanalle (seuraa pääsäännöstä): **parillinen tavumäärä (2, 4, 6) → alkaa pitkällä; pariton (3, 5) → alkaa lyhyellä**; 7-tavuinen voi alkaa kummalla vain.

## Merkinnät

- `/` tai `|` = runojalan raja; `~` = nousu, `-` = lasku.
- Säetyyppi numeroina = sanojen tavumäärät järjestyksessä: *Laski laulellen vesiä* = **233**, *Vaka vanha Väinämöinen* = **224**.
- (H) = esimerkki Eino Leinon *Helkavirsistä*.

## Avainluvut

- Kalevalassa 22 795 säettä; mittavirheitä n. 6 ‰ (≈140 säettä).
- Noin puolet säkeistä on murtosäkeitä (Helkavirsissä lähes 60 %).
- 9-tavuisia ≈ 3 % (runsaat 600); 10-tavuisia runsaat 20 (kaikissa toisena sanana *oli/olin/olen*).
- Alkusoinnuttomia säkeitä n. 1/4–1/5; vahva alkusointu runsaassa puolessa kansanrunon säkeistä.
- "Loppusointuisia" (johdos-/päätesointu) n. 24–40 % säkeistä runosta riippuen.
- Säetyyppejä: Kalevalassa 79, Helkavirsissä 60, yhteensä 90; oletussäkeiden kanssa 138.

## Termit

**säe** (rivi) · **runojalka/runopolvi** · **trokee** (nousu+lasku) · **nousu** (runopainollinen paikka) · **lasku** · **tasasäe** (ensitavut nousuissa) · **murtosäe** (vähintään yksi ensitavu laskussa = "koronpoljenta", kontrapunkti) · **kesuura** (säkeen keskitauko) · **viskurilaki** · **kerto** (rinnakkaissäe) · **säkeenylitys** (lause jatkuu seuraavaan säkeeseen) · **säekatkos** (lause loppuu kesken säettä) · **MITVA** (mitallinen vaihtelulukema / 20 säettä; Kalevalassa ~10) · **Trokeemankeli** (KaRuSen säetarkistin, Harri Perälä).

## Lähteet

KaRuSe-sivut: *Kalevalamitta*, *Peruskäsitteitä*, *Sanojen tavujako*, *Tavujen pituus ja paino* (Laitinen); *Kalevalamitan perussäännöt*, *Ensitavun jälkeinen pitkä vokaali*, *Alkusointu ja muu äänneharmonia*, *Säkeenylitys ja säekatkos*, *Kalevalan "loppusoinnut"*, *Kerto Kalevalan 1. runossa*, *Metriset mutantit*, *Kalevalan mitalliset poikkeamat* (Rintala). Blogi: http://kalevalamitta.blogspot.com/
