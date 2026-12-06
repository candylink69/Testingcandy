// ============================================================
// COMMON.JS - Menu, Social, Search, In-App Redirect
// ============================================================

// ========== IN-APP REDIRECT ==========
(function() {
    const ua = navigator.userAgent;
    const isTelegram = /Telegram/i.test(ua);
    const isInApp = /FBAN|FBAV|Instagram|Twitter|Snapchat|LinkedIn|Messenger|FBIOS|FB_IAB/i.test(ua);
    const currentUrl = window.location.href;
    const cleanUrl = currentUrl.replace(/^https?:\/\//, '');
    if (isTelegram || isInApp) {
        if (/Android/i.test(ua)) {
            window.location.href = 'intent://' + cleanUrl + '#Intent;scheme=https;action=android.intent.action.VIEW;end';
        } else if (/iPhone|iPad|iPod/i.test(ua)) {
            window.location.href = 'x-safari-https://' + cleanUrl;
        }
    }
})();

// ========== SMART PATH DETECTOR ==========
const isGifsPage = window.location.pathname.match(/\/gifs(\/|$)/);
const basePath = isGifsPage ? '../' : '';

// ========== GLOBAL FUNCTIONS ==========
function goToVideo(videoId) {
    window.location.href = basePath + 'video.html?v=' + videoId;
}
function goToCategory(categoryId) {
    window.location.href = basePath + 'list.html?category=' + categoryId;
}
function goToPage(url) {
    window.location.href = url;
}

function goToTab(tabName) {
    closeMenu();
    if (!isGifsPage && typeof switchTab === 'function') {
        switchTab(tabName);
    } else {
        window.location.href = basePath + 'index.html?tab=' + tabName;
    }
}

// ========== SIDE MENU FUNCTIONS ==========
function openMenu() {
    const overlay = document.getElementById('menuOverlay');
    const drawer = document.getElementById('menuDrawer');
    if (overlay) overlay.style.display = 'block';
    if (drawer) drawer.classList.add('open');
    document.body.style.overflow = 'hidden';
}
function closeMenu() {
    const overlay = document.getElementById('menuOverlay');
    const drawer = document.getElementById('menuDrawer');
    if (overlay) overlay.style.display = 'none';
    if (drawer) drawer.classList.remove('open');
    document.body.style.overflow = '';
}
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') closeMenu();
});

// ========== GIFs SUBMENU TOGGLE ==========
function toggleGifSubmenu(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    const sub = document.getElementById('gifSubmenu');
    const arrow = document.getElementById('gifSubmenuArrow');
    if (!sub) return;
    const isOpen = sub.style.display !== 'none';
    sub.style.display = isOpen ? 'none' : 'block';
    if (arrow) arrow.textContent = isOpen ? '▾' : '▴';
}

// Nested Submenu Toggle (Caption / Normal Categories ke liye)
function toggleSubSubmenu(listId, arrowId) {
    const list = document.getElementById(listId);
    const arrow = document.getElementById(arrowId);
    if (!list) return;
    const isOpen = list.style.display !== 'none';
    list.style.display = isOpen ? 'none' : 'block';
    if (arrow) arrow.textContent = isOpen ? '▾' : '▴';
}

// ========== CATEGORIES SUBMENU TOGGLE (NEW) ==========
function toggleCategorySubmenu(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    const sub = document.getElementById('categorySubmenu');
    const arrow = document.getElementById('categorySubmenuArrow');
    if (!sub) return;
    const isOpen = sub.style.display !== 'none';
    sub.style.display = isOpen ? 'none' : 'block';
    if (arrow) arrow.textContent = isOpen ? '▾' : '▴';
}

