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
