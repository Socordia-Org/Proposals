(() => {
    const storageKey = 'socordia-proposals-topic';
    const rootFolders = new Set(['planned', 'experimental', 'draft', 'Rejected', '1.0']);

    function topicOf(link) {
        const url = new URL(link.href, document.baseURI);
        const root = new URL(typeof path_to_root === 'string' ? path_to_root : './', document.baseURI);
        if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) return null;
        const parts = decodeURIComponent(url.pathname.slice(root.pathname.length)).split('/');
        if (parts.length < 2 || !rootFolders.has(parts[0]) || !parts.at(-1).endsWith('.html')) return null;
        return parts.length > 2 ? parts.slice(1, -1).join('/') : 'general';
    }

    function label(topic) {
        return topic.split('/').map(part => part.split('-').map(word =>
            word.charAt(0).toUpperCase() + word.slice(1)).join(' ')).join(' / ');
    }

    function start() {
        const sidebar = document.querySelector('mdbook-sidebar-scrollbox');
        const chapter = sidebar?.querySelector('ol.chapter');
        if (!chapter) return;
        const entries = [...chapter.querySelectorAll('li.chapter-item')]
            .map(item => ({ item, link: item.querySelector(':scope > .chapter-link-wrapper > a[href]') }))
            .filter(entry => entry.link && topicOf(entry.link) !== null)
            .map(entry => ({ ...entry, topic: topicOf(entry.link) }));
        if (!entries.length) return;

        const control = document.createElement('div');
        control.className = 'topic-filter';
        const caption = document.createElement('label');
        caption.htmlFor = 'proposal-topic';
        caption.textContent = 'Filter by topic';
        const select = document.createElement('select');
        select.id = 'proposal-topic';
        const topics = [...new Set(entries.map(entry => entry.topic))].sort((a, b) => label(a).localeCompare(label(b)));
        for (const [value, text] of [['', 'All topics'], ...topics.map(topic => [topic, label(topic)])]) {
            const option = document.createElement('option');
            option.value = value;
            option.textContent = text;
            select.append(option);
        }
        control.append(caption, select);
        sidebar.prepend(control);

        let expanded = null;
        function apply() {
            const selected = select.value;
            if (selected && !expanded) {
                expanded = new Map([...chapter.querySelectorAll('li.chapter-item')].map(item =>
                    [item, item.classList.contains('expanded')]));
            }
            for (const entry of entries) entry.item.hidden = !!selected && entry.topic !== selected;
            const groups = [...chapter.querySelectorAll('li.chapter-item')].reverse();
            for (const group of groups) {
                const children = group.querySelector(':scope > ol.section');
                if (!children) continue;
                group.hidden = !!selected && ![...children.children].some(child => !child.hidden);
                if (selected && !group.hidden) group.classList.add('expanded');
            }
            if (!selected && expanded) {
                for (const [item, wasExpanded] of expanded) item.classList.toggle('expanded', wasExpanded);
                expanded = null;
            }
            try { sessionStorage.setItem(storageKey, selected); } catch { /* Storage is optional. */ }
        }
        try { select.value = sessionStorage.getItem(storageKey) || ''; } catch { /* Storage is optional. */ }
        select.addEventListener('change', apply);
        apply();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();