// ========== LOAD SIDE MENU ==========
function loadSideMenu() {
    const menuHTML = `
        <div id="menuOverlay" onclick="closeMenu()"></div>
        <div id="menuDrawer">
            <div id="menuHeader">
                <span class="menu-logo">
                <img src="${basePath}icons/android-chrome-192x192.png" class="menu-logo-img" alt="Logo" onerror="this.style.display='none'"> 
                CandyLink69
                </span>
                <span class="menu-close" onclick="closeMenu()">✕</span>
            </div>
            <ul id="menuNav">
                <li><a href="${basePath}index.html" class="menu-link" data-page="index">🏠 Home</a></li>
                <li><a href="${basePath}index.html?tab=categories" onclick="goToTab('categories'); return false;" class="menu-link" data-page="categories">📂 Categories</a></li>
                <li><a href="${basePath}index.html?tab=trending" onclick="goToTab('trending'); return false;" class="menu-link" data-page="trending">⚡ Trending</a></li>

                <li class="menu-has-submenu">
    <a href="${basePath}gifs/" class="menu-link" onclick="toggleGifSubmenu(event); return false;">
        <span>🎞️ GIFs</span>
        <span id="gifSubmenuArrow" class="submenu-arrow">▾</span>
    </a>
    <ul id="gifSubmenu" class="menu-submenu" style="display:none;">
        <li><a href="${basePath}gifs/" class="menu-link">🏠 GIFs Home</a></li>
        <li><a href="${basePath}gifs/?type=captioned" class="menu-link">💬 Caption GIFs</a></li>
        <li><a href="${basePath}gifs/?type=normal" class="menu-link">🖼️ Normal GIFs</a></li>
        
        <!-- NAYA: Caption Categories Nested -->
        <li class="submenu-heading-toggle" onclick="toggleSubSubmenu('gifCaptionCatsList', 'gifCaptionArrow')">
            <span>📁 Caption Categories</span>
            <span id="gifCaptionArrow" class="submenu-arrow">▾</span>
        </li>
        <li><ul id="gifCaptionCatsList" class="nested-submenu" style="display:none;"></ul></li>
        
        <!-- NAYA: Normal Categories Nested -->
        <li class="submenu-heading-toggle" onclick="toggleSubSubmenu('gifNormalCatsList', 'gifNormalArrow')">
            <span>📁 Normal Categories</span>
            <span id="gifNormalArrow" class="submenu-arrow">▾</span>
        </li>
        <li><ul id="gifNormalCatsList" class="nested-submenu" style="display:none;"></ul></li>
    </ul>
</li>

                <li class="menu-has-submenu">
                    <a href="#" class="menu-link" onclick="toggleCategorySubmenu(event); return false;">
                        <span>📁 ALL CATEGORIES</span>
                        <span id="categorySubmenuArrow" class="submenu-arrow">▾</span>
                    </a>
                    <ul id="categorySubmenu" class="menu-submenu" style="display:none;">
                        <li id="menuCategoryList" class="menu-grid-2col"></li>
                    </ul>
                </li>
            </ul>
            
            <div id="menuSocial" style="justify-content: center;">
                <a href="https://t.me/candylink6" target="_blank" class="social-icon telegram" aria-label="Join our Telegram channel"><i class="fab fa-telegram-plane"></i></a>
            </div>
        </div>
    `;

    const menuContainer = document.getElementById('sideMenu');
    if (menuContainer) {
        menuContainer.innerHTML = menuHTML;
    }

    // Video Categories Load (2 Column me)
    fetch(basePath + 'data/categories.json')
        .then(response => response.json())
        .then(categories => {
            const list = document.getElementById('menuCategoryList');
            if (!list) return;
            list.innerHTML = '';
            categories.forEach(cat => {
                // <li> ki jagah direct <a> use kiya hai grid ke liye
                list.innerHTML += `<a href="${basePath}list.html?category=${cat.id}" class="menu-link">▶ ${cat.name}</a>`;
            });
        })
        .catch(err => {
            const list = document.getElementById('menuCategoryList');
            if (list) list.innerHTML = '<span style="color:#888; padding:10px;">⚠️ Error loading</span>';
        });

    // GIFs Categories Load
    fetch(basePath + 'gifs/categories.json')
    .then(r => r.ok ? r.json() : { captioned: [], normal: [] })
    .then(cats => {
        const cEl = document.getElementById('gifCaptionCatsList');
        const nEl = document.getElementById('gifNormalCatsList');
        if (cEl) cEl.innerHTML = (cats.captioned || []).map(c => `<li><a href="${basePath}gifs/?type=captioned&category=${encodeURIComponent(c.id)}" class="menu-link">▶ ${c.name}</a></li>`).join('');
        if (nEl) nEl.innerHTML = (cats.normal || []).map(c => `<li><a href="${basePath}gifs/?type=normal&category=${encodeURIComponent(c.id)}" class="menu-link">▶ ${c.name}</a></li>`).join('');
    })
        .catch(() => {});

    highlightActiveMenu();
            }

// ========== ACTIVE LINK HIGHLIGHT ==========
function highlightActiveMenu() {
    const path = window.location.pathname;
    document.querySelectorAll('#menuNav .menu-link').forEach(link => link.classList.remove('active-link'));

    if (isGifsPage) {
        const gifsLink = document.querySelector('#menuNav [data-page="gifs"]');
        if (gifsLink) gifsLink.classList.add('active-link');
        const sub = document.getElementById('gifSubmenu');
        const arrow = document.getElementById('gifSubmenuArrow');
        if (sub) sub.style.display = 'block';
        if (arrow) arrow.textContent = '▴';
        return;
    }

    const currentPage = path.split('/').pop() || 'index.html';
    document.querySelectorAll('#menuNav .menu-link').forEach(link => {
        const href = link.getAttribute('href') || '';
        if (href.endsWith(currentPage) || (currentPage === '' && href.includes('index.html'))) {
            link.classList.add('active-link');
        }
    });
}

