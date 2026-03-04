// ========== STICKY HEADER FUNCTIONALITY ==========
const stickyHeader = document.getElementById('stickyHeader');
const navBar = document.querySelector('.canvas-header');
let lastScrollTop = 0;
let isHeaderVisible = false;

function handleStickyHeader() {
    const currentScroll = window.pageYOffset || document.documentElement.scrollTop;
    
    // Get the position of the navigation bar
    const navBarTop = navBar.getBoundingClientRect().top + window.pageYOffset;
    
    // Show header when scrolling down beyond the navigation bar
    if (currentScroll > navBarTop && currentScroll > lastScrollTop) {
        // Scrolling down and passed the navigation bar
        if (!isHeaderVisible) {
            stickyHeader.classList.add('visible');
            isHeaderVisible = true;
        }
    } 
    // Hide header when scrolling back up
    else if (currentScroll < lastScrollTop && isHeaderVisible) {
        // Scrolling up
        stickyHeader.classList.remove('visible');
        isHeaderVisible = false;
    }
    
    // Also hide if we're at the very top
    if (currentScroll <= 10) {
        stickyHeader.classList.remove('visible');
        isHeaderVisible = false;
    }
    
    lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
}

// Throttle scroll events for better performance
let scrolling = false;
window.addEventListener('scroll', () => {
    scrolling = true;
});

setInterval(() => {
    if (scrolling) {
        handleStickyHeader();
        scrolling = false;
    }
}, 100);

// ========== ZOOM FUNCTIONALITY ==========
const canvasArea = document.getElementById('canvasArea');
const zoomSlider = document.getElementById('zoomSlider');
const zoomValue = document.getElementById('zoomValue');

let currentZoom = 100;
const MIN_ZOOM = 10;
const MAX_ZOOM = 400;
const ZOOM_STEP = 25;

function updateZoom() {
    canvasArea.style.transform = `scale(${currentZoom / 100})`;
    if (zoomValue) zoomValue.textContent = currentZoom + '%';
    if (zoomSlider) zoomSlider.value = currentZoom;
}

// Zoom slider
if (zoomSlider) {
    zoomSlider.addEventListener('input', function() {
        currentZoom = parseInt(this.value);
        updateZoom();
    });
}

// LAYER SELECTION
const layerItems = document.querySelectorAll('.layer-item[data-layer]');
const designElements = {
    rectangle: document.getElementById('element-rectangle'),
};

// Properties panel elements
const selectedElementName = document.getElementById('selectedElementName');
const propWidth = document.getElementById('propWidth');
const propHeight = document.getElementById('propHeight');
const propX = document.getElementById('propX');
const propY = document.getElementById('propY');
const colorPreview = document.getElementById('colorPreview');
const colorValue = document.getElementById('colorValue');


// Add click handlers to layers
layerItems.forEach(item => {
    item.addEventListener('click', function(e) {
        e.stopPropagation();
        
        // Remove active class from all layers and design elements
        layerItems.forEach(l => l.classList.remove('active'));
        Object.values(designElements).forEach(el => {
            if (el) el.classList.remove('active');
        });
        
        // Add active class to clicked layer
        this.classList.add('active');
        
        // Get layer type
        const layerType = this.dataset.layer;
        
        // Update properties panel
        if (layerType && layerData[layerType]) {
            const data = layerData[layerType];
            selectedElementName.textContent = data.name;
            propWidth.textContent = data.width + 'px';
            propHeight.textContent = data.height + 'px';
            
            // Get current position
            const element = data.element;
            if (element) {
                element.classList.add('active');
                const left = parseInt(element.style.left) || 150;
                const top = parseInt(element.style.top) || 120;
                propX.textContent = left + 'px';
                propY.textContent = top + 'px';
            }
            
            colorPreview.style.backgroundColor = data.color;
            colorValue.textContent = data.color;
        }
    });
});

// ========== ZOOM PREVIEW (Hover to zoom) ==========
const zoomPreview = document.getElementById('zoomPreview');
const zoomPreviewContent = document.getElementById('zoomPreviewContent');
const zoomTriggers = document.querySelectorAll('.zoom-trigger');

zoomTriggers.forEach(trigger => {
    trigger.addEventListener('mouseenter', function(e) {
        const zoomType = this.dataset.zoom;
        
        // Clear and set new content
        zoomPreviewContent.innerHTML = '';
        
        if (zoomType && zoomContentMap[zoomType]) {
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = zoomContentMap[zoomType];
            tempDiv.className = 'zoomed-element';
            zoomPreviewContent.appendChild(tempDiv);
        } else {
            // Clone the element for preview
            const clone = this.cloneNode(true);
            clone.classList.add('zoomed-element');
            clone.style.transform = 'scale(2)';
            clone.style.transformOrigin = 'center';
            zoomPreviewContent.appendChild(clone);
        }
        
        zoomPreview.classList.add('active');
    });
    
    trigger.addEventListener('mouseleave', function() {
        zoomPreview.classList.remove('active');
    });
});

//  TAB SWITCHING (Properties / Comments) 
const tabs = document.querySelectorAll('.tab');
const commentsSection = document.getElementById('commentsSection');

