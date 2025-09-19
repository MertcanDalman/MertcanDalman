
(function() {
    
    const API_URL = 'https://gist.githubusercontent.com/sevindi/8bcbde9f02c1d4abe112809c974e1f49/raw/9bf93b58df623a9b16f1db721cd0a7a539296cf0/products.json';
    
    let isHome = (location.pathname === '/' || location.pathname === '');
    if (!isHome) { console.log("wrong page"); return; }

    // Global variables
    let currentSlide = 0;
    let products = [];
    let favoriteItems = [];
    
    // localStorage helpers
    function loadFavorites() {
        let stored = localStorage.getItem('product_favorites');
        favoriteItems = stored ? JSON.parse(stored) : [];
    }
    function saveFavorites() {
        localStorage.setItem('product_favorites', JSON.stringify(favoriteItems));
    }
    function loadProducts() {
        let stored = localStorage.getItem('product_data');
        return stored ? JSON.parse(stored) : null;
    }
    function saveProducts(data) {
        localStorage.setItem('product_data', JSON.stringify(data));
    }
    
    // CSS 
    function addStyles() {
        let style = document.createElement('style');
        style.innerHTML = `
            .product-carousel-wrapper {
                width: 100%;
                max-width: 1325px; 
                margin: 30px auto;
                padding: 0 clamp(12px, 2vw, 20px);
                font-family: 'Segoe UI', Arial, sans-serif;
            }
            
            .carousel-header{
                text-align:left;
                width:100%;
                background: linear-gradient(180deg,#f6ebdc 0%, #f0e4d4 100%);
                border:1px solid #f0e4d4;
                border-radius:44px 44px 0 0;
                height:80px;
            }
            .header-title{
                margin-left:56px;
                margin-top:22px;
                color:#f08c00;
                font-size:28px;
                font-weight:700;
            }
            
            .carousel-content {
                position: relative;
                overflow: hidden;
                background: #fff;
                border-radius: 12px;
                box-shadow: 0 2px 12px rgba(0,0,0,0.08);
                padding: 20px;
            }
            .carousel-stage{
                position: relative;
                overflow: visible; 
                padding: 0;          
            }
            
            .carousel-track {
                display: flex;
                transition: transform 0.4s ease;
                gap: 20px; 
            }
            
            .carousel-row{
                display: flex;
                align-items: center;
                gap: 12px;
                margin-top: 0; 
            }
            
            .product-item1 {
                box-sizing: border-box;
                flex: none;
                width: calc((100% - 5 * 20px) / 5);
                background: white;
                border-radius: 8px;
                border: 1px solid #f0f0f0;
                overflow: hidden;
                cursor: pointer;
                transition: all 0.3s ease;
                position: relative;
            }
            
            @media (max-width: 1920px) {
                .product-item1 { 
                    width: calc((100% - 4 * 20px) / 5); 
                }
            }
            @media (max-width: 1480px) {
                .product-item1 { 
                    width: calc((100% - 3 * 20px) / 4); 
                }
            }
            @media (max-width: 1280px) {
                .product-item1 { 
                    width: calc((100% - 2 * 20px) / 3); 
                }
            }
            @media (max-width: 992px) {
                .product-carousel-wrapper { 
                    padding: 0 15px; 
                }
                .product-item1 { 
                    width: calc((100% - 2 * 20px) / 3); 
                }
                .carousel-header { 
                    font-size: 20px; 
                }
                .header-title { 
                    font-size: 24px; 
                }
            }
            @media (max-width: 900px) {
                .carousel-track { 
                    gap: 15px; 
                }
                .product-item1 { 
                    width: calc((100% - 1 * 15px) / 2); 
                }
                .header-title { 
                    font-size: 20px; 
                    margin-left: 30px; 
                }
            }

            .product-item1:hover {
                transform: translateY(-5px);
                box-shadow: 0 8px 25px rgba(0,0,0,0.12);
                border-color: #e0e0e0;
            }
            
            .product-image {
                position: relative;
                width: 100%;
                height: 200px;
                overflow: hidden;
                background: #f8f8f8;
            }
            .product-image img { width: 100%; height: 100%; object-fit: cover; }
            
            .favorite-toggle {
                position: absolute;
                top: 10px;
                right: 10px;
                width: 32px;
                height: 32px;
                background: white;
                border: none;
                border-radius: 50%;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                z-index: 2;
            }
            .favorite-toggle svg { 
                width: 18px; 
                height: 18px; 
                fill: #ddd; 
                transition: fill 0.3s ease; 
            }
            .favorite-toggle.active svg { 
                fill: #ff6b35; 
            }
            
            .product-details { 
                padding: 16px; 
            }
            .product-brand { 
                font-size: 11px; 
                color: #888; 
                text-transform: uppercase; 
                letter-spacing: 0.5px; 
                margin-bottom: 6px; 
                font-weight: 500; 
            }
            .product-title {
                font-size: 14px; 
                color: #333; 
                line-height: 1.4; 
                margin-bottom: 12px;
                height: 40px; 
                overflow: hidden; 
                display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
            }
            .price-section { 
                display: flex; 
                align-items: center; 
                gap: 8px; 
                flex-wrap: wrap; 
            }
            .current-price { 
                font-size: 18px; 
                font-weight: 700; 
                color: #ff6b35; 
            }
            .original-price { 
                font-size: 14px; 
                color: #999; 
                text-decoration: line-through; 
            }
            .discount-label { 
                background: #ff6b35; 
                color: white; font-size: 11px; 
                font-weight: 600; 
                padding: 3px 6px; 
                border-radius: 3px; 
                margin-left: auto; 
            }
            
            .rating-row{ 
                display:flex; 
                align-items:center; 
                gap:6px; 
                margin:4px 0 8px; 
            }
            .stars{ 
                display:inline-flex; 
                gap:2px; 
            }
            .stars svg{ 
                width:16px; 
                height:16px; 
            }
            .star-fill{ 
                fill:#FFC107; 
            }   
            .star-empty{ fill:#E0E0E0; }
                .rating-count{ 
                font-size:12px; 
                color:#7d7d7d; 
            }

            .promo-line{
                display:inline-block;
                margin:6px 0 12px;
                font-size:13px; font-weight:600;
                color:#14a44d;
                background:#eaf8f0;
                border-radius:999px;
                padding:6px 10px;
                width:max-content;
            }

            .add-to-cart{
                margin-top:auto;
                display:flex; align-items:center; 
                justify-content:center;
                height:44px; border-radius:999px; 
                border:1px solid #ffe3cf;
                background:#ffefe3; color:#f08c00; 
                font-weight:700; 
                font-size:15px;
                text-align:center; 
            }
            .add-to-cart:hover{ 
                filter:brightness(0.98); 
            }
            .add-to-cart:active{ 
                transform: translateY(1px); 
            }

            .navigation-btn{
                position: absolute;
                top: 50%;
                transform: translateY(-50%);
                width:52px; height:52px;              
                background:#f0e4d4;
                border:1px solid rgba(0,0,0,.04);     
                border-radius:50%;
                cursor:pointer;
                display:flex; align-items:center; justify-content:center;
                box-shadow:0 8px 22px rgba(0,0,0,.12);
                transition: transform .15s ease, box-shadow .2s ease, opacity .2s ease;
                z-index:3;
            }
            .navigation-btn.prev{ 
                left:-36px; 
            }           
            .navigation-btn.next{ 
                right:-36px; 
            }
            .navigation-btn:hover{ 
                transform: translateY(-50%) scale(1.03); 
                box-shadow:0 8px 22px rgba(0,0,0,.14); 
            }
            .navigation-btn:disabled{ 
                opacity:.45; cursor:not-allowed; 
            }
            .navigation-btn:focus-visible{ 
                outline: 2px solid rgba(240,228,212,.9); 
                outline-offset:2px; 
            }
            .navigation-btn svg{ 
                width:22px; height:22px; 
                fill:#b18861; 
            }

            .loading-state { 
                text-align: center; 
                padding: 60px 20px; 
                color: #666; 
            }
            .loading-spinner { width: 40px; 
                height: 40px; border: 3px solid #f3f3f3; 
                border-top: 3px solid #ff6b35; 
                border-radius: 50%; 
                animation: spin 1s linear infinite; 
                margin: 0 auto 20px; 
            }
            @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        `;
        document.head.appendChild(style);
    }
    
    async function getProducts() {
        let data = loadProducts();
        if (data) {
            return data;
        }
        try {
            let response = await fetch(API_URL);
            data = await response.json();
            saveProducts(data);
            return data;
        } catch (error) {
            console.error('API hatası:', error);
            return [];
        }
    }
    
    function calculateDiscount(original, current) {
        if (!original || original <= current) return 0;
        return Math.round(((original - current) / original) * 100);
    }
    
    // Favorite toggle
    function toggleFavorite(productId) {
        let index = favoriteItems.indexOf(productId);
        if (index > -1) favoriteItems.splice(index, 1);
        else favoriteItems.push(productId);
        saveFavorites();
    }
    
    // Product Card
    function createProductCard(product) {
        let isFav = favoriteItems.includes(product.id);
        let discount = calculateDiscount(product.original_price, product.price);
        
        let card = document.createElement('div');
        card.className = 'product-item1';
        
        card.innerHTML = `
            <div class="product-image">
                <img src="${product.img}" alt="${product.name}" />
                <button class="favorite-toggle ${isFav ? 'active' : ''}" onclick="window.toggleFavorite(${product.id})">
                    <svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                </button>
            </div>
            <div class="product-details">
                <div class="product-brand">${product.brand}</div>
                <div class="product-title">${product.name}</div>
                <div class="price-section">
                    <span class="current-price">${product.price.toFixed(2)} TL</span>
                    ${product.original_price && product.original_price > product.price ? 
                        `<span class="original-price">${product.original_price.toFixed(2)} TL</span>
                         <span class="discount-label">%${discount}</span>` : ''
                    }
                </div>

                <!-- Rating -->
                <div class="rating-row">
                    <span class="stars" aria-label="4 yıldız">
                        <svg class="star-fill" viewBox="0 0 24 24"><path d="M12 17.27l6.18 3.73-1.64-7.03L21 9.24l-7.19-.62L12 2 10.19 8.62 3 9.24l4.46 4.73L5.82 21z"/></svg>
                        <svg class="star-fill" viewBox="0 0 24 24"><path d="M12 17.27l6.18 3.73-1.64-7.03L21 9.24l-7.19-.62L12 2 10.19 8.62 3 9.24l4.46 4.73L5.82 21z"/></svg>
                        <svg class="star-fill" viewBox="0 0 24 24"><path d="M12 17.27l6.18 3.73-1.64-7.03L21 9.24l-7.19-.62L12 2 10.19 8.62 3 9.24l4.46 4.73L5.82 21z"/></svg>
                        <svg class="star-fill" viewBox="0 0 24 24"><path d="M12 17.27l6.18 3.73-1.64-7.03L21 9.24l-7.19-.62L12 2 10.19 8.62 3 9.24l4.46 4.73L5.82 21z"/></svg>
                        <svg class="star-empty" viewBox="0 0 24 24"><path d="M22 9.24l-7.19-.62L12 2 9.19 8.62 2 9.24l5.46 4.73L5.82 21 12 17.27V4l2.81 6.62 7.19.62-5.46 4.73L18.18 21z"/></svg>
                    </span>
                    <span class="rating-count">(17)</span>
                </div>

                <!-- Promo -->
                <span class="promo-line">Farklı Ürünlerde 3 Al 2 Öde</span>

                <!-- Sepete Ekle (işlevsiz) -->
                <div class="add-to-cart">Sepete Ekle</div>
            </div>
        `;
        
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.favorite-toggle')) {
                window.open(product.url, '_blank');
            }
        });
        return card;
    }
    
    function getVisibleItemCount() {
        let w = window.innerWidth;
        if (w <= 480)  return 2;  
        if (w <= 768)  return 3;   
        if (w <= 1024) return 3;   
        if (w <= 1200) return 4;   
        return 5;                 
    }
    
    
    // function updateItemWidths() {
    //     let items = document.querySelectorAll('.product-item1');
    //     items.forEach(i => { i.style.width = ''; });
    // }

    function getTrackGapPx() {
      let track = document.querySelector('.carousel-track');
      if (!track) return 20;
      let styles = getComputedStyle(track);
      let raw = styles.gap || styles.columnGap || '20px';
      let val = parseFloat(raw);
      return isNaN(val) ? 20 : val;
    }
    
    // Carousel navigation
    function slideCarousel(direction) {
        let track = document.querySelector('.carousel-track');
        let content = document.querySelector('.carousel-content');
        if (!track || !content) return;
    
        let visibleCount = getVisibleItemCount();
        let maxSlide = Math.max(0, products.length - visibleCount);
    
        if (direction === 'next' && currentSlide < maxSlide) currentSlide++;
        else if (direction === 'prev' && currentSlide > 0) currentSlide--;
    
        let firstItem = track.querySelector('.product-item1');
        let gap = getTrackGapPx();
        let itemWidth = firstItem ? firstItem.offsetWidth : (content.offsetWidth / visibleCount);
        let step = itemWidth + gap;
    
        track.style.transform = `translateX(-${currentSlide * step}px)`;
    
        let prevBtn = document.querySelector('.navigation-btn.prev');
        let nextBtn = document.querySelector('.navigation-btn.next');
        if (prevBtn) prevBtn.disabled = currentSlide === 0;
        if (nextBtn) nextBtn.disabled = currentSlide >= maxSlide;
    }

    function createCarousel() {
        let container = document.createElement('div');
        container.className = 'product-carousel-wrapper';

        container.innerHTML = `
          <div class="carousel-header">
            <h1 class="header-title">Beğenebileceğinizi düşündüklerimiz</h1>
          </div>

          <div class="carousel-stage">
            <button class="navigation-btn prev" onclick="window.slideCarousel('prev')">
              <svg viewBox="0 0 24 24"><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>
            </button>

            <div class="carousel-content">
              <div class="carousel-track"></div>
            </div>

            <button class="navigation-btn next" onclick="window.slideCarousel('next')">
              <svg viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
            </button>
          </div>
        `;
        return container;
    }

    function showLoading() {
        let loading = document.createElement('div');
        loading.className = 'product-carousel-wrapper loading-state';
        loading.innerHTML = `
            <div class="loading-spinner"></div>
            <div>Ürünler yükleniyor...</div>
        `;
        return loading;
    }
    
    async function init() {
        let existing = document.querySelector('.product-carousel-wrapper');
        if (existing) existing.remove();
        
        addStyles();
        loadFavorites();

        let targetElement = document.querySelector('eb-product-carousel');
        if (!targetElement) { console.error("Couldn't find target element"); return; }

        let loading = showLoading();
        targetElement.insertBefore(loading, targetElement.firstChild);

        try {
            products = await getProducts();
            if (products.length === 0) { loading.innerHTML = '<div>Ürünler yüklenemedi</div>'; return; }

            let carousel = createCarousel();
            let track = carousel.querySelector('.carousel-track');

            products.forEach(product => track.appendChild(createProductCard(product)));
            
            targetElement.replaceChild(carousel, loading);
            
            currentSlide = 0;
            // updateItemWidths(); 
            slideCarousel('');
            
            window.addEventListener('resize', () => {
                currentSlide = 0;
                // updateItemWidths();
                slideCarousel('');
            });
            
        } catch (error) {
            console.error('Hata:', error);
            loading.innerHTML = '<div>Bir hata oluştu</div>';
        }
    }

    window.slideCarousel = slideCarousel;
    window.toggleFavorite = (productId) => {
        toggleFavorite(productId);
        let btn = document.querySelector(`[onclick="window.toggleFavorite(${productId})"]`);
        if (btn) btn.classList.toggle('active');
    };
    
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
    
})();
