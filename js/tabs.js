function renderTabs() {
    const bar = document.getElementById("tabBar");
    const spacer = bar.querySelector(".tab-spacer");

    bar.querySelectorAll(".tab").forEach(el => el.remove());

    conversations.forEach(conv => {
        const tab = document.createElement("div");
        tab.className = "tab" + (conv.id === activeId ? " active" : "");
        tab.innerHTML = `
            <span class="tab-title">${escapeHtml(conv.title)}</span>
            <span class="tab-close" data-id="${conv.id}">×</span>
        `;
        tab.addEventListener("click", (e) => {
            if (!e.target.classList.contains("tab-close")) {
                switchConversation(conv.id);
            }
        });
        tab.querySelector(".tab-close").addEventListener("click", (e) => {
            e.stopPropagation();
            deleteConversation(conv.id);
        });
        bar.insertBefore(tab, spacer);
    });
}
