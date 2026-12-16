(function () {
    const SOURCE_HOST = "github.com";

    function isVerifiedSourceUrl(value) {
        try {
            const url = new URL(value);
            return url.protocol === "https:" && url.hostname === SOURCE_HOST &&
                url.pathname.startsWith("/szaza/guitar-chords-db-json/blob/");
        } catch (_) {
            return false;
        }
    }

    function createSourceLink(sourceUrl, label = "View Source") {
        if (!isVerifiedSourceUrl(sourceUrl)) return null;
        const link = document.createElement("a");
        link.className = "source-link";
        link.href = sourceUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = label;
        return link;
    }

    function appendSourceDetails(container, source, sourceUrl) {
        const details = document.createElement("div");
        details.className = "source-details";
        const website = document.createElement("p");
        website.textContent = `Source: ${source.name}`;
        const license = document.createElement("p");
        license.textContent = `License: ${source.license} · checked ${source.checkedAt}`;
        const credits = document.createElement("p");
        credits.textContent = `Credits: ${(source.upstreamCredits || []).join("; ")}`;
        details.append(website, license, credits);
        const link = createSourceLink(sourceUrl);
        if (link) details.append(link);
        container.append(details);
    }

    window.ChordSource = { isVerifiedSourceUrl, createSourceLink, appendSourceDetails };
})();