tabs.forEach(tab => {
    tab.addEventListener('click', function() {
        // Update active tab
        tabs.forEach(t => t.classList.remove('active'));
        this.classList.add('active');
        
        // Show/hide appropriate content
        const tabType = this.dataset.tab;
        
        if (tabType === 'comments') {
            // Show comments, hide properties
            // document.querySelector('.properties-section').style.display = 'none';
            // document.querySelector('.export-section').style.display = 'none';
            // document.querySelector('.zoom-level').style.display = 'none';
            // document.querySelector('.selected-element').style.display = 'none';
            if (commentsSection) commentsSection.classList.remove('hidden');
        } else {
            // Show properties, hide comments
            document.querySelector('.properties-section').style.display = 'block';
            document.querySelector('.export-section').style.display = 'flex';
            document.querySelector('.zoom-level').style.display = 'block';
            document.querySelector('.selected-element').style.display = 'block';
            if (commentsSection) commentsSection.classList.add('hidden');
        }
    });
});

// DRAGGABLE ELEMENTS 
Object.values(designElements).forEach(element => {
    if (!element) return;
    
    let isDragging = false;
    let startX, startY, initialLeft, initialTop;
    
    element.addEventListener('mousedown', startDrag);
    
    function startDrag(e) {
        e.preventDefault();
        isDragging = true;
        
        // Get current position
        const computedStyle = window.getComputedStyle(element);
        initialLeft = parseInt(computedStyle.left) || 0;
        initialTop = parseInt(computedStyle.top) || 0;
        
        startX = e.clientX;
        startY = e.clientY;
        
        element.style.cursor = 'grabbing';
        element.style.transition = 'none';
    }
    
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', stopDrag);
    
    function drag(e) {
        if (!isDragging) return;
        
        // Account for zoom level
        const zoom = currentZoom / 100;
        const dx = (e.clientX - startX) / zoom;
        const dy = (e.clientY - startY) / zoom;
        
        const newLeft = initialLeft + dx;
        const newTop = initialTop + dy;
        
        element.style.left = newLeft + 'px';
        element.style.top = newTop + 'px';
        
        // Update properties panel if this element is active
        if (element.classList.contains('active')) {
            propX.textContent = Math.round(newLeft) + 'px';
            propY.textContent = Math.round(newTop) + 'px';
        }
    }
    
    function stopDrag() {
        isDragging = false;
        element.style.cursor = 'move';
        element.style.transition = 'transform 0.2s';
    }
});

// LAYER SECTION TOGGLE
const sectionTitles = document.querySelectorAll('.section-title');

sectionTitles.forEach(title => {
    title.addEventListener('click', function() {
        const icon = this.querySelector('.toggle-icon');
        const content = this.nextElementSibling;
        const section = this.closest('.layer-section');
        
        if (content) {
            if (content.style.display === 'none') {
                content.style.display = 'block';
                icon.textContent = '▼';
                section.classList.remove('collapsed');
                section.classList.add('expanded');
            } else {
                content.style.display = 'none';
                icon.textContent = '▶';
                section.classList.remove('expanded');
                section.classList.add('collapsed');
            }
        }
    });
});

// EXPORT BUTTON 
const exportBtn = document.getElementById('exportBtn');

if (exportBtn) {
    exportBtn.addEventListener('click', function() {
        this.textContent = 'Exporting...';
        this.disabled = true;
        
        setTimeout(() => {
            this.textContent = 'Export';
            this.disabled = false;
            alert('Export started! (Demo)');
        }, 1500);
    });
}

// ========== EDIT BUTTON ==========
const editBtn = document.querySelector('.edit-btn');

if (editBtn) {
    editBtn.addEventListener('click', function() {
        this.textContent = 'Request sent...';
        this.disabled = true;
        
        setTimeout(() => {
            this.textContent = 'Ask to edit';
            this.disabled = false;
            alert('Edit request sent!');
        }, 1500);
    });
}


// ========== INITIALIZE ==========
document.addEventListener('DOMContentLoaded', () => {
    // Set Rectangle 42109 as active by default
    const defaultLayer = document.querySelector('.layer-item[data-layer="rectangle"]');
    if (defaultLayer) {
        defaultLayer.click();
    }
    
    // Set initial header state
    handleStickyHeader();
    
    // Set initial zoom
    updateZoom();
});

// ========== KEYBOARD SHORTCUTS ==========
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Plus to zoom in
    if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '=')) {
        e.preventDefault();
        if (currentZoom < MAX_ZOOM) {
            currentZoom += ZOOM_STEP;
            updateZoom();
        }
    }
    
    // Ctrl/Cmd + Minus to zoom out
    if ((e.ctrlKey || e.metaKey) && e.key === '-') {
        e.preventDefault();
        if (currentZoom > MIN_ZOOM) {
            currentZoom -= ZOOM_STEP;
            updateZoom();
        }
    }
    
    // Ctrl/Cmd + 0 to reset zoom
    if ((e.ctrlKey || e.metaKey) && e.key === '0') {
        e.preventDefault();
        currentZoom = 100;
        updateZoom();
    }
});
