// ============================================================
// VIEW.JS - Single GIF Page (Toggle & Tags Fix)
// ============================================================

let currentGif = null;
let currentVersion = 'captioned'; // 'captioned' ya 'normal'
let allGifCategories = { captioned: [], normal: [] };

function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
}

function getCategoryName(type, catId) {
    const list = allGifCategories[type] || [];
    const cat = list.find(c => c.id === catId);
    return cat ? cat.name : catId;
}

async function loadCategories() {
    try {
        const res = await fetch('categories.json');
        allGifCategories = await res.json();
    } catch (e) { /* ignore */ }
}

function formatSize(bytes) {
    if (!bytes || isNaN(bytes)) return '—';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(0) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
}

async function loadSize(url) {
    const el = document.getElementById('viewSize');
    if (!el) return;
    el.textContent = '...';
    try {
        const res = await fetch(url, { method: 'HEAD' });
        const len = parseInt(res.headers.get('Content-Length'));
        el.textContent = formatSize(len);
    } catch (e) {
        el.textContent = '—';
    }
}

function renderStickyGif(url, title) {
    const box = document.getElementById('viewGifSticky');
    if (!box) return;
    const isVideo = /\.(mp4|webm)(\?|$)/i.test(url);
    if (isVideo) {
        box.innerHTML = `<video src="${escapeHtml(url)}" autoplay loop muted playsinline controls></video>`;
    } else {
        box.innerHTML = `<img src="${escapeHtml(url)}" alt="${escapeHtml(title)}">`;
    }
}

// Tags render (Clickable - Category page pe le jayega)
function renderCategories(gif, type) {
    const box = document.getElementById('viewTags'); // HTML me id viewTags honi chahiye
    if (!box) return;
    
    const typeCats = (gif.categories || []).filter(c => c.startsWith(type === 'captioned' ? 'c-' : 'n-'));
    if (!typeCats.length) { box.innerHTML = ''; return; }
    
    box.innerHTML = '<span style="color:#ff9900;font-weight:bold;font-size:13px;margin-right:4px;">Tag:</span>' +
        typeCats.map(cid => {
            const catName = getCategoryName(type, cid);
            return `<span class="category-tag" onclick="window.location.href='index.html?type=${type}&category=${cid}&tab=categories'" style="cursor:pointer;">${escapeHtml(catName)}</span>`;
        }).join('');
}

function renderRelated(gif, type) {
    const grid = document.getElementById('viewRelatedGrid');
    if (!grid) return;

    // Sirf same type wale gifs ko filter karo
    let pool = gifsData.filter(g => g.id !== gif.id && g[type === 'captioned' ? 'url1' : 'url2']);
    
    // Categories match karne walon ko upar laao
    pool.sort((a, b) => {
        const aMatch = (a.categories || []).filter(c => (gif.categories || []).includes(c)).length;
        const bMatch = (b.categories || []).filter(c => (gif.categories || []).includes(c)).length;
        return bMatch - aMatch;
    });
    
    const related = pool.slice(0, 20);

    if (!related.length) {
        grid.innerHTML = '<p class="no-gifs-msg">No related GIFs.</p>';
        return;
    }

    grid.innerHTML = related.map(g => {
        const url = g[type === 'captioned' ? 'url1' : 'url2'];
        const title = g[type === 'captioned' ? 'title1' : 'title2'] || g.id;
        return `
            <a href="view.html?id=${encodeURIComponent(g.id)}&from=${type}" class="masonry-item">
                <img class="gif-thumb" src="${escapeHtml(url)}" alt="${escapeHtml(title)}" loading="lazy" onerror="this.src='https://via.placeholder.com/320x320?text=GIF'">
                <div class="gif-info">${escapeHtml(title)}</div>
            </a>
        `;
    }).join('');

    grid.querySelectorAll('.masonry-item').forEach(item => {
        const img = item.querySelector('.gif-thumb');
        if (!img) return;
        const apply = () => {
            const w = item.offsetWidth; if (!w) return;
            if (!img.naturalWidth) return;
            const imgH = w * (img.naturalHeight / img.naturalWidth);
            const infoH = item.querySelector('.gif-info')?.offsetHeight || 0;
            const span = Math.max(1, Math.ceil((imgH + infoH + 10) / 20));
            item.style.gridRowEnd = `span ${span}`;
        };
        if (img.complete && img.naturalWidth) { img.classList.add('loaded'); apply(); }
        else img.addEventListener('load', () => { img.classList.add('loaded'); apply(); }, { once: true });
    });
}

