// Tambah baris kolom baru
document.getElementById("btnAddField").addEventListener("click", () => {
    const wrapper = document.getElementById("columnMapping");
    const row = document.createElement("div");
    row.className = "field-row";
    row.innerHTML = `
        <input type="text" class="col-name" placeholder="Nama Kolom">
        <input type="text" class="col-selector" placeholder="Selector CSS">
        <button class="btn-remove">X</button>
    `;
    wrapper.appendChild(row);
    
    row
    .querySelector(".btn-remove")
    .addEventListener("click", () => row.remove());
});

// Proses Scrape
document.getElementById("btnScrape").addEventListener("click", async () => {
    const container = document.getElementById("selContainer").value;
    const rows = document.querySelectorAll(".field-row");
    const mapping = [];
    
    rows.forEach((row) => {
        const name = row.querySelector(".col-name").value;
        const selector = row.querySelector(".col-selector").value;
        if (name && selector) mapping.push({ name, selector });
    });
    
    if (!container || mapping.length === 0) {
        alert("Isi container dan minimal satu kolom!");
        return;
    }
    
    let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    chrome.scripting.executeScript(
        {
            target: { tabId: tab.id },
            func: executeDynamicScrape,
            args: [container, mapping],
        },
        (results) => {
            if (results && results[0].result) {
                downloadCSV(results[0].result);
            }
        },
    );
});

function executeDynamicScrape(containerSelector, columnMapping) {
    let results = [];
    document.querySelectorAll(containerSelector).forEach((item) => {
        let entry = {};
        columnMapping.forEach((m) => {
            // Mengambil text dari selector yang dikonfigurasi
            let val = item.querySelector(m.selector)?.innerText || "";
            entry[m.name] = val.replace(/\n/g, " ").trim(); // Bersihkan newline
        });
        results.push(entry);
    });
    return results;
}

function downloadCSV(data) {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]);
    const csvContent = [
        headers.join(";"),
        ...data.map((row) => headers.map((h) => `"${row[h]}"`).join(";")),
    ].join("\n");
    
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `scrape_result_${Date.now()}.csv`;
    a.click();
}

document.getElementById('openInstructions').addEventListener('click', (e) => {
    e.preventDefault();
    chrome.tabs.create({ url: chrome.runtime.getURL('petunjuk.html') });
});
