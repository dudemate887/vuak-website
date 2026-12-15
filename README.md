Aš atsiprašau to, kas po manęs turės tvarkyti šį šiukšliadėžės gaisrą.

## Nuotraukų galerija

1. Įkelkite nuotraukas į `photos/` katalogą (JPG, PNG, WEBP, HEIC ir kt.).
2. Paleiskite:

   ```sh
   ./build-photos.sh
   ```

3. Atnaujinkite puslapį – nuotraukos atsiras skirtuke „Nuotraukos“.

Skriptas originalus palieka `photos/`, o svetainei skirtas kopijas įrašo į
`photos/web/` ir perrašo `photos-data.js`. Nuotraukų proporcijos nekeičiamos –
jos tik sumažinamos iki 2000 px ir pasukamos pagal EXIF orientaciją.

Reikia [ImageMagick](https://imagemagick.org/) (`convert` ir `identify`).

## GitHub Pages

Svetainė publikuojama iš `master` šakos. Pridėję nuotraukų, paleiskite:

```sh
./build-photos.sh
git add -A
git commit -m "atnaujintos nuotraukos"
git push
```

GitHub Pages atsinaujina po maždaug minutės. Jei naršyklė vis dar rodo seną
versiją, padarykite hard refresh (`Ctrl+Shift+R` arba `Cmd+Shift+R`) – GitHub
Pages failus talpina podėlyje iki 10 minučių.

Nuotraukų sąrašas (`photos-data.js`) įkeliamas su unikaliu adresu, todėl naujos
nuotraukos atsiras be papildomų veiksmų. Po `style.css` ar `script.js` pakeitimų
pakelkite `?v=` numerį `index.html` faile (pvz., `style.css?v=3`), kad
naršyklės neimtų senos versijos.
