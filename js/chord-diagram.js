(function () {
    const STRINGS = ["E", "A", "D", "G", "B", "e"];
    const OPEN_MIDI = [40, 45, 50, 55, 59, 64];
    const NS = "http://www.w3.org/2000/svg";

    function fretStart(voicing) {
        const fretted = voicing.frets.filter(fret => Number.isInteger(fret) && fret > 0);
        return fretted.length ? Math.min(...fretted) : 1;
    }

    function draw(record, voicing) {
        const width = 320, left = 48, right = 300, top = 42, step = 32;
        const fretted = voicing.frets.filter(fret => Number.isInteger(fret) && fret > 0);
        const start = fretStart(voicing);
        const max = fretted.length ? Math.max(...fretted) : start + 4;
        const spaces = Math.max(4, max - start + 1);
        const bottom = top + spaces * step;
        const height = bottom + 48;
        const xStep = (right - left) / 5;
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("class", "fretboard");
        svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
        svg.setAttribute("role", "img");
        svg.setAttribute("aria-label", `${record.name} chord diagram from source data`);
        const addLine = (x1, y1, x2, y2, color, strokeWidth) => {
            const element = document.createElementNS(NS, "line");
            for (const [key, value] of Object.entries({x1, y1, x2, y2, stroke: color, "stroke-width": strokeWidth})) element.setAttribute(key, value);
            svg.append(element);
        };
        const addText = (value, x, y, options = {}) => {
            const element = document.createElementNS(NS, "text");
            element.textContent = value;
            element.setAttribute("x", x); element.setAttribute("y", y);
            element.setAttribute("fill", options.fill || "#dce9de");
            element.setAttribute("font-size", options.size || 12);
            element.setAttribute("font-weight", options.weight || 600);
            if (options.anchor) element.setAttribute("text-anchor", options.anchor);
            svg.append(element);
        };
        for (let fret = 0; fret <= spaces; fret++) {
            const y = top + fret * step;
            addLine(left, y, right, y, start === 1 && fret === 0 ? "#e1ebe3" : "#8fa396", start === 1 && fret === 0 ? 4 : 1.7);
        }
        if (start > 1) addText(`${start}fr`, 7, top - 10, {fill: "#62df91", size: 11, weight: 700});
        for (let index = 0; index < spaces; index++) addText(String(start + index), 31, top + (index + .64) * step, {fill: "#c3d2c6", size: 11});
        STRINGS.forEach((name, index) => {
            const x = left + index * xStep;
            addLine(x, top, x, bottom, "#b8c8bb", 1.4 + index * .12);
            addText(name, x, height - 8, {anchor: "middle", size: 12});
            const fret = voicing.frets[index];
            if (fret === null) {
                addText("×", x, top - 10, {anchor: "middle", fill: "#ffb3a8", size: 16, weight: 700});
            } else if (fret === 0) {
                const open = document.createElementNS(NS, "circle");
                open.setAttribute("cx", x); open.setAttribute("cy", top - 15); open.setAttribute("r", 5);
                open.setAttribute("fill", "#101711"); open.setAttribute("stroke", "#dce9de"); open.setAttribute("stroke-width", 2); svg.append(open);
            } else {
                const y = top + (fret - start + .5) * step;
                const dot = document.createElementNS(NS, "circle");
                dot.setAttribute("cx", x); dot.setAttribute("cy", y); dot.setAttribute("r", 10);
                dot.setAttribute("fill", "#62df91"); dot.setAttribute("stroke", "#c4ffd4"); dot.setAttribute("stroke-width", 1); svg.append(dot);
                const finger = voicing.fingers[index];
                if (finger > 0) addText(String(finger), x, y + 3.5, {anchor: "middle", fill: "#092012", size: 11, weight: 700});
            }
        });
        return svg;
    }

    function play(voicing) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        const context = new AudioContextClass();
        const notes = voicing.frets.map((fret, string) => fret === null ? null : OPEN_MIDI[string] + fret).filter(midi => midi !== null);
        notes.forEach((midi, index) => {
            const oscillator = context.createOscillator(), gain = context.createGain();
            oscillator.type = "triangle";
            oscillator.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
            const time = context.currentTime + index * .04;
            gain.gain.setValueAtTime(.0001, time); gain.gain.exponentialRampToValueAtTime(.12, time + .02); gain.gain.exponentialRampToValueAtTime(.0001, time + 1.5);
            oscillator.connect(gain); gain.connect(context.destination); oscillator.start(time); oscillator.stop(time + 1.6);
        });
        setTimeout(() => context.close(), 1800);
    }

    window.ChordDiagram = { draw, play, fretStart };
})();