// ========== LOAD HEADER (Sirf Title) ==========
function loadHeader() {
    const container = document.getElementById('headerContainer');
    if (!container) return;
    
    // alt="" kar diya taaki text na dikhe, aur onerror se toota icon bhi hat jayega
    container.innerHTML = `
        <div class="title">
            <img src="${basePath}icons/android-chrome-192x192.png" 
                 class="header-inline-logo" 
                 alt="" 
                 onerror="this.style.display='none'"> 
            CandyLink69
        </div>
    `;
}

// ========== LOAD SOCIAL (Sirf Telegram Line) ==========
function loadSocial() {
    const container = document.getElementById('socialContainer');
    if (!container) return;

    // Sirf text aur icon, koi back button nahi
    container.innerHTML = `
        <div class="social-inline-row" style="display: flex; align-items: center; justify-content: center; gap: 4px; margin: 0 0;">
            <span style="font-size: 11px; color: #ffcc88;">✨For the latest updates, you can join with us on Telegram👉🏻</span>
            <a href="https://t.me/candylink6" target="_blank" class="social-icon telegram" style="width: 22px; height: 22px; font-size: 18px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;"><i class="fab fa-telegram-plane"></i></a>
        </div>
    `;
}

// ========== LOAD SEARCH ==========
function loadSearchBar() {
    const container = document.getElementById('searchContainer');
    if (!container) return;
    const placeholder = isGifsPage ? '🔍 Search GIFs...' : '🔍 Search videos...';
    container.innerHTML = `
        <div class="sticky-search" style="margin: 0 -12px 2px -12px; padding: 0 12px 2px;">
            <div class="search-container">
                <input type="text" class="search-box" id="searchInput" placeholder="${placeholder}" autocomplete="off">
                <div id="searchResults"></div>
            </div>
        </div>
    `;
    setupSearchLogic();
}

// ========== SEARCH LOGIC ==========
// ========== SEARCH LOGIC (For Videos) ==========
function setupSearchLogic() {
    if (isGifsPage) return; // GIFs page pe ye video search nahi chalega

    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    if (!searchInput) return;
    
    searchInput.addEventListener('input', function() {
        const query = this.value.toLowerCase().trim();
        if (query.length < 2) { searchResults.style.display = 'none'; return; }
        
        if (typeof videos === 'undefined' || !videos.length) {
            searchResults.innerHTML = '<div style="padding:15px;color:#888;">Loading...</div>';
            searchResults.style.display = 'block';
            return;
        }

        // Video ko ID, Title aur Category se filter karna
        const filtered = videos.filter(v => 
            v.id.toLowerCase().includes(query) || 
            (v.title && v.title.toLowerCase().includes(query)) || 
            (v.categories && v.categories.some(c => c.toLowerCase().includes(query)))
        );

        if (filtered.length === 0) {
            searchResults.innerHTML = '<div style="padding:15px;color:#888;">No videos found</div>';
            searchResults.style.display = 'block';
            return;
        }

        // Highlight Function (Jo word type kiya wo yellow hoga)
        const highlight = (text) => {
            const regex = new RegExp(`(${query})`, 'gi');
            return text.replace(regex, '<span style="color:#ffcc00; font-weight:bold;">$1</span>');
        };
        
        let html = '';
        filtered.slice(0, 10).forEach(v => {
            html += `<div class="search-result-item" onclick="goToVideo('${v.id}')">
                <div class="search-video-id">${highlight(v.id)}</div>
                ${v.title ? `<div class="search-video-title" style="color:#ccc;font-size:12px;">${highlight(v.title.substring(0, 50))}</div>` : ''}
            </div>`;
        });
        searchResults.innerHTML = html;
        searchResults.style.display = 'block';
    });
    
    document.addEventListener('click', function(e) {
        const container = document.querySelector('.search-container');
        if (container && !container.contains(e.target)) {
            if (searchResults) searchResults.style.display = 'none';
        }
    });
}

// ========== INJECT MENU BUTTON ==========
function injectMenuButton() {
    if (document.getElementById('menuToggleBtn')) return;
    const btn = document.createElement('div');
    btn.id = 'menuToggleBtn';
    btn.innerHTML = '☰';
    btn.onclick = function(e) {
        e.stopPropagation();
        const drawer = document.getElementById('menuDrawer');
        if (drawer && drawer.classList.contains('open')) closeMenu(); else openMenu();
    };
    document.body.prepend(btn);
}

// ========== INIT ==========
function initCommon() {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initCommon);
        return;
    }
    loadHeader();
    loadSocial();
    loadSearchBar();
    loadSideMenu();
    injectMenuButton();
}
initCommon();
