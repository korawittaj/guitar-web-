(function() {
    const $ = id => document.getElementById(id);

    document.querySelectorAll(".nav-btn").forEach(button => {
        button.addEventListener("click", () => {
            document.querySelectorAll(".nav-btn").forEach(item => item.classList.remove("active"));
            button.classList.add("active");
            document.querySelectorAll(".page").forEach(page => page.classList.remove("active"));
            $("page-" + button.dataset.page).classList.add("active");
        });
    });

    // Keep the existing theory reference table; chord voicings now come only from data/chords.json.
    $("formulaTable").innerHTML = CHORD_TYPES.map(type => `
        <tr>
            <td>${type.name}</td>
            <td>${type.labels.join(" – ")}</td>
            <td>${type.intervals.map(i => NOTE_NAMES[i % 12]).join(" · ")}</td>
        </tr>
    `).join("");
})();
