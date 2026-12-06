const GIFS_PER_PAGE = 20;
let allGifCategories = { captioned: [], normal: [] };
let currentType = null;
let currentCategory = null;
let currentPage = 1;
let currentTab = 'latest';
let filteredGifs = [];
let processedGifs = [];
let homeLoaded = 0;
let touchStartX = 0, touchStartY = 0;
const SWIPE_THRESHOLD = 80;

function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
}

function toggleSearch() {
    const wrapper = document.getElementById('searchWrapper');
    if (wrapper.style.display === 'none') {
        wrapper.style.display = 'block';
        document.getElementById('homeSearchInput').focus();
    } else {
        wrapper.style.display = 'none';
    }
}

async function loadCategories() {
    try {
        const res = await fetch('categories.json');
        allGifCategories = await res.json();
    } catch (e) { allGifCategories = { captioned: [], normal: [] }; }
}

function getCategoryName(type, catId) {
    const list = allGifCategories[type] || [];
    const cat = list.find(c => c.id === catId);
    return cat ? cat.name : catId;
}

function processGifsData() {
    processedGifs = [];
    gifsData.forEach(gif => {
        if (gif.url1) {
            processedGifs.push({
                id: gif.id, baseId: gif.id, type: 'captioned', title: gif.title1 || gif.id,
                url: gif.url1, categories: (gif.categories || []).filter(c => c.startsWith('c-')), thumb: gif.url1
            });
        }
        if (gif.url2) {
            processedGifs.push({
                id: gif.id + '_normal', baseId: gif.id, type: 'normal', title: gif.title2 || gif.id,
                url: gif.url2, categories: (gif.categories || []).filter(c => c.startsWith('n-')), thumb: gif.url2
            });
        }
    });
}

// 🔥 Search Logic Setup (Common for both Home and Section)
function setupGifSearch(inputId, resultsId) {
    const input = document.getElementById(inputId);
    const results = document.getElementById(resultsId);
    if (!input || !results) return;

    input.addEventListener('input', function() {
        const q = this.value.toLowerCase().trim();
        if (q.length < 2) { results.style.display = 'none'; return; }

        let matchedCats = [];
        for (const type of ['captioned', 'normal']) {
            const cats = allGifCategories[type] || [];
            cats.forEach(cat => {
                if (cat.name.toLowerCase().includes(q)) matchedCats.push({ ...cat, type });
            });
        }

        const matchedGifs = processedGifs.filter(g => g.title.toLowerCase().includes(q));

        if (matchedCats.length === 0 && matchedGifs.length === 0) {
            results.innerHTML = '<div style="padding:15px;color:#888;text-align:center;">No results found</div>';
            results.style.display = 'block';
            return;
        }

        const highlight = (text) => {
            const regex = new RegExp(`(${q})`, 'gi');
            return text.replace(regex, '<span style="color:#ffcc00; font-weight:bold;">$1</span>');
        };

        let html = '';
        if (matchedCats.length > 0) {
            html += '<div style="padding: 8px 12px; font-size: 11px; color: #ff9900; font-weight: bold; background: rgba(255,255,255,0.05);">CATEGORIES</div>';
            matchedCats.slice(0, 4).forEach(cat => {
                html += `<div class="search-result-item" onclick="window.location.href='index.html?type=${cat.type}&category=${cat.id}&tab=categories'">
                    <div style="font-size: 14px; color: #fff;">📁 ${highlight(cat.name)}</div>
                </div>`;
            });
        }

        if (matchedGifs.length > 0) {
            html += '<div style="padding: 8px 12px; font-size: 11px; color: #ff9900; font-weight: bold; background: rgba(255,255,255,0.05);">GIFS</div>';
            matchedGifs.slice(0, 6).forEach(g => {
                html += `<div class="search-result-item" onclick="window.location.href='view.html?id=${g.baseId}&from=${g.type}'">
                    <div style="font-size: 14px; color: #fff;">🎞️ ${highlight(g.title)}</div>
                </div>`;
            });
        }

        results.innerHTML = html;
        results.style.display = 'block';
    });

    document.addEventListener('click', e => {
        if (!input.contains(e.target) && !results.contains(e.target)) results.style.display = 'none';
    });
}

