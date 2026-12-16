# Chord database provenance

`chords.json` contains guitar chord positions imported from the standard, non-inversion JSON records in [`szaza/guitar-chords-db-json`](https://github.com/szaza/guitar-chords-db-json/tree/8a6271765e4748c638c8d7bf071255e16e3ce4fe). The upstream repository lists an MIT license; its license text is included in `LICENSE-MIT-chord-database.txt`.

The upstream README describes the database as a filtered version of [`T-vK/chord-collection`](https://github.com/T-vK/chord-collection) and credits T-vK and [`tombatossals/chords-db`](https://github.com/tombatossals/chords-db). T-vK's README states GPL without specifying a version. These upstream credits and that license statement are retained in the imported metadata. Open Guitar Chords separately identifies its own schema and MIT license; its records were inspected during research but were not used for this import.

## Imported snapshot

- Source commit: `8a6271765e4748c638c8d7bf071255e16e3ce4fe`
- Checked: 2026-12-15
- 756 chord records: 63 source suffixes across 12 roots
- 12,877 voicings retained with fret positions 0–20
- 1,514 source voicings above fret 20 omitted
- Alternate slash-bass files (`*_a.json`, etc.) omitted; default tuning records only
- Every record and voicing contains its exact source file URL. `sourceId` is a locator of the form `path#positions/index`; the source does not supply individual voicing IDs.

Fret and finger arrays preserve the source strings in `sourceFrets` and `sourceFingers`. The numeric `frets` values decode the source's compact fret notation (`x` = muted; `0`–`9` and `a`–`k` = frets 0–20); `fingers` and `barreFret` are copied from fields explicitly present in the source record. The UI only renders records with a verified HTTPS source URL.

To load the JSON in the browser, serve the project through a local web server; `fetch()` does not work from a `file://` page.
