(function () {
	"use strict";

	if (window.location.pathname !== "/") {
		console.log("wrong page");
		return;
	}

	const API_URL = "https://gist.githubusercontent.com/sevindi/8bcbde9f02c1d4abe112809c974e1f49/raw/9bf93b58df623a9b16f1db721cd0a7a539296cf0/products.json";
	const FAVORITES_KEY = "favorites";
	const CAROUSEL_ID = "custom-product-carousel";

	let products = [];
	let favorites = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
	let currentIndex = 0;

	function getItemsPerView() {
		const width = window.innerWidth;
		if (width >= 1480) return 5;
		if (width >= 1280) return 4;
		if (width >= 992) return 3;
		if (width >= 768) return 2;
	}

	function calculateDiscount(originalPrice, price) {
		const originalP = Number(originalPrice);
		const currentP = Number(price);
		if (!Number.isFinite(originalP) || !Number.isFinite(currentP) || originalP <= 0) return 0;
		if (originalP <= currentP) return 0;
		return Math.round(((originalP - currentP) / originalP) * 100);
	}

	function toggleFavorite(productId) {
		const index = favorites.indexOf(productId);
		if (index > -1) {
			favorites.splice(index, 1);
		} else {
			favorites.push(productId);
		}
		localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
		updateHeartIcon(productId);
	}

	function updateHeartIcon(productId) {
		const heartIcon = document.querySelector(`[data-product-id="${productId}"] .heart-icon`);
		if (heartIcon) {
			heartIcon.style.fill = favorites.includes(productId) ? "#ff6000" : "none";
			heartIcon.style.stroke = favorites.includes(productId) ? "#ff6000" : "#ddd";
		}
	}

	// Create CSS
	function implementStyle() {
		const style = document.createElement("style");
		style.textContent = `
      #${CAROUSEL_ID} {
        width: 100%;
        background: #fff;
        padding: 30px 0;
      }

      #${CAROUSEL_ID} .carousel-inner {
        max-width: 1440px;
        margin: 0 auto;
        padding: 0 15px;
      }

      #${CAROUSEL_ID} .carousel-header {
        margin-bottom: 20px;
        padding: 0 10px;
      }

      #${CAROUSEL_ID} .carousel-title {
        font-size: 20px;
        font-weight: 600;
        color: #2c2c2c;
        margin-left: 40px;
        font-family: Quicksand-SemiBold;
      }

      #${CAROUSEL_ID} .carousel-container {
        position: relative;
        padding: 0 50px;
      }

      #${CAROUSEL_ID} .carousel-wrapper {
        overflow: hidden;
        position: relative;
      }

      #${CAROUSEL_ID} .carousel-track {
        display: flex;
        transition: transform 0.3s ease-out;
        gap: 10px;
      }

      #${CAROUSEL_ID} .product-card {
        flex: 0 0 auto;
        background: #fff;
        border: 1px solid #ebebeb;
        border-radius: 4px;
        padding: 12px;
        box-sizing: border-box;
        cursor: pointer;
        // transition: all 0.2s ease;
        position: relative;
        width: 100%;
        // height: 100%;
        overflow: hidden;
      }

      

      #${CAROUSEL_ID} .product-card:hover {
        box-shadow: 0 2px 12px rgba(0,0,0,0.08);
        border-color: #ddd;
      }

      #${CAROUSEL_ID} .product-card-inner {
        display: flex;
        flex-direction: column;
        height: 100%;
      }

      #${CAROUSEL_ID} .product-badges {
        position: absolute;
        top: 8px;
        left: 8px;
        z-index: 2;
      }

      #${CAROUSEL_ID} .badge-most-sold {
        background: #00a8e1;
        color: #fff;
        padding: 4px 6px;
        border-radius: 50%;
        font-size: 8px;
        font-weight: 700;
        text-align: center;
        line-height: 1.1;
        width: 42px;
        height: 42px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-transform: uppercase;
      }

      #${CAROUSEL_ID} .badge-text-small {
        font-size: 7px;
      }

      #${CAROUSEL_ID} .favorite-btn {
        position: absolute;
        top: 8px;
        right: 8px;
        background: transparent;
        border: none;
        width: 28px;
        height: 28px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        z-index: 2;
        padding: 0;
      }

      #${CAROUSEL_ID} .favorite-btn:hover .heart-icon {
        stroke: #ff6000;
      }

      #${CAROUSEL_ID} .heart-icon {
        width: 18px;
        height: 18px;
        transition: all 0.2s;
      }

      #${CAROUSEL_ID} .product-image-wrapper {
        position: relative;
        width: 100%;
        padding-bottom: 100%;
        margin-bottom: 10px;
        overflow: hidden;
      }

      #${CAROUSEL_ID} .product-image {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        object-fit: contain;
      }

      #${CAROUSEL_ID} .product-brand {
        font-size: 13px;
        font-weight: 600;
        color: #2c2c2c;
        margin-bottom: 3px;
        font-family: Quicksand-SemiBold;
      }

      #${CAROUSEL_ID} .product-name {
        font-size: 12px;
        color: #6c6c6c;
        line-height: 1.3;
        margin-bottom: 8px;
        min-height: 32px;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        font-family: Quicksand-SemiBold;
      }

      #${CAROUSEL_ID} .product-rating {
        display: flex;
        align-items: center;
        gap: 3px;
        margin-bottom: 10px;
      }

      #${CAROUSEL_ID} .stars {
        display: flex;
        gap: 1px;
      }

      #${CAROUSEL_ID} .star {
        width: 12px;
        height: 12px;
      }

      #${CAROUSEL_ID} .rating-count {
        font-size: 11px;
        color: #999;
        margin-left: 2px;
      }

      #${CAROUSEL_ID} .product-prices {
        display: flex;
        flex-direction: column;
        gap: 3px;
        margin-top: auto;
      }

      #${CAROUSEL_ID} .price-row {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      #${CAROUSEL_ID} .original-price {
        font-size: 12px;
        color: #999;
      }

      #${CAROUSEL_ID} .discount-badge {
        background: #00b874ff;
        color: #fff;
        padding: 2px 5px;
        border-radius: 3px;
        font-size: 11px;
        font-weight: 700;
      }

      #${CAROUSEL_ID} .current-price {
        font-size: 16px;
        font-weight: 700;
        color: #000000ff;
        font-family: Quicksand-SemiBold;
      }

      #${CAROUSEL_ID} .price-currency {
        font-size: 13px;
        font-weight: 400;
      }

      #${CAROUSEL_ID} .add-to-cart-btn {
        position: absolute;
        bottom: 12px;
        right: 12px;
        background-color: #ffffff;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s;
        padding: 0;
        box-shadow: 0 6px 2px 0 #b0b0b003, 0 2px 9px 0 #b0b0b014, 0 2px 4px 0 #b0b0b024, 0 0 1px 0 #b0b0b03d, 0 0 1px 0 #b0b0b047;
      }

      #${CAROUSEL_ID} .add-to-cart-btn:hover {
        background: #007ec5;
        transform: scale(1.05);
      }

      #${CAROUSEL_ID} .add-to-cart-btn:hover svg {
        stroke: #fff;
      }

      #${CAROUSEL_ID} .carousel-nav-btn {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        background: #fff;
        border: 1px solid #ddd;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        z-index: 3;
        transition: all 0.2s;
        box-shadow: 0 2px 6px rgba(0,0,0,0.1);
      }

      #${CAROUSEL_ID} .carousel-nav-btn:hover:not(:disabled) {
        background: #f8f8f8;
        border-color: #bbb;
      }

      #${CAROUSEL_ID} .carousel-nav-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }

      #${CAROUSEL_ID} .carousel-nav-btn.prev {
        left: 0;
      }

      #${CAROUSEL_ID} .carousel-nav-btn.next {
        right: 0;
      }

      /* Responsive card widths */
      @media (min-width: 1480px) {
        #${CAROUSEL_ID} .product-card {
          width: calc((100% - 40px) / 5);
        }
      }

      @media  (max-width: 1480px) {
        #${CAROUSEL_ID} .product-card {
          width: calc((100% - 30px) / 4);
        }
      }

      @media  (max-width: 1279px) {
        #${CAROUSEL_ID} .product-card {
          width: calc((100% - 20px) / 3);
          height: 60%;
        }
        #${CAROUSEL_ID} .carousel-inner {
          padding: 0 45px;
          height: 60%;
          max-width: 900px;
        }
      }

      @media  (max-width: 992px) {
        #${CAROUSEL_ID} .carousel-inner {
          max-width: 900px;
        }
    }

      @media  (max-width: 768px) {
        #${CAROUSEL_ID} .carousel-inner {
          max-width: 725px;
        }
        #${CAROUSEL_ID} .product-card {
          width: calc((100% - 10px) / 2);
        }

      }
    `;
		document.head.appendChild(style);
	}

	// Create product card HTML
	function createProductCard(product) {
		const isFavorite = favorites.includes(product.id);
		const discount = calculateDiscount(product.original_price, product.price);
		const hasDiscount = discount > 0;

		// Generate random rating for demo
		const rating = Math.floor(Math.random() * 2) + 4;
		const reviewCount = Math.floor(Math.random() * 20) + 1;

		return `
      <div class="product-card" data-product-id="${product.id}">
        <div class="product-card-inner">
          <div class="product-badges">
            <div class="badge-most-sold">
              <span>EN ÇOK</span>
              <span class="badge-text-small">SATAN</span>
            </div>
          </div>
          
          <button class="favorite-btn" data-product-id="${product.id}">
            <svg class="heart-icon" viewBox="0 0 24 24" fill="${isFavorite ? "#ff6000" : "none"}" stroke="${isFavorite ? "#ff6000" : "#ddd"}" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>

          <div class="product-image-wrapper">
            <img class="product-image" src="${product.img}" alt="${product.name}" loading="lazy">
          </div>

          <div class="product-brand">${product.brand}</div>
          <div class="product-name">${product.name}</div>

          <div class="product-rating">
            <div class="stars">
              ${Array(5)
								.fill(0)
								.map(
									(_, i) => `
                <svg class="star" viewBox="0 0 24 24" fill="${i < rating ? "#ffa500" : "#e5e5e5"}">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>`
								)
								.join("")}
            </div>
            <span class="rating-count">(${reviewCount})</span>
          </div>

          <div class="product-prices">
            ${
							hasDiscount
								? `
              <div class="price-row">
                <span class="original-price">${product.original_price} TL</span>
                <span class="discount-badge">%${discount}</span>
              </div>`
								: ""
						}
            <div class="price-row">
              <span class="current-price" style="color:${hasDiscount ? "#00b874ff" : "#000000ff"}">
                ${product.price} TL
              </span>
            </div>
          </div>

          <button class="add-to-cart-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#007ec5" stroke-width="2.5">
              <path d="M12 5v14M5 12h14"/>
            </svg>
          </button>
        </div>
      </div>
    `;
	}

	// Create carousel HTML
	function createCarousel() {
		const carousel = document.createElement("div");
		carousel.id = CAROUSEL_ID;
		carousel.innerHTML = `
      <div class="carousel-inner">
        <div class="carousel-header">
          <h2 class="carousel-title">Beğenebileceğinizi düşündüklerimiz</h2>
        </div>
        <div class="carousel-container">
          <button class="carousel-nav-btn prev" aria-label="Önceki">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="2.5">
              <path d="M15 18l-6-6 6-6"/>
            </svg>
          </button>
          <div class="carousel-wrapper">
            <div class="carousel-track"></div>
          </div>
          <button class="carousel-nav-btn next" aria-label="Sonraki">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="2.5">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </button>
        </div>
      </div>
    `;
		return carousel;
	}

	// Render products
	function renderProducts() {
		const track = document.querySelector(`#${CAROUSEL_ID} .carousel-track`);
		if (!track) return;

		track.innerHTML = products.map((product) => createProductCard(product)).join("");

		// Add click handlers
		products.forEach((product) => {
			const card = document.querySelector(`#${CAROUSEL_ID} [data-product-id="${product.id}"]`);
			if (!card) return;

			// Product card click
			card.addEventListener("click", (e) => {
				if (!e.target.closest(".favorite-btn") && !e.target.closest(".add-to-cart-btn")) {
					window.open(product.url, "_blank");
				}
			});

			// Favorite button click
			const favoriteBtn = card.querySelector(".favorite-btn");
			if (favoriteBtn) {
				favoriteBtn.addEventListener("click", (e) => {
					e.stopPropagation();
					toggleFavorite(product.id);
				});
			}
		});

		updateCarouselPosition();
	}

	function updateCarouselPosition() {
		const track = document.querySelector(`#${CAROUSEL_ID} .carousel-track`);
		const prevBtn = document.querySelector(`#${CAROUSEL_ID} .carousel-nav-btn.prev`);
		const nextBtn = document.querySelector(`#${CAROUSEL_ID} .carousel-nav-btn.next`);

		if (!track || !prevBtn || !nextBtn) return;

		// const itemsPerView = getItemsPerView();
		const cardWidth = track.querySelector(".product-card")?.offsetWidth || 0;
		const gap = 10;
		const translateX = currentIndex * (cardWidth + gap);

		track.style.transform = `translateX(-${translateX}px)`;

		// prevBtn.disabled = currentIndex === 0;
		// nextBtn.disabled = currentIndex >= products.length - itemsPerView;
	}

	// Navigate carousel
	function navigate(direction) {
		const itemsPerView = getItemsPerView();
		const maxIndex = Math.max(0, products.length - itemsPerView);

		if (direction === "next") {
			currentIndex = Math.min(currentIndex + 1, maxIndex);
		} else {
			currentIndex = Math.max(currentIndex - 1, 0);
		}

		updateCarouselPosition();
	}

	// Initialize carousel
	function init() {
		implementStyle();

		const heroTarget = document.querySelector(".hero.banner");
		if (!heroTarget) {
			console.error("class not found");
			return;
		}

		const carousel = createCarousel();
		heroTarget.insertAdjacentElement("afterend", carousel);

		const prevBtn = document.querySelector(`#${CAROUSEL_ID} .carousel-nav-btn.prev`);
		const nextBtn = document.querySelector(`#${CAROUSEL_ID} .carousel-nav-btn.next`);

		if (prevBtn) prevBtn.addEventListener("click", () => navigate("prev"));
		if (nextBtn) nextBtn.addEventListener("click", () => navigate("next"));

		// Fetch products
		fetch(API_URL)
			.then((response) => response.json())
			.then((data) => {
				products = data;
				renderProducts();
			})
			.catch((error) => {
				console.error("Error fetching products:", error);
			});

		// Handle window resize
		let resizeTimer;
		window.addEventListener("resize", () => {
			clearTimeout(resizeTimer);
			resizeTimer = setTimeout(() => {
				currentIndex = 0;
				updateCarouselPosition();
			}, 250);
		});
	}
	init();
})();