function adjustMasonryItem(item) {
    const img = item.querySelector('.gif-thumb');
    if (!img) return;
    const apply = () => {
        const cardWidth = item.offsetWidth;
        if (!cardWidth) return;
        let imgH = cardWidth;
        if (img.naturalWidth && img.naturalHeight) {
            imgH = cardWidth * (img.naturalHeight / img.naturalWidth);
            img.style.height = `${imgH}px`; img.style.aspectRatio = 'auto';
        } else { img.style.height = `${imgH}px`; }
        const infoH = item.querySelector('.gif-info')?.offsetHeight || 0;
        item.style.gridRowEnd = `span ${Math.max(1, Math.ceil((imgH + infoH + 6) / 16))}`;
    };
    if (img.complete && img.naturalWidth) apply();
    else { img.addEventListener('load', apply, { once: true }); setTimeout(apply, 1200); }
}

function applyMasonry(gridEl) {
    if (!gridEl) return;
    gridEl.querySelectorAll('.masonry-item').forEach(adjustMasonryItem);
}

function gifCardHtml(gif) {
    return `
        <a href="view.html?id=${encodeURIComponent(gif.baseId)}&from=${gif.type}" class="masonry-item">
            <img class="gif-thumb" src="${escapeHtml(gif.thumb)}" alt="${escapeHtml(gif.title)}" loading="lazy" onerror="this.src='https://via.placeholder.com/320x320?text=GIF'">
            <div class="gif-info">${escapeHtml(gif.title)}</div>
        </a>`;
}

function renderHome() {
    const grid = document.getElementById('homeMixedGrid');
    if (!grid) return;
    const captioned = processedGifs.filter(g => g.type === 'captioned');
    const normal = processedGifs.filter(g => g.type === 'normal');
    const mixed = [];
    let i = 0, j = 0;
    while (i < captioned.length || j < normal.length) {
        if (i < captioned.length) mixed.push(captioned[i++]);
        if (j < normal.length) mixed.push(normal[j++]);
    }
    const slice = mixed.slice(0, homeLoaded + GIFS_PER_PAGE);
    homeLoaded = slice.length;
    grid.innerHTML = slice.map(gifCardHtml).join('') || '<p class="no-gifs-msg">😔 No GIFs available.</p>';
    applyMasonry(grid);
    const btn = document.getElementById('homeLoadMoreBtn');
    if (btn) btn.style.display = (homeLoaded >= mixed.length) ? 'none' : 'inline-block';
}

function loadMoreHome() {
    renderHome();
    window.scrollTo({ top: document.body.scrollHeight - window.innerHeight - 100, behavior: 'smooth' });
}

function renderSection() {
    if (!currentType) return;
    const heading = document.getElementById('sectionHeading');
    const tabsWrapper = document.getElementById('tabsWrapper');
    const swipeInd = document.getElementById('swipeIndicator');
    const backToCatContainer = document.getElementById('backToCatContainer');

    if (currentCategory) {
        const catName = getCategoryName(currentType, currentCategory);
        heading.textContent = `📁 ${catName}`;
        document.title = `${catName} - CandyLink69`;
        if (backToCatContainer) backToCatContainer.innerHTML = `<a href="?type=${currentType}&tab=categories" class="back-btn" style="padding: 4px 10px; font-size: 11px;">Categories →</a>`;
        tabsWrapper.style.display = 'none'; swipeInd.style.display = 'none';
        filteredGifs = processedGifs.filter(g => g.type === currentType && g.categories.includes(currentCategory));
        renderSectionLatest();
    } else {
        heading.textContent = currentType === 'captioned' ? '💬 Caption GIFs' : '🖼️ Normal GIFs';
        document.title = (currentType === 'captioned' ? 'Caption GIFs' : 'Normal GIFs') + ' - CandyLink69';
        if (backToCatContainer) backToCatContainer.innerHTML = '';
        tabsWrapper.style.display = 'block'; swipeInd.style.display = 'block';
        filteredGifs = processedGifs.filter(g => g.type === currentType);
        renderSectionLatest();
        renderSectionCategories();
    }
}

function renderSectionLatest() {
    const grid = document.getElementById('sectionLatestGrid');
    if (!grid) return;
    const totalPages = Math.max(1, Math.ceil(filteredGifs.length / GIFS_PER_PAGE));
    if (currentPage > totalPages) currentPage = totalPages;
    const slice = filteredGifs.slice((currentPage - 1) * GIFS_PER_PAGE, currentPage * GIFS_PER_PAGE);
    grid.innerHTML = slice.map(gifCardHtml).join('') || '<p class="no-gifs-msg">😔 No GIFs found.</p>';
    applyMasonry(grid);
    renderSectionPagination(totalPages);
}

