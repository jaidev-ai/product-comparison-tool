document.addEventListener('DOMContentLoaded', () => {
    // ---- Product Data (Specs & 5-Year Pricing) ----
    const productsData = {
        'iphone15': {
            title: 'iPhone 15',
            brand: 'Apple',
            price: '$799',
            img: 'assets/iphone_15.png',
            specs: {
                'Display': '6.1" Super Retina XDR OLED',
                'Processor': 'A16 Bionic (4nm)',
                'RAM': '6 GB',
                'Camera': '48MP Main + 12MP UW',
                'Battery': '3,349 mAh',
                'OS': 'iOS 17 (Upgradable)',
                'Weight': '171g',
                'Charging': 'USB-C, 20W Wired'
            },
            history: [1100, 999, 899, 849, 799], // Mock 5-year trend (predecessors included)
            color: '#4f46e5'
        },
        's24ultra': {
            title: 'Galaxy S24 Ultra',
            brand: 'Samsung',
            price: '$1,299',
            img: 'assets/samsung_s24_ultra.png',
            specs: {
                'Display': '6.8" Dynamic LTPO AMOLED 2X',
                'Processor': 'Snapdragon 8 Gen 3',
                'RAM': '12 GB',
                'Camera': '200MP + 50MP + 12MP + 10MP',
                'Battery': '5,000 mAh',
                'OS': 'Android 14 (One UI 6.1)',
                'Weight': '232g',
                'Features': 'Titanium Frame, S-Pen'
            },
            history: [1399, 1349, 1299, 1249, 1299],
            color: '#f59e0b'
        },
        'pixel8': {
            title: 'Pixel 8',
            brand: 'Google',
            price: '$699',
            img: 'assets/google_pixel.png',
            specs: {
                'Display': '6.2" Actua Display (OLED)',
                'Processor': 'Google Tensor G3',
                'RAM': '8 GB',
                'Camera': '50MP Main + 12MP UW',
                'Battery': '4,575 mAh',
                'OS': 'Android 14',
                'AI': 'Magic Eraser, Best Take',
                'Updates': '7 Years of OS updates'
            },
            history: [899, 849, 799, 749, 699],
            color: '#10b981'
        },
        'redminote7': {
            title: 'Redmi Note 7',
            brand: 'Xiaomi',
            price: '$144',
            img: 'assets/redmi_note_7.png',
            specs: {
                'Display': '6.3" IPS LCD',
                'Processor': 'Snapdragon 660',
                'RAM': '4/6 GB',
                'Camera': '48MP + 5MP Depth',
                'Battery': '4,000 mAh',
                'OS': 'Android 9.0 (MIUI 12)',
                'Build': 'Gorilla Glass 5',
                'Price': 'Budget Value King'
            },
            history: [199, 185, 170, 155, 144],
            color: '#ef4444'
        }
    };

    // ---- Theme Toggle ----
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;

    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        htmlElement.setAttribute('data-theme', 'dark');
        themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        themeToggleBtn.innerHTML = newTheme === 'light' ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>';
    });

    // ---- Modal Logic ----
    const modal = document.getElementById('product-modal');
    const closeModal = document.querySelector('.close-modal');
    const productCards = document.querySelectorAll('.product-card');
    let activeMiniChart = null;

    productCards.forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.closest('.btn-compare')) return;
            openProductModal(card.getAttribute('data-id'));
        });
    });

    function openProductModal(id) {
        const data = productsData[id];
        if (!data) return;

        document.getElementById('modal-img').src = data.img;
        document.getElementById('modal-title').innerText = data.title;
        document.getElementById('modal-brand').innerText = data.brand;
        document.getElementById('modal-price').innerText = data.price;

        const specsList = document.getElementById('modal-specs-list');
        specsList.innerHTML = '';
        for (const [key, value] of Object.entries(data.specs)) {
            specsList.innerHTML += `<li><span class="spec-label">${key}</span><span class="spec-value">${value}</span></li>`;
        }

        modal.style.display = 'block';
        renderProductChart(data);

        const modalAddBtn = document.getElementById('modal-add-btn');
        const cardMatch = document.querySelector(`.product-card[data-id="${id}"]`);

        const updateModalBtnState = () => {
            if (cardMatch.classList.contains('selected')) {
                modalAddBtn.innerHTML = '<i class="fa-solid fa-check"></i> Added';
                modalAddBtn.classList.add('active');
            } else {
                modalAddBtn.innerHTML = '<i class="fa-solid fa-plus"></i> Add to Compare';
                modalAddBtn.classList.remove('active');
            }
        };

        updateModalBtnState();

        modalAddBtn.onclick = () => {
            cardMatch.querySelector('.btn-compare').click();
            updateModalBtnState();
        };
    }

    closeModal.onclick = () => modal.style.display = 'none';
    window.onclick = (e) => { if (e.target == modal) modal.style.display = 'none'; };

    function renderProductChart(data) {
        const ctx = document.getElementById('productPriceChart').getContext('2d');
        if (activeMiniChart) activeMiniChart.destroy();

        activeMiniChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['2022', '2023', '2024', '2025', '2026'],
                datasets: [{
                    label: 'Price (USD)',
                    data: data.history,
                    borderColor: data.color,
                    backgroundColor: data.color + '22',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } }
            }
        });
    }

    // ---- Comparison & Table Logic ----
    const compareBar = document.getElementById('compare-bar');
    const compareBarItemsContainer = document.querySelector('.compare-items');
    const compareBtns = document.querySelectorAll('.btn-compare');
    const clearCompareBtn = document.getElementById('clear-compare');
    const compareNowBtn = compareBar.querySelector('.btn-primary');
    let comparisonChartInstance = null;

    compareBtns.forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            const card = this.closest('.product-card');
            const isSelected = card.classList.toggle('selected');

            this.innerHTML = isSelected ? '<i class="fa-solid fa-check"></i> Added' : '<i class="fa-solid fa-plus"></i> Compare';
            this.classList.toggle('active', isSelected);
            this.style.backgroundColor = isSelected ? 'var(--primary)' : 'transparent';
            this.style.color = isSelected ? 'white' : 'var(--text-primary)';

            updateCompareBar();
        });
    });

    function updateCompareBar() {
        const count = document.querySelectorAll('.product-card.selected').length;
        compareBar.classList.toggle('show', count > 0);
        compareBarItemsContainer.innerHTML = `<span>${count}</span> Product${count > 1 ? 's' : ''} Selected`;
    }

    clearCompareBtn.addEventListener('click', () => {
        document.querySelectorAll('.product-card.selected').forEach(card => {
            card.classList.remove('selected');
            const btn = card.querySelector('.btn-compare');
            btn.innerHTML = '<i class="fa-solid fa-plus"></i> Compare';
            btn.classList.remove('active');
            btn.removeAttribute('style');
        });
        compareBar.classList.remove('show');
        updateTableFiltering([]);
    });

    compareNowBtn.addEventListener('click', () => {
        const selectedIds = Array.from(document.querySelectorAll('.product-card.selected'))
            .map(card => card.getAttribute('data-id'));
        updateTableFiltering(selectedIds);
        renderComparisonChart(selectedIds);
        document.getElementById('compare').scrollIntoView({ behavior: 'smooth' });
    });

    function renderComparisonChart(selectedIds) {
        const ctx = document.getElementById('comparisonChart').getContext('2d');
        if (comparisonChartInstance) comparisonChartInstance.destroy();

        const datasets = selectedIds.map(id => {
            const data = productsData[id];
            return {
                label: data.title,
                data: data.history,
                borderColor: data.color,
                backgroundColor: 'transparent',
                tension: 0.3
            };
        });

        comparisonChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['2022', '2023', '2024', '2025', '2026'],
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }

    function updateTableFiltering(selectedIds) {
        const headerCells = document.querySelectorAll('.compare-table thead th');
        const rows = document.querySelectorAll('.compare-table tbody tr');

        headerCells.forEach((th, idx) => {
            if (idx === 0) return;
            const id = th.getAttribute('data-id');
            const show = selectedIds.length === 0 || selectedIds.includes(id);
            th.style.display = show ? 'table-cell' : 'none';

            rows.forEach(row => {
                const cell = row.children[idx];
                if (row.classList.contains('category-row')) {
                    row.querySelector('td').setAttribute('colspan', (selectedIds.length || 4) + 1);
                } else if (cell) {
                    cell.style.display = show ? 'table-cell' : 'none';
                }
            });
        });
    }

    // Initialize table with all data
    updateTableFiltering([]);
    renderComparisonChart(['iphone15', 's24ultra', 'pixel8', 'redminote7']);
});
