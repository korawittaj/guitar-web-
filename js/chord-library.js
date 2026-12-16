(function () {
    const STRINGS = ["E", "A", "D", "G", "B", "e"];
    const ROOTS = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
    const rootAliases = { Db: "C#", "D#": "Eb", Gb: "F#", "G#": "Ab", "A#": "Bb" };
    const $ = id => document.getElementById(id);
    let records = [];
    let visibleCount = 24;

    async function loadDatabase() {
        const response = await fetch("data/chords.json", { cache: "no-cache" });
        if (!response.ok) throw new Error(`Chord database request failed (${response.status})`);
        const database = await response.json();
        records = Array.isArray(database.chords) ? database.chords : [];
        populateFilters();
        render();
    }

    function setOptions(select, entries, firstLabel) {
        select.replaceChildren(new Option(firstLabel, ""));
        entries.forEach(([label, value]) => select.add(new Option(label, value)));
    }

    function populateFilters() {
        setOptions($("chordRoot"), ROOTS.map(root => [root, root]), "All roots");
        const types = [...new Set(records.map(record => record.quality))].sort((a, b) => a.localeCompare(b));
        setOptions($("chordQuality"), types.map(type => [typeLabel(type), type]), "All chord types");
        const frets = Array.from({length: 20}, (_, i) => [String(i + 1), String(i + 1)]);
        setOptions($("fretPosition"), [["Open strings", "0"], ...frets], "Any fret position");
        setOptions($("chordTuning"), [["Standard · E A D G B e", "E A D G B e"]], "All tunings");
        setOptions($("chordSource"), [["guitar-chords-db-json", "szaza"]], "All sources");
        $("chordRoot").value = "C";
        $("chordQuality").value = "major";
    }

    function typeLabel(type) {
        return ({major: "Major", minor: "Minor"})[type] || type;
    }

    function normalizeName(input) {
        const query = input.trim().replace(/\s+/g, "");
        if (!query) return "";
        const rootMatch = query.match(/^(C#|Db|D#|Eb|F#|Gb|G#|Ab|A#|Bb|[CDEFGAB])/i);
        if (!rootMatch) return query;
        const sourceRoot = rootMatch[0];
        const normalizedRoot = rootAliases[sourceRoot[0].toUpperCase() + sourceRoot.slice(1)] || sourceRoot[0].toUpperCase() + sourceRoot.slice(1);
        let suffix = query.slice(sourceRoot.length);
        if (suffix.toLowerCase() === "m") suffix = "m";
        const canonicalSuffix = suffix === "" || suffix.toLowerCase() === "major" ? "" : suffix;
        return `${normalizedRoot}${canonicalSuffix}`;
    }

    function findByName(name) {
        const wanted = normalizeName(name).toLowerCase();
        return records.find(record => record.name.toLowerCase() === wanted) || null;
    }

    function selectedRecords() {
        const search = $("chordSearch").value;
        if (search.trim()) {
            const exact = findByName(search);
            return exact ? [exact] : [];
        }
        return records.filter(record =>
            (!$("chordRoot").value || record.root === $("chordRoot").value) &&
            (!$("chordQuality").value || record.quality === $("chordQuality").value)
        );
    }

    function fretStart(voicing) {
        const fretted = voicing.frets.filter(fret => Number.isInteger(fret) && fret > 0);
        return fretted.length ? Math.min(...fretted) : 1;
    }

    function passesFilters(record, voicing) {
        if ($("chordRoot").value && record.root !== $("chordRoot").value) return false;
        if ($("chordQuality").value && record.quality !== $("chordQuality").value) return false;
        if ($("chordTuning").value && record.tuning.join(" ") !== $("chordTuning").value) return false;
        if ($("chordSource").value && !record.source.name.includes($("chordSource").value)) return false;
        const fret = $("fretPosition").value;
        if (fret === "0" && !voicing.frets.includes(0)) return false;
        if (fret && fret !== "0" && fretStart(voicing) !== Number(fret)) return false;
        return true;
    }

    function renderCard(record, voicing, index) {
        const card = document.createElement("article");
        card.className = "voicing-card";
        const title = document.createElement("h3");
        title.className = "voicing-title";
        title.textContent = `${record.name} · ${typeLabel(record.type)} · Voicing ${index + 1}`;
        const diagram = document.createElement("div");
        diagram.className = "diagram-wrap";
        diagram.append(window.ChordDiagram.draw(record, voicing));
        const positions = document.createElement("div");
        positions.className = "string-positions";
        const positionLabel = document.createElement("span");
        positionLabel.textContent = "Fret positions · E A D G B e";
        const positionValue = document.createElement("strong");
        positionValue.textContent = voicing.frets.map(fret => fret === null ? "×" : String(fret)).join(" · ");
        positions.append(positionLabel, positionValue);
        const details = document.createElement("div");
        details.className = "voicing-meta";
        const fingers = voicing.fingers.map((finger, string) => finger ? `${STRINGS[string]}:${finger}` : null).filter(Boolean);
        const played = voicing.frets.filter(fret => fret !== null).length;
        const barre = voicing.barreFret ? ` · Barre fret ${voicing.barreFret}` : "";
        details.textContent = `Fret position: ${fretStart(voicing)} · Fingers: ${fingers.length ? fingers.join(", ") : "Not specified"}${barre} · Tuning: ${record.tuning.join(" ")} · Strings played: ${played}/6`;
        const actions = document.createElement("div");
        actions.className = "voicing-actions";
        const play = document.createElement("button");
        play.className = "play-chord"; play.type = "button"; play.textContent = "▶ Play Chord";
        play.addEventListener("click", () => window.ChordDiagram.play(voicing));
        actions.append(play);
        window.ChordSource.appendSourceDetails(actions, record.source, voicing.sourceUrl);
        card.append(title, diagram, positions, details, actions);
        return card;
    }

    function render(resetPage = true) {
        if (resetPage) visibleCount = 24;
        const grid = $("voicingGrid");
        grid.replaceChildren();
        if (!records.length) return;
        const selected = selectedRecords();
        if (!selected.length) {
            $("chordName").textContent = "";
            $("chordDescription").textContent = "";
            $("chordNotes").textContent = "ไม่พบข้อมูลคอร์ดที่มีแหล่งอ้างอิง";
            $("voicingCount").textContent = "ไม่พบข้อมูลคอร์ดที่มีแหล่งอ้างอิง";
            return;
        }
        const matches = [];
        selected.forEach(record => record.voicings.forEach((voicing, index) => {
            if (window.ChordSource.isVerifiedSourceUrl(voicing.sourceUrl) && passesFilters(record, voicing)) matches.push({record, voicing, index});
        }));
        const single = selected.length === 1;
        $("chordName").textContent = single ? selected[0].name : "Chord Library results";
        $("chordDescription").textContent = single ? `Chord type: ${typeLabel(selected[0].type)} · ${selected[0].source.name}` : `${selected.length} chord types · source-verified data`;
        $("chordNotes").textContent = single ? `Standard tuning · ${selected[0].tuning.join(" ")}` : "Use the filters or chord search to narrow results.";
        $("voicingCount").textContent = `${matches.length} sourced voicings across ${selected.length} chord${selected.length === 1 ? "" : "s"}`;
        if (!matches.length) {
            $("voicingGrid").textContent = "ไม่พบข้อมูลคอร์ดที่มีแหล่งอ้างอิง";
            return;
        }
        matches.slice(0, visibleCount).forEach(({record, voicing, index}) => grid.append(renderCard(record, voicing, index)));
        if (matches.length > visibleCount) {
            const more = document.createElement("button");
            more.type = "button"; more.className = "load-more-voicings";
            more.textContent = `Show more (${visibleCount} of ${matches.length})`;
            more.addEventListener("click", () => { visibleCount += 24; render(false); });
            grid.append(more);
        }
    }

    function updateFromSearch() {
        const query = $("chordSearch").value.trim();
        if (query) {
            const record = findByName(query);
            if (record) {
                $("chordRoot").value = record.root;
                $("chordQuality").value = record.quality;
            }
        }
        render();
    }

    function initialize() {
        ["chordRoot", "chordQuality", "fretPosition", "chordTuning", "chordSource"].forEach(id => $(id).addEventListener("change", render));
        $("chordSearch").addEventListener("input", updateFromSearch);
        $("chordSearch").addEventListener("search", updateFromSearch);
        loadDatabase().catch(error => {
            $("voicingCount").textContent = "ไม่สามารถโหลดฐานข้อมูลคอร์ดได้";
            $("voicingGrid").textContent = "โปรดเปิดโปรเจกต์ผ่าน local web server เพื่อโหลด data/chords.json";
            console.error(error);
        });
    }

    window.ChordLibrary = { initialize, loadDatabase };
    initialize();
})();