function renderSectionPagination(totalPages) {
    const pag = document.getElementById('sectionPagination');
    if (!pag) return;
    if (totalPages <= 1 || currentCategory) { pag.innerHTML = ''; return; }
    let html = `<button class="pagination-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="gotoSectionPage(${currentPage - 1})">◀ PREV</button>`;
    html += `<button class="page-num active-page">${currentPage}</button>`;
    html += `<button class="pagination-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="gotoSectionPage(${currentPage + 1})">NEXT ▶</button>`;
    pag.innerHTML = html;
}

function gotoSectionPage(p) { currentPage = Math.max(1, p); renderSectionLatest(); window.scrollTo({ top: 0, behavior: 'smooth' }); }

function renderSectionCategories() {
    const grid = document.getElementById('sectionCategoriesGrid');
    if (!grid) return;
    const cats = allGifCategories[currentType] || [];
    if (!cats.length) { grid.innerHTML = '<p class="no-gifs-msg" style="grid-column:1/-1">No categories.</p>'; return; }
    grid.innerHTML = cats.map(cat => {
        const count = processedGifs.filter(g => g.type === currentType && g.categories.includes(cat.id)).length;
        const thumb = cat.thumb || 'https://via.placeholder.com/320x180?text=Category';
        return `
            <div class="category-card" onclick="selectSectionCategory('${escapeHtml(cat.id)}')">
                <img src="${thumb}" class="category-thumb" alt="${escapeHtml(cat.name)}" loading="lazy" onerror="this.src='https://via.placeholder.com/320x180?text=No+Image'">
                <div class="video-count" style="position:absolute; top:5px; right:5px;">${count} gifs</div>
                <div class="category-name">${escapeHtml(cat.name)}</div>
            </div>
        `;
    }).join('');
}

function selectSectionCategory(catId) { const url = new URL(window.location); url.searchParams.set('category', catId); window.location.href = url.toString(); }

function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('#gifsSectionView .tab-btn').forEach(btn => btn.classList.toggle('active', btn.getAttribute('data-tab') === tab));
    document.getElementById('sectionLatestPanel').classList.toggle('active-panel', tab === 'latest');
    document.getElementById('sectionCategoriesPanel').classList.toggle('active-panel', tab === 'categories');
    if (tab === 'latest') {
        setTimeout(() => applyMasonry(document.getElementById('sectionLatestGrid')), 50);
    }
}

function handleTouchStart(e) { touchStartX = e.changedTouches[0].screenX; touchStartY = e.changedTouches[0].screenY; }
function handleTouchEnd(e) {
    const dx = e.changedTouches[0].screenX - touchStartX, dy = e.changedTouches[0].screenY - touchStartY;
    if (Math.abs(dy) > Math.abs(dx) || Math.abs(dx) < SWIPE_THRESHOLD) return;
    if (dx > 0 && currentTab === 'categories') switchTab('latest'); else if (dx < 0 && currentTab === 'latest') switchTab('categories');
}

async function initGifs() {
    await loadCategories();
    processGifsData();

    const params = new URLSearchParams(window.location.search);
    currentType = params.get('type');
    currentCategory = params.get('category');
    currentPage = parseInt(params.get('page')) || 1;
    if (params.get('tab') === 'categories') currentTab = 'categories';

    if (currentType === 'captioned' || currentType === 'normal') {
        document.getElementById('gifsHomeView').style.display = 'none';
        document.getElementById('gifsSectionView').style.display = 'block';
        renderSection();
        
        // Setup search for Section
        setupGifSearch('sectionSearchInput', 'sectionSearchResults');
        
        document.querySelectorAll('#gifsSectionView .tab-btn').forEach(btn => btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab'))));
        if (currentTab === 'categories') switchTab('categories');
        const secView = document.getElementById('gifsSectionView');
        secView.addEventListener('touchstart', handleTouchStart, { passive: true });
        secView.addEventListener('touchend', handleTouchEnd);
        window.addEventListener('resize', () => applyMasonry(document.getElementById('sectionLatestGrid')));
    } else {
        document.getElementById('gifsSectionView').style.display = 'none';
        document.getElementById('gifsHomeView').style.display = 'block';
        renderHome();
        
        // Setup search for Home
        setupGifSearch('homeSearchInput', 'homeSearchResults');
        
        window.addEventListener('resize', () => applyMasonry(document.getElementById('homeMixedGrid')));
    }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initGifs); else initGifs();