// 🔥 Toggle Logic (Caption <-> Normal smooth switch)
function toggleCaption() {
    if (!currentGif || !currentGif.url2) return;
    currentVersion = currentVersion === 'captioned' ? 'normal' : 'captioned';
    
    const toggle = document.getElementById('captionToggle');
    const stickyBox = document.getElementById('viewGifSticky');
    const titleEl = document.getElementById('viewTitle');

    toggle.classList.toggle('active', currentVersion === 'normal');

    const newUrl = currentVersion === 'captioned' ? currentGif.url1 : currentGif.url2;
    const newTitle = currentVersion === 'captioned' ? (currentGif.title1 || currentGif.id) : (currentGif.title2 || currentGif.id);

    // URL update (Bina reload)
    const url = new URL(window.location);
    url.searchParams.set('from', currentVersion);
    window.history.replaceState({}, '', url);

    // Smooth Fade
    stickyBox.style.opacity = '0';
    setTimeout(() => {
        renderStickyGif(newUrl, newTitle);
        titleEl.textContent = newTitle;
        stickyBox.style.opacity = '1';
        loadSize(newUrl);
        renderCategories(currentGif, currentVersion);
        renderRelated(currentGif, currentVersion);
    }, 200);
}

async function downloadCurrentGif() {
    if (!currentGif) return;
    const btn = document.getElementById('downloadBtn');
    const original = btn.textContent;
    btn.disabled = true;
    btn.textContent = '⏳...';

    const url = currentVersion === 'captioned' ? currentGif.url1 : currentGif.url2;
    const title = currentVersion === 'captioned' ? currentGif.title1 : currentGif.title2;

    try {
        const res = await fetch(url);
        const blob = await res.blob();
        const objectUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const ext = (url.match(/\.(gif|mp4|webm)(\?|$)/i) || [,'gif'])[1];
        a.href = objectUrl;
        a.download = `${currentGif.id}-${(title || 'gif').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.${ext}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(objectUrl);
        btn.textContent = '✅ Done';
    } catch (e) { btn.textContent = '❌ Fail'; }
    setTimeout(() => { btn.textContent = original; btn.disabled = false; }, 2000);
}

function goBackToGifs(e) {
    if (e) e.preventDefault();
    const url = sessionStorage.getItem('gifsReturnUrl') || 'index.html';
    sessionStorage.removeItem('gifsReturnUrl');
    window.location.href = url;
}

async function initView() {
    await loadCategories();

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (!id) { document.getElementById('viewTitle').textContent = '❌ GIF not found'; return; }

    currentGif = gifsData.find(g => g.id === id);
    if (!currentGif) { document.getElementById('viewTitle').textContent = '❌ GIF not found'; return; }

    // Type detect
    currentVersion = params.get('from') === 'normal' ? 'normal' : 'captioned';
    if (currentVersion === 'normal' && !currentGif.url2) currentVersion = 'captioned';

    const initialUrl = currentVersion === 'captioned' ? currentGif.url1 : currentGif.url2;
    const initialTitle = currentVersion === 'captioned' ? (currentGif.title1 || currentGif.id) : (currentGif.title2 || currentGif.id);

    document.title = `${initialTitle} - CandyLink69 GIFs`;
    const canonical = document.getElementById('dynamicCanonical');
    if (canonical) canonical.href = `https://candylink69.com/gifs/view.html?id=${encodeURIComponent(id)}`;

    renderStickyGif(initialUrl, initialTitle);
    document.getElementById('viewTitle').textContent = initialTitle;
    renderCategories(currentGif, currentVersion);
    loadSize(initialUrl);
    renderRelated(currentGif, currentVersion);

    // Toggle Button Setup
    if (currentGif.url2) {
        document.getElementById('toggleCaptionWrapper').style.display = 'block';
        if (currentVersion === 'normal') {
            document.getElementById('captionToggle').classList.add('active');
        }
    }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initView);
else initView();
