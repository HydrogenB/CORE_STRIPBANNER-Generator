        let bannerData = {
            enable: true,
            stripBanner: []
        };
        let prettyPrint = true;
        let sortable = null;
        
        // Preview language settings
        let previewLangA = 'TH';
        let previewLangB = 'EN';
        let previewScale = 0.5; // Default to 0.5x as displayed
        
        // Undo/Redo system
        let history = [];
        let historyIndex = -1;
        const MAX_HISTORY = 10;

        // Theme
        let currentTheme = 'light';

        function updateUndoRedoButtons() {
            const undoBtn = document.getElementById("undoBtn");
            const redoBtn = document.getElementById("redoBtn");

            if (!undoBtn || !redoBtn) {
                return;
            }

            undoBtn.disabled = historyIndex <= 0;
            redoBtn.disabled = historyIndex >= history.length - 1;
        }

        // Initialize
        document.addEventListener('DOMContentLoaded', () => {
            loadTheme();
            setPreviewNow();
            loadFromLocalStorage();
            loadPreviewLanguages();
            initSortable();
            initResizer();
            initKeyboardShortcuts();
            saveState(); // Save initial state
            updateUndoRedoButtons();
            
            // Re-initialize Lucide icons after dynamic content
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
        });

        // Theme functions
        function loadTheme() {
            const savedTheme = localStorage.getItem('theme') || 'light';
            setTheme(savedTheme);
        }

        function setTheme(theme) {
            currentTheme = theme;
            document.documentElement.setAttribute('data-theme', theme);
            localStorage.setItem('theme', theme);
            updateThemeIcon();
        }

        function toggleTheme() {
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            setTheme(newTheme);
            showToast(`Switched to ${newTheme} mode`, 'success');
        }

        function updateThemeIcon() {
            const themeToggle = document.getElementById('themeToggle');
            if (themeToggle) {
                const icon = themeToggle.querySelector('i');
                if (icon) {
                    icon.setAttribute('data-lucide', currentTheme === 'light' ? 'moon' : 'sun');
                    if (typeof lucide !== 'undefined') {
                        lucide.createIcons();
                    }
                }
            }
        }

        // Preview collapse
        function togglePreviewCollapse() {
            const preview = document.getElementById('previewSection');
            const icon = document.getElementById('previewCollapseIcon');
            
            if (preview) {
                preview.classList.toggle('collapsed');
                if (icon) {
                    icon.setAttribute('data-lucide', preview.classList.contains('collapsed') ? 'panel-left-open' : 'panel-left-close');
                    if (typeof lucide !== 'undefined') {
                        lucide.createIcons();
                    }
                }
            }
        }

        // Search/Filter functionality
        function filterBanners() {
            const searchInput = document.getElementById('searchInput');
            const searchClear = document.getElementById('searchClear');
            const query = searchInput.value.toLowerCase().trim();
            
            // Show/hide clear button
            if (searchClear) {
                searchClear.style.display = query ? 'flex' : 'none';
            }
            
            const cards = document.querySelectorAll('.banner-card');
            cards.forEach((card, index) => {
                const banner = bannerData.stripBanner[index];
                if (!banner) return;
                
                const matchesId = banner.id?.toLowerCase().includes(query);
                const matchesUrl = banner.urlLink?.url?.toLowerCase().includes(query);
                
                if (query === '' || matchesId || matchesUrl) {
                    card.style.display = '';
                    card.style.animation = 'fadeIn 0.2s ease';
                } else {
                    card.style.display = 'none';
                }
            });
        }

        function clearSearch() {
            const searchInput = document.getElementById('searchInput');
            const searchClear = document.getElementById('searchClear');
            
            if (searchInput) {
                searchInput.value = '';
                filterBanners();
            }
            if (searchClear) {
                searchClear.style.display = 'none';
            }
        }

        // Keyboard shortcuts modal
        function openShortcutsModal() {
            const modal = document.getElementById('shortcutsModal');
            if (modal) {
                modal.style.display = 'flex';
                if (typeof lucide !== 'undefined') {
                    lucide.createIcons();
                }
            }
        }

        function closeShortcutsModal() {
            const modal = document.getElementById('shortcutsModal');
            if (modal) {
                modal.style.display = 'none';
            }
        }

        // File input handler
        document.getElementById('fileInput').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const json = JSON.parse(event.target.result);
                        bannerData = json;
                        saveToLocalStorage();
                        renderBanners();
                        updatePreview();
                        showToast('JSON loaded successfully', 'success');
                    } catch (error) {
                        showToast('Invalid JSON file: ' + error.message, 'error');
                    }
                };
                reader.readAsText(file);
            }
        });

        function loadPreviewLanguages() {
            const saved = localStorage.getItem('previewLanguages');
            if (saved) {
                try {
                    const settings = JSON.parse(saved);
                    previewLangA = settings.langA || 'TH';
                    previewLangB = settings.langB || 'EN';
                    previewScale = settings.scale || 0.5;
                } catch (e) {
                    console.error('Failed to load preview languages', e);
                }
            }
            
            // Set the select values
            const langASelect = document.getElementById('langASelect');
            const langBSelect = document.getElementById('langBSelect');
            const scaleSelect = document.getElementById('scaleSelect');
            
            if (langASelect) langASelect.value = previewLangA;
            if (langBSelect) langBSelect.value = previewLangB;
            if (scaleSelect) scaleSelect.value = previewScale;
            
            // Update the header text
            updatePreviewSizeText();
        }

        function savePreviewLanguages() {
            const settings = {
                langA: previewLangA,
                langB: previewLangB,
                scale: previewScale
            };
            localStorage.setItem('previewLanguages', JSON.stringify(settings));
        }

        function updatePreviewLanguages() {
            const langASelect = document.getElementById('langASelect');
            const langBSelect = document.getElementById('langBSelect');
            
            if (langASelect) previewLangA = langASelect.value;
            if (langBSelect) previewLangB = langBSelect.value;
            
            savePreviewLanguages();
            updatePreviewSizeText();
            updatePreview();
        }

        function updatePreviewScale() {
            const scaleSelect = document.getElementById('scaleSelect');
            
            if (scaleSelect) {
                previewScale = parseFloat(scaleSelect.value);
            }
            
            savePreviewLanguages();
            updatePreviewSizeText();
            updatePreview();
        }

        function updatePreviewSizeText() {
            const label = document.getElementById('previewSizeText');
            if (!label) {
                return;
            }

            const baseWidth = 1074;
            const baseHeight = 240;
            const displayWidth = Math.round(baseWidth * previewScale);
            const displayHeight = Math.round(baseHeight * previewScale);

            label.textContent = 'Banner Size: ' + baseWidth + 'x' + baseHeight + ' px (' + previewLangA + ' + ' + previewLangB + ' at ' + previewScale + 'x -> ' + displayWidth + 'x' + displayHeight + ' px)';
        }


        function validateImage(url, callback) {
            if (!url) {
                callback({ valid: false, reason: 'Missing' });
                return;
            }
            
            const img = new Image();
            img.onload = () => {
                const width = img.naturalWidth;
                const height = img.naturalHeight;
                const aspectRatio = width / height;
                const targetRatio = 9 / 2; // 4.5
                const ratioTolerance = 0.02; // 2%
                
                let valid = true;
                let reason = '1074x240, 9:2';
                
                // Check minimum size
                if (width < 1074 || height < 240) {
                    valid = false;
                    reason = `Too small (${width}x${height})`;
                }
                // Check aspect ratio
                else if (Math.abs(aspectRatio - targetRatio) > targetRatio * ratioTolerance) {
                    valid = false;
                    reason = `Not 9:2 (got ${width}x${height})`;
                }
                
                callback({ valid, reason, width, height });
            };
            
            img.onerror = () => {
                callback({ valid: false, reason: 'Missing' });
            };
            
            img.src = url;
        }

        function createValidationChip(validation) {
            const className = validation.valid ? 'validation-chip-valid' : 'validation-chip-warning';
            const icon = validation.valid ? '' : '';
            return `<div class="${className}">${icon} ${validation.reason}</div>`;
        }

        function initSortable() {
            const list = document.getElementById('bannerList');
            sortable = Sortable.create(list, {
                animation: 150,
                handle: '.banner-card-header',
                ghostClass: 'dragging',
                onEnd: (evt) => {
                    const items = Array.from(evt.from.children);
                    const newOrder = [];
                    items.forEach(item => {
                        const index = parseInt(item.dataset.index);
                        if (!isNaN(index)) {
                            newOrder.push(bannerData.stripBanner[index]);
                        }
                    });
                    bannerData.stripBanner = newOrder;
                    saveState();
                    saveToLocalStorage();
                    renderBanners();
                    updatePreview();
                }
            });
        }

        function initKeyboardShortcuts() {
            document.addEventListener('keydown', (e) => {
                // Don't trigger shortcuts when typing in inputs
                if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                    return;
                }
                
                // Undo: Ctrl+Z or Cmd+Z
                if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
                    e.preventDefault();
                    undo();
                }
                // Redo: Ctrl+Y or Ctrl+Shift+Z or Cmd+Y or Cmd+Shift+Z
                else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'Z' && e.shiftKey))) {
                    e.preventDefault();
                    redo();
                }
                // Download: Ctrl+S or Cmd+S
                else if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                    e.preventDefault();
                    downloadJSON();
                }
                // Show shortcuts: ?
                else if (e.key === '?') {
                    e.preventDefault();
                    openShortcutsModal();
                }
                // Escape to close modal
                else if (e.key === 'Escape') {
                    closeShortcutsModal();
                }
            });
        }

        function initResizer() {
            const resizer = document.getElementById('resizer');
            const preview = document.querySelector('.preview-section');
            const mainContent = document.querySelector('.main-content');
            let isResizing = false;
            let startX;
            let startWidth;

            resizer.addEventListener('mousedown', (e) => {
                isResizing = true;
                startX = e.clientX;
                startWidth = preview.offsetWidth;
                resizer.classList.add('active');
                document.body.style.cursor = 'ew-resize';
                document.body.style.userSelect = 'none';
            });

            document.addEventListener('mousemove', (e) => {
                if (!isResizing) return;
                
                const deltaX = e.clientX - startX;
                const newWidth = Math.max(300, Math.min(startWidth + deltaX, mainContent.offsetWidth - 400));
                const percentage = (newWidth / mainContent.offsetWidth) * 100;
                
                preview.style.width = `${percentage}%`;
                preview.style.flexShrink = '0';
                resizer.style.right = `${100 - percentage}%`;
            });

            document.addEventListener('mouseup', () => {
                if (isResizing) {
                    isResizing = false;
                    resizer.classList.remove('active');
                    document.body.style.cursor = '';
                    document.body.style.userSelect = '';
                }
            });
        }

        // Undo/Redo functions
        function saveState() {
            const state = JSON.stringify(bannerData);
            
            // Remove any history after current index
            history = history.slice(0, historyIndex + 1);
            
            // Add new state
            history.push(state);
            historyIndex++;
            
            // Limit history size
            if (history.length > MAX_HISTORY) {
                history.shift();
                historyIndex--;
            }
            updateUndoRedoButtons();
        }

        function undo() {
            if (historyIndex > 0) {
                historyIndex--;
                const state = JSON.parse(history[historyIndex]);
                bannerData = state;
                renderBanners();
                updatePreview();
                saveToLocalStorage();
                showToast('Undid last action', 'success');
                updateUndoRedoButtons();
            } else {
                showToast('Nothing to undo', 'warning');
            }
        }

        function redo() {
            if (historyIndex < history.length - 1) {
                historyIndex++;
                const state = JSON.parse(history[historyIndex]);
                bannerData = state;
                renderBanners();
                updatePreview();
                saveToLocalStorage();
                showToast('Redid last action', 'success');
                updateUndoRedoButtons();
            } else {
                showToast('Nothing to redo', 'warning');
            }
        }

        function renderBanners() {
            const container = document.getElementById('bannerList');

            if (!Array.isArray(bannerData.stripBanner)) {
                bannerData.stripBanner = [];
            }

            document.getElementById('bannerCount').textContent = bannerData.stripBanner.length;

            if (sortable) {
                sortable.destroy();
                sortable = null;
            }

            if (bannerData.stripBanner.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon">
                            <i data-lucide="file-plus-2"></i>
                        </div>
                        <h3>No banners yet</h3>
                        <p>Load a JSON file or create a new banner to get started</p>
                        <div class="empty-state-actions">
                            <label for="fileInput" class="btn btn-secondary">
                                <i data-lucide="upload"></i>
                                Load JSON
                            </label>
                            <button class="btn btn-primary" onclick="addBanner()">
                                <i data-lucide="plus"></i>
                                Add Banner
                            </button>
                        </div>
                    </div>
                `;
                if (typeof lucide !== 'undefined') {
                    lucide.createIcons();
                }
                return;
            }

            container.innerHTML = bannerData.stripBanner.map((banner, index) => {
                const warnings = checkWarnings(index);
                const thUrl = banner.image?.TH || '';
                const enUrl = banner.image?.EN || '';
                const hasImages = thUrl || enUrl || banner.image?.MY || banner.image?.KM || banner.image?.ZH;
                const languages = ['TH', 'EN', 'MY', 'KM', 'ZH'];
                const languageIndicators = languages.map(lang => {
                    const hasImage = banner.image?.[lang] && banner.image[lang].length > 0;
                    return `<span class="lang-indicator ${hasImage ? 'has-image' : 'no-image'}">${lang}</span>`;
                }).join('');

                const thumbnailHtml = hasImages
                    ? `
                        ${thUrl ? `<div class="thumbnail-wrapper"><img src="${thUrl}" class="banner-thumbnail" onerror="this.style.display='none'"><span class="thumbnail-label">TH</span></div>` : ''}
                        ${enUrl ? `<div class="thumbnail-wrapper"><img src="${enUrl}" class="banner-thumbnail" onerror="this.style.display='none'"><span class="thumbnail-label">EN</span></div>` : ''}
                    `
                    : `
                        <div class="banner-thumbnail" style="background: #f2f4f8; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #737b8a;">TH - No Image</div>
                        <div class="banner-thumbnail" style="background: #f2f4f8; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #737b8a;">EN - No Image</div>
                    `;

                const warningHtml = warnings
                    .map(w => `<div class="${w.type}-chip" style="margin: 8px 16px;">${w.message}</div>`)
                    .join('');

                return `
                    <div class="banner-card" data-index="${index}">
                        <div class="banner-card-header">
                            <span class="drag-handle" title="Drag to reorder">
                                <i data-lucide="grip-vertical"></i>
                            </span>
                            <div class="banner-thumbnails-container">${thumbnailHtml}</div>
                            <div class="banner-info">
                                <div class="banner-id" title="${banner.id || 'Unnamed Banner'}">${banner.id || 'Unnamed Banner'}</div>
                                <div class="banner-dates">
                                    <i data-lucide="calendar" style="width: 12px; height: 12px;"></i>
                                    ${formatDateShort(banner.status_on_at)} → ${formatDateShort(banner.status_off_at)}
                                </div>
                                <div class="language-indicators">${languageIndicators}</div>
                            </div>
                            <span class="banner-status ${banner.status ? 'status-active' : 'status-inactive'}">
                                <i data-lucide="${banner.status ? 'check-circle' : 'circle'}" style="width: 12px; height: 12px;"></i>
                                ${banner.status ? 'Active' : 'Inactive'}
                            </span>
                            <div class="banner-actions">
                                <button class="btn btn-sm" onclick="toggleExpand(${index})" title="View details">
                                    <i data-lucide="eye"></i>
                                </button>
                                <button class="btn btn-sm" onclick="duplicateBanner(${index})" title="Duplicate">
                                    <i data-lucide="copy"></i>
                                </button>
                                <button class="btn btn-sm btn-danger" onclick="deleteBanner(${index})" title="Delete">
                                    <i data-lucide="trash-2"></i>
                                </button>
                            </div>
                        </div>
                        ${warningHtml}
                        <div class="banner-content" id="content-${index}">
                            ${renderBannerForm(banner, index)}
                        </div>
                    </div>
                `;
            }).join('');

            initSortable();
            
            // Re-initialize Lucide icons for dynamic content
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
        }

        function renderBannerForm(banner, index) {
            return `
                <div class="form-group">
                    <label>ID (Unique)</label>
                    <input type="text" value="${banner.id || ''}" onchange="updateBannerField(${index}, 'id', this.value)" placeholder="e.g., iPhone17Launch">
                    ${!banner.id ? '<div class="form-error">ID is required</div>' : ''}
                </div>
                
                <div class="form-group">
                    <label>Status</label>
                    <div class="toggle-switch ${banner.status ? 'active' : ''}" onclick="toggleStatus(${index})"></div>
                </div>

                <div class="form-group">
                    <label>URL Type</label>
                    <div class="radio-group">
                        ${['deeplink', 'private', 'public', 'internal', 'external'].map(type => `
                            <label>
                                <input type="radio" name="urlType-${index}" value="${type}" 
                                    ${banner.urlLink?.type === type ? 'checked' : ''}
                                    onchange="updateBannerField(${index}, 'urlLink.type', this.value)">
                                ${type}
                            </label>
                        `).join('')}
                    </div>
                </div>

                <div class="form-group">
                    <label>URL</label>
                    <input type="text" value="${banner.urlLink?.url || ''}" 
                        onchange="updateBannerField(${index}, 'urlLink.url', this.value)"
                        placeholder="e.g., trueapp://app.true.th/...">
                    ${!banner.urlLink?.url ? '<div class="form-error">URL is required</div>' : ''}
                </div>

                <div class="form-group">
                    <label>Images <span style="font-size: 11px; color: #888;">(Required: 1074x240 px, 9:2 ratio)</span></label>
                    <div style="background: linear-gradient(90deg, #f0f5ff 0%, #e0f2fe 100%); padding: 8px; border-radius: 4px; margin-bottom: 12px; font-size: 12px; color: #1e40af;">
                        Hint: Images must be exactly 1074x240 px for optimal display
                    </div>
                    ${['TH', 'EN', 'MY', 'KM', 'ZH'].map(lang => `
                        <div style="margin-bottom: 12px;">
                            <label style="font-size: 12px; color: #666;">${lang}</label>
                            <input type="text" value="${banner.image?.[lang] || ''}" 
                                onchange="updateBannerField(${index}, 'image.${lang}', this.value)"
                                placeholder="https://...">
                            ${banner.image?.[lang] ? `<img src="${banner.image[lang]}" class="image-preview" onerror="this.style.display='none'">` : ''}
                        </div>
                    `).join('')}
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label>Start Date/Time</label>
                        <input type="datetime-local" value="${formatDatetimeLocal(banner.status_on_at)}" 
                            onchange="updateBannerField(${index}, 'status_on_at', this.value)">
                        <div class="datetime-chips">
                            <span class="chip" onclick="setQuickTime(${index}, 'status_on_at', 'now')">Now</span>
                            <span class="chip" onclick="setQuickTime(${index}, 'status_on_at', 'today8')">Today 08:00</span>
                            <span class="chip" onclick="setQuickTime(${index}, 'status_on_at', 'tomorrow')">Tomorrow 00:00</span>
                        </div>
                        ${!banner.status_on_at ? '<div class="form-error">Start time is required</div>' : ''}
                    </div>
                    <div class="form-group">
                        <label>End Date/Time</label>
                        <input type="datetime-local" value="${formatDatetimeLocal(banner.status_off_at)}" 
                            onchange="updateBannerField(${index}, 'status_off_at', this.value)">
                        <div class="datetime-chips">
                            <span class="chip" onclick="setQuickTime(${index}, 'status_off_at', 'plus1h')">+1 hour</span>
                            <span class="chip" onclick="setQuickTime(${index}, 'status_off_at', 'plus1d')">+1 day</span>
                            <span class="chip" onclick="setQuickTime(${index}, 'status_off_at', 'plus1w')">+1 week</span>
                        </div>
                        ${!banner.status_off_at ? '<div class="form-error">End time is required</div>' : ''}
                    </div>
                </div>
            `;
        }

        function toggleExpand(index) {
            const content = document.getElementById(`content-${index}`);
            content.classList.toggle('expanded');
        }

        function toggleStatus(index) {
            bannerData.stripBanner[index].status = !bannerData.stripBanner[index].status;
            saveState();
            saveToLocalStorage();
            renderBanners();
            updatePreview();
        }

        function updateBannerField(index, field, value) {
            const keys = field.split('.');
            let obj = bannerData.stripBanner[index];
            
            for (let i = 0; i < keys.length - 1; i++) {
                if (!obj[keys[i]]) obj[keys[i]] = {};
                obj = obj[keys[i]];
            }
            
            obj[keys[keys.length - 1]] = value;
            
            // Validate unique ID
            if (field === 'id') {
                const duplicate = bannerData.stripBanner.find((b, i) => i !== index && b.id === value);
                if (duplicate) {
                    showToast('ID must be unique!', 'error');
                    return;
                }
            }
            
            saveState();
            saveToLocalStorage();
            renderBanners();
            updatePreview();
        }

        function addBanner() {
            const newBanner = {
                id: `banner_${Date.now()}`,
                status: false,
                urlLink: {
                    type: 'deeplink',
                    url: ''
                },
                image: {
                    TH: '',
                    EN: '',
                    MY: '',
                    KM: '',
                    ZH: ''
                },
                status_on_at: formatToISO(new Date()),
                status_off_at: formatToISO(new Date(Date.now() + 86400000))
            };
            
            bannerData.stripBanner.push(newBanner);
            saveState();
            saveToLocalStorage();
            renderBanners();
            
            // Auto-expand the new banner
            setTimeout(() => {
                toggleExpand(bannerData.stripBanner.length - 1);
            }, 100);
            
            showToast('New banner added', 'success');
        }

        function duplicateBanner(index) {
            const original = bannerData.stripBanner[index];
            const duplicate = JSON.parse(JSON.stringify(original));
            
            // Generate unique ID
            let suffix = 2;
            let newId = `${original.id}_copy`;
            while (bannerData.stripBanner.find(b => b.id === newId)) {
                newId = `${original.id}_copy_${suffix}`;
                suffix++;
            }
            duplicate.id = newId;
            
            // Insert after original
            bannerData.stripBanner.splice(index + 1, 0, duplicate);
            saveState();
            saveToLocalStorage();
            renderBanners();
            
            // Auto-expand the duplicated banner
            setTimeout(() => {
                toggleExpand(index + 1);
            }, 100);
            
            showToast('Banner duplicated', 'success');
        }

        function deleteBanner(index) {
            if (confirm('Are you sure you want to delete this banner?')) {
                bannerData.stripBanner.splice(index, 1);
                saveState();
                saveToLocalStorage();
                renderBanners();
                updatePreview();
                showToast('Banner deleted', 'success');
            }
        }

        function setQuickTime(index, field, type) {
            const now = new Date();
            let targetDate;
            
            switch(type) {
                case 'now':
                    targetDate = now;
                    break;
                case 'today8':
                    targetDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0, 0);
                    break;
                case 'tomorrow':
                    targetDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
                    break;
                case 'plus1h':
                    targetDate = new Date(now.getTime() + 3600000);
                    break;
                case 'plus1d':
                    targetDate = new Date(now.getTime() + 86400000);
                    break;
                case 'plus1w':
                    targetDate = new Date(now.getTime() + 604800000);
                    break;
            }
            
            bannerData.stripBanner[index][field] = formatToISO(targetDate);
            saveState();
            saveToLocalStorage();
            renderBanners();
            updatePreview();
        }

        function updatePreview() {
            const previewTime = new Date(document.getElementById('previewTime').value || Date.now());
            const container = document.getElementById('previewContainer');
            
            // Find first eligible banner
            const eligible = bannerData.stripBanner.find(banner => {
                if (!banner.status) return false;
                const onAt = new Date(banner.status_on_at);
                const offAt = new Date(banner.status_off_at);
                return previewTime >= onAt && previewTime <= offAt;
            });
            
            if (eligible) {
                const langAUrl = eligible.image?.[previewLangA] || '';
                const langBUrl = eligible.image?.[previewLangB] || '';
                
                // Calculate dimensions based on scale
                const baseWidth = 1074;
                const baseHeight = 240;
                const displayWidth = Math.round(baseWidth * previewScale);
                const displayHeight = Math.round(baseHeight * previewScale);
                
                // Validate both images and render
                validateImage(langAUrl, (langAValidation) => {
                    validateImage(langBUrl, (langBValidation) => {
                        container.innerHTML = `
                            <div class="preview-languages-container">
                                <div class="preview-language-item">
                                    <div class="preview-language-label">${previewLangA}</div>
                                    <div class="preview-banner">
                                        ${langAUrl 
                                            ? `<img src="${langAUrl}" style="width: ${displayWidth}px; height: ${displayHeight}px;" onerror="this.style.background='#f0f0f0'; this.src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; this.alt='No ${previewLangA} Image'">`
                                            : `<div style="width: ${displayWidth}px; height: ${displayHeight}px; background: #f5f5f5; display: flex; align-items: center; justify-content: center; color: #999; border: 1px dashed #ddd; border-radius: 4px;">No ${previewLangA} Image</div>`
                                        }
                                    </div>
                                    ${createValidationChip(langAValidation)}
                                </div>
                                <div class="preview-language-item">
                                    <div class="preview-language-label">${previewLangB}</div>
                                    <div class="preview-banner">
                                        ${langBUrl 
                                            ? `<img src="${langBUrl}" style="width: ${displayWidth}px; height: ${displayHeight}px;" onerror="this.style.background='#f0f0f0'; this.src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; this.alt='No ${previewLangB} Image'">`
                                            : `<div style="width: ${displayWidth}px; height: ${displayHeight}px; background: #f5f5f5; display: flex; align-items: center; justify-content: center; color: #999; border: 1px dashed #ddd; border-radius: 4px;">No ${previewLangB} Image</div>`
                                        }
                                    </div>
                                    ${createValidationChip(langBValidation)}
                                </div>
                            </div>
                            <div class="preview-banner-info">
                                <div style="font-size: 14px; font-weight: 500; color: #374151;">
                                    Showing: <strong>${eligible.id}</strong> " Eligible (status=Active and within schedule)
                                </div>
                                <div style="margin-top: 8px; font-size: 13px; color: #666;">
                                    ${formatDateShort(eligible.status_on_at)} ' ${formatDateShort(eligible.status_off_at)}
                                </div>
                                <div style="margin-top: 4px; font-size: 11px; color: #999;">
                                    Actual size: 1074x240 px (displayed at ${previewScale}x scale)
                                </div>
                            </div>
                        `;
                    });
                });
            } else {
                container.innerHTML = `
                    <div class="preview-no-banner">
                        <div>No eligible banner at this time</div>
                        <div style="margin-top: 8px; font-size: 13px; color: #888;">Adjust the timeline to preview different times</div>
                    </div>
                `;
            }
        }

        function setPreviewNow() {
            const now = new Date();
            now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
            document.getElementById('previewTime').value = now.toISOString().slice(0, 16);
            updatePreview();
        }
        
        function shiftPreviewTime(milliseconds) {
            const input = document.getElementById('previewTime');
            const currentTime = input.value ? new Date(input.value) : new Date();
            const newTime = new Date(currentTime.getTime() + milliseconds);
            newTime.setMinutes(newTime.getMinutes() - newTime.getTimezoneOffset());
            input.value = newTime.toISOString().slice(0, 16);
            updatePreview();
            
            // Show feedback
            let label = '';
            const absMs = Math.abs(milliseconds);
            const direction = milliseconds > 0 ? '+' : '-';
            
            if (absMs === 1000) label = `${direction}1 second`;
            else if (absMs === 60000) label = `${direction}1 minute`;
            else if (absMs === 3600000) label = `${direction}1 hour`;
            else if (absMs === 86400000) label = `${direction}1 day`;
            else if (absMs === 604800000) label = `${direction}1 week`;
            else if (absMs === 2592000000) label = `${direction}1 month`;
            
            showToast(`Time shifted ${label}`, 'success');
        }

        function checkWarnings(index) {
            const warnings = [];
            const banner = bannerData.stripBanner[index];
            
            // Check for required fields
            if (!banner.id) warnings.push({ type: 'error', message: 'Missing ID' });
            if (!banner.urlLink?.url) warnings.push({ type: 'error', message: 'Missing URL' });
            if (!banner.status_on_at) warnings.push({ type: 'error', message: 'Missing start date' });
            if (!banner.status_off_at) warnings.push({ type: 'error', message: 'Missing end date' });
            
            // Check for gaps and overlaps with adjacent banners
            if (index > 0) {
                const prev = bannerData.stripBanner[index - 1];
                const prevOff = new Date(prev.status_off_at);
                const currOn = new Date(banner.status_on_at);
                
                const diff = currOn - prevOff;
                if (diff > 0) {
                    const hours = Math.floor(diff / 3600000);
                    const days = Math.floor(hours / 24);
                    warnings.push({ 
                        type: 'warning', 
                        message: `Gap of ${days > 0 ? days + 'd ' : ''}${hours % 24}h with previous banner` 
                    });
                } else if (diff < 0) {
                    const hours = Math.floor(Math.abs(diff) / 3600000);
                    warnings.push({ 
                        type: 'error', 
                        message: `Overlap of ${hours}h with previous banner` 
                    });
                }
            }
            
            return warnings;
        }

        function formatToISO(date) {
            // Always format with +07:00 timezone
            const d = new Date(date);
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            const hours = String(d.getHours()).padStart(2, '0');
            const minutes = String(d.getMinutes()).padStart(2, '0');
            const seconds = String(d.getSeconds()).padStart(2, '0');
            
            return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}+07:00`;
        }

        function formatDatetimeLocal(dateString) {
            if (!dateString) return '';
            const date = new Date(dateString);
            date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
            return date.toISOString().slice(0, 16);
        }

        function formatDateShort(dateString) {
            if (!dateString) return 'Not set';
            const date = new Date(dateString);
            const options = { 
                month: 'short', 
                day: 'numeric', 
                hour: '2-digit', 
                minute: '2-digit'
            };
            return date.toLocaleDateString('en-US', options);
        }

        function validateExport() {
            // Check for required fields
            let hasWarnings = false;
            for (let i = 0; i < bannerData.stripBanner.length; i++) {
                const banner = bannerData.stripBanner[i];
                if (!banner.id || !banner.urlLink?.url || !banner.status_on_at || !banner.status_off_at) {
                    showToast('Please fill all required fields before exporting', 'error');
                    toggleExpand(i);
                    return false;
                }
                
                // Check if at least one image is provided
                const hasImage = banner.image && Object.values(banner.image).some(url => url && url.length > 0);
                if (!hasImage) {
                    hasWarnings = true;
                }
            }
            
            if (hasWarnings) {
                showToast('Some banners have no images. Recommended: 1074x240 px', 'warning');
            }
            
            return true;
        }

        function downloadJSON() {
            if (!validateExport()) return;
            
            const jsonStr = prettyPrint 
                ? JSON.stringify(bannerData, null, 2)
                : JSON.stringify(bannerData);
            
            const blob = new Blob([jsonStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            
            const now = new Date();
            const timestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
            
            a.href = url;
            a.download = `CORE_STRIPBANNER_${timestamp}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            showToast('JSON downloaded successfully', 'success');
        }

        function copyJSON() {
            if (!validateExport()) return;
            
            const jsonStr = prettyPrint 
                ? JSON.stringify(bannerData, null, 2)
                : JSON.stringify(bannerData);
            
            navigator.clipboard.writeText(jsonStr).then(() => {
                showToast('JSON copied to clipboard', 'success');
            }).catch(() => {
                showToast('Failed to copy JSON', 'error');
            });
        }

        function toggleFormat() {
            prettyPrint = !prettyPrint;
            document.getElementById('formatLabel').textContent = prettyPrint ? 'Pretty' : 'Minified';
            showToast(`Format: ${prettyPrint ? 'Pretty' : 'Minified'}`, 'success');
        }

        function clearAll() {
            if (confirm('This will remove all banners. Are you sure?')) {
                bannerData = {
                    enable: true,
                    stripBanner: []
                };
                saveState();
                localStorage.removeItem('stripBannerData');
                renderBanners();
                updatePreview();
                showToast('All data cleared', 'success');
            }
        }

        function saveToLocalStorage() {
            localStorage.setItem('stripBannerData', JSON.stringify(bannerData));
        }

        function loadFromLocalStorage() {
            const saved = localStorage.getItem('stripBannerData');
            if (saved) {
                try {
                    bannerData = JSON.parse(saved);
                    renderBanners();
                    updatePreview();
                    showToast('Restored from autosave', 'success');
                } catch (e) {
                    console.error('Failed to load from localStorage', e);
                }
            }
        }

        function showToast(message, type = '') {
            const toast = document.getElementById('toast');
            const toastIcon = toast.querySelector('.toast-icon');
            const toastMessage = toast.querySelector('.toast-message');
            
            // Set icon based on type
            const iconMap = {
                'success': 'check-circle',
                'error': 'alert-circle',
                'warning': 'alert-triangle',
                '': 'info'
            };
            
            if (toastIcon) {
                toastIcon.setAttribute('data-lucide', iconMap[type] || 'info');
            }
            
            if (toastMessage) {
                toastMessage.textContent = message;
            } else {
                toast.innerHTML = `<i data-lucide="${iconMap[type] || 'info'}" class="toast-icon"></i><span class="toast-message">${message}</span>`;
            }
            
            toast.className = `toast show ${type}`;
            
            // Re-initialize icon
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
            
            setTimeout(() => {
                toast.classList.remove('show');
            }, 3000);
        }




































