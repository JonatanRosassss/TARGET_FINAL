const CoverFlow = {
    panels: [], activeIndex: 0, isActive: false,
    init() {
        this.panels = [...document.querySelectorAll('.grid-4 .panel')];
        if (!this.panels.length) return;
        const dotsContainer = document.getElementById('dots');
        if (dotsContainer) {
            dotsContainer.innerHTML = '';
            this.panels.forEach((_, index) => {
                const dot = document.createElement('button');
                dot.className = 'dot';
                dot.onclick = () => this.goTo(index);
                dotsContainer.appendChild(dot);
            });
        }
        this.bindEvents();
    },
    goTo(targetIndex) {
        if (!this.isActive) return;
        this.activeIndex = Math.max(0, Math.min(this.panels.length - 1, targetIndex));
        this.panels.forEach((panel, i) => {
            const delta = i - this.activeIndex;
            panel.style.transform = `translateX(${delta * 100}%)`;
            panel.style.opacity = Math.abs(delta) <= 1 ? '1' : '0';
            panel.style.pointerEvents = delta === 0 ? 'auto' : 'none';
        });
        document.querySelectorAll('.dot').forEach((dot, idx) => dot.classList.toggle('on', idx === this.activeIndex));
        if (this.activeIndex === 0 && typeof map !== 'undefined' && map) setTimeout(() => { map.invalidateSize(); }, 400);
    },
    bindEvents() {
        let lastAnimationTime = 0;
        window.addEventListener('wheel', (e) => {
            if (!this.isActive) return;
            const targetScrollable = e.target.closest('.scroll');
            if (targetScrollable && (targetScrollable.scrollHeight > targetScrollable.clientHeight)) return;
            e.preventDefault();
            const now = Date.now();
            if (now - lastAnimationTime < 550) return;
            if (Math.abs(e.deltaX) < 15 && Math.abs(e.deltaY) < 15) return;
            let direction = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? (e.deltaX > 0 ? 1 : -1) : (e.deltaY > 0 ? 1 : -1);
            this.goTo(this.activeIndex + direction);
            lastAnimationTime = now;
        }, { passive: false });
        window.addEventListener('keydown', (e) => {
            if (!this.isActive) return;
            if (e.key === 'ArrowLeft') this.goTo(this.activeIndex - 1);
            if (e.key === 'ArrowRight') this.goTo(this.activeIndex + 1);
        });
    },
    toggle() {
        const btn = document.getElementById('btn-toggle-view');
        const nav = document.getElementById('coverflow-nav');
        this.isActive = !this.isActive;
        if (this.isActive) {
            document.body.classList.add('coverflow-active');
            if (nav) nav.classList.remove('hidden');
            if (btn) btn.innerText = '[ MODO: GRILLA 2x2 ]';
            if (this.panels.length === 0) this.init();
            this.goTo(this.activeIndex);
        } else {
            document.body.classList.remove('coverflow-active');
            if (nav) nav.classList.add('hidden');
            if (btn) btn.innerText = '[ MODO: INDIVIDUAL ]';
            this.panels.forEach(panel => {
                panel.style.transform = '';
                panel.style.opacity = '';
                panel.style.pointerEvents = '';
            });
            if (typeof map !== 'undefined' && map) setTimeout(() => map.invalidateSize(), 150);
        }
    }
};

document.addEventListener('DOMContentLoaded', () => CoverFlow.init());
