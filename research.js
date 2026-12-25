async function searchDuckDuckGo(query) {
    try {
        const url =
            "https://html.duckduckgo.com/html/?q=" +
            encodeURIComponent(query);

        const response = await fetch(url, {
            headers: {
                "User-Agent": "Mozilla/5.0"
            },
            signal: AbortSignal.timeout(12000)
        });

        if (!response.ok) return [];

        const html = await response.text();

        const results = [];
        const regex =
            /class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;

        let match;

        while ((match = regex.exec(html)) !== null &&
               results.length < 6) {

            const title = match[2]
                .replace(/<[^>]+>/g, "")
                .replace(/&amp;/g, "&")
                .trim();

            const link = match[1];

            if (title && link) {
                results.push({
                    title,
                    url: link,
                    source: "DuckDuckGo"
                });
            }
        }

        return results;

    } catch (error) {
        console.error("Search error:", error);
        return [];
    }
}

async function searchWikipedia(query) {
    try {
        const url =
            "https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=" +
            encodeURIComponent(query) +
            "&format=json";

        const response = await fetch(url, {
            signal: AbortSignal.timeout(10000)
        });

        if (!response.ok) return [];

        const data = await response.json();

        return (data.query?.search || []).slice(0, 4).map(item => ({
            title: item.title,
            snippet: item.snippet.replace(/<[^>]+>/g, ""),
            url: "https://en.wikipedia.org/wiki/" +
                encodeURIComponent(item.title.replace(/ /g, "_")),
            source: "Wikipedia"
        }));

    } catch (error) {
        console.error("Wikipedia error:", error);
        return [];
    }
}

async function researchTopic(query) {
    const [webResults, wikiResults] = await Promise.all([
        searchDuckDuckGo(query),
        searchWikipedia(query)
    ]);

    return {
        query,
        results: [...webResults, ...wikiResults],
        youtube: "https://www.youtube.com/results?search_query=" +
            encodeURIComponent(query),
        timestamp: new Date().toISOString()
    };
}

module.exports = {
    researchTopic
};
