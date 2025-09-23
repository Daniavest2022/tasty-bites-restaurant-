javascript
console.log("Script loaded successfully!");
// -------------------- GLOBAL STATE --------------------
let cart = JSON.parse(localStorage.getItem("tastyBitesCart")) || [];
let menuData = null; // Cache menu data after first fetch

// -------------------- UTILITIES --------------------
// Toast notification instead of alert()
function showToast(message) {
    let toast = document.createElement("div");
    toast.className = "toast-message";
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add("show"), 50);
    setTimeout(() => {
        toast.classList.remove("show");
        toast.addEventListener("transitionend", () => toast.remove());
    }, 3000);
}

// Save cart and update UI
function saveCart() {
    localStorage.setItem("tastyBitesCart", JSON.stringify(cart));
    updateCartCount();
}

// Update cart count in navbar
function updateCartCount() {
    const cartCountElement = document.getElementById("cart-count");
    if (cartCountElement) {
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCountElement.textContent = totalItems;
        cartCountElement.style.visibility = totalItems > 0 ? "visible" : "hidden";
    }
}

// Format price with Nigerian Naira symbol
function formatPrice(price) {
    return `₦${price.toLocaleString()}`;
}

// -------------------- MENU FUNCTIONALITY --------------------
async function loadMenuPage() {
    const menuContainer = document.getElementById("menu-container");
    if (!menuContainer) return;
    
    try {
        // Use the JSON menu you provided
        menuData = {
            "menuCategories": [
                {
                    "id": 1,
                    "name": "Swallows & Soups",
                    "items": [
                        {
                            "id": 101,
                            "name": "Pounded Yam & Egusi Soup",
                            "description": "A classic Nigerian combination. Smooth, stretchy pounded yam with a rich, nutty melon seed soup packed with assorted meat and fish.",
                            "price": 2500
                        },
                        {
                            "id": 102,
                            "name": "Eba with Okra Soup",
                            "description": "Garri (eba) paired with a fresh and drawy okra soup, filled with beef and stockfish.",
                            "price": 2200
                        }
                    ]
                },
                {
                    "id": 2,
                    "name": "Rice Dishes",
                    "items": [
                        {
                            "id": 201,
                            "name": "Jollof Rice",
                            "description": "The party favorite! Aromatic rice cooked in a rich blend of tomatoes, peppers, and spices. Served with fried plantain and chicken.",
                            "price": 1800
                        },
                        {
                            "id": 202,
                            "name": "Ofada Rice & Ayamase Stew",
                            "description": "Local ofada rice served with a signature green pepper stew and assorted meats. A true delicacy.",
                            "price": 3000
                        }
                    ]
                },
                {
                    "id": 3,
                    "name": "Small Chops & Sides",
                    "items": [
                        {
                            "id": 301,
                            "name": "Puff Puff",
                            "description": "A popular sweet, fluffy, deep-fried dough ball. Perfect as a snack.",
                            "price": 500
                        },
                        {
                            "id": 302,
                            "name": "Meat Pie",
                            "description": "Flaky pastry filled with seasoned minced meat and vegetables.",
                            "price": 700
                        },
                        {
                            "id": 303,
                            "name": "Dodo (Fried Plantain)",
                            "description": "Sweet, ripe plantains fried to golden perfection.",
                            "price": 800
                        }
                    ]
                },
                {
                    "id": 4,
                    "name": "Drinks",
                    "items": [
                        {
                            "id": 401,
                            "name": "Zobo",
                            "description": "A refreshing sweet and tangy hibiscus drink.",
                            "price": 500
                        },
                        {
                            "id": 402,
                            "name": "Chapman",
                            "description": "A popular Nigerian cocktail with a mix of fruity flavors.",
                            "price": 800
                        }
                    ]
                }
            ]
        };

        renderMenu(menuData);
    } catch (error) {
        console.error("Error loading menu:", error);
        menuContainer.innerHTML = `<p class="error-message">Failed to load menu. Please try again later.</p>`;
    }
}

function renderMenu(menuData) {
    const menuContainer = document.getElementById("menu-container");
    if (!menuContainer) return;

    let menuHTML = '';

    menuData.menuCategories.forEach(category => {
        menuHTML += `
            <div class="menu-category">
                <h2 class="category-title">${category.name}</h2>
                <div class="category-items">
        `;

        category.items.forEach(item => {
            menuHTML += `
                <div class="menu-item" data-id="${item.id}">
                    <div class="item-info">
                        <h3 class="item-name">${item.name}</h3>
                        <p class="item-description">${item.description}</p>
                        <p class="item-price">${formatPrice(item.price)}</p>
                    </div>
                    <button class="add-to-cart-btn" onclick="addToCart(${item.id})">
                        Add to Cart
                    </button>
                </div>
            `;
        });

        menuHTML += `
                </div>
            </div>
        `;
    });

    menuContainer.innerHTML = menuHTML;
}

function addToCart(itemId) {
    if (!menuData) return;
    
    // Find the item in our menu data
    let selectedItem = null;
    for (const category of menuData.menuCategories) {
        selectedItem = category.items.find(item => item.id === itemId);
        if (selectedItem) break;
    }
    
    if (!selectedItem) {
        showToast("Item not found!");
        return;
    }
    
    // Check if item is already in cart
    const existingItemIndex = cart.findIndex(item => item.id === itemId);
    
    if (existingItemIndex >= 0) {
        // Increment quantity if item exists
        cart[existingItemIndex].quantity += 1;
    } else {
        // Add new item to cart
        cart.push({
            id: selectedItem.id,
            name: selectedItem.name,
            price: selectedItem.price,
            quantity: 1
        });
    }
    
    saveCart();
    showToast(`${selectedItem.name} added to cart!`);
}

// -------------------- CART FUNCTIONALITY --------------------
function loadCartPage() {
    const cartContainer = document.getElementById("cart-container");
    if (!cartContainer) return;
    
    if (cart.length === 0) {
        cartContainer.innerHTML = `<p class="empty-cart-message">Your cart is empty</p>`;
        return;
    }
    
    let cartHTML = `
        <div class="cart-items">
            <h2>Your Order</h2>
    `;
    
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        cartHTML += `
            <div class="cart-item" data-id="${item.id}">
                <div class="cart-item-info">
                    <h3 class="cart-item-name">${item.name}</h3>
                    <p class="cart-item-price">${formatPrice(item.price)} × ${item.quantity}</p>
                </div>
                <div class="cart-item-controls">
                    <button class="quantity-btn minus" onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span class="quantity-display">${item.quantity}</span>
                    <button class="quantity-btn plus" onclick="updateQuantity(${item.id}, 1)">+</button>
                    <button class="remove-btn" onclick="removeFromCart(${item.id})">×</button>
                </div>
                <div class="cart-item-total">${formatPrice(itemTotal)}</div>
            </div>
        `;
    });
    
    cartHTML += `
            <div class="cart-total">
                <h3>Total: ${formatPrice(total)}</h3>
            </div>
            <button class="checkout-btn btn btn-success" onclick="proceedToCheckout()">Proceed to Checkout</button>
        </div>
    `;
    
    cartContainer.innerHTML = cartHTML;
}

function updateQuantity(itemId, change) {
    const itemIndex = cart.findIndex(item => item.id === itemId);
    
    if (itemIndex >= 0) {
        cart[itemIndex].quantity += change;
        
        // Remove item if quantity becomes 0 or less
        if (cart[itemIndex].quantity <= 0) {
            cart.splice(itemIndex, 1);
            showToast("Item removed from cart");
        }
        
        saveCart();
        loadCartPage(); // Refresh cart display
    }
}

function removeFromCart(itemId) {
    const itemIndex = cart.findIndex(item => item.id === itemId);
    
    if (itemIndex >= 0) {
        const removedItem = cart[itemIndex];
        cart.splice(itemIndex, 1);
        saveCart();
        showToast(`${removedItem.name} removed from cart`);
        loadCartPage(); // Refresh cart display
    }
}

function proceedToCheckout() {
    if (cart.length === 0) {
        showToast("Your cart is empty!");
        return;
    }
    
    // In a real application, this would redirect to a checkout page
    // For now, we'll just show a confirmation message
    showToast("Proceeding to checkout...");
    
    // Calculate total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    console.log("Checkout total:", formatPrice(total));
    
    // Here you would typically:
    // 1. Redirect to a checkout page, or
    // 2. Show a checkout form, or
    // 3. Integrate with a payment processor
}

// -------------------- NAVBAR FUNCTIONALITY --------------------
function toggleMobileMenu() {
    const navLinks = document.getElementById('nav-links');
    navLinks.classList.toggle('show');
}

// -------------------- ANIMATION FUNCTIONS --------------------
function animateElements() {
    // Animate hero content
    const heroContent = document.querySelector('.hero-content');
    if (heroContent) {
        setTimeout(() => {
            heroContent.classList.add('show');
        }, 300);
    }
    
    // Animate feature cards

​
// =========================
// HERO CAROUSEL
// =========================
let slideIndex = 0;

function showSlides() {
  const slides = document.querySelectorAll(".carousel-slide");
  slides.forEach(slide => slide.style.display = "none");

  slideIndex++;
  if (slideIndex > slides.length) { slideIndex = 1; }

  slides[slideIndex - 1].style.display = "block";
  setTimeout(showSlides, 5000); // auto change every 5s
}

function plusSlides(n) {
  const slides = document.querySelectorAll(".carousel-slide");
  slides.forEach(slide => slide.style.display = "none");

  slideIndex += n;
  if (slideIndex > slides.length) { slideIndex = 1; }
  if (slideIndex < 1) { slideIndex = slides.length; }

  slides[slideIndex - 1].style.display = "block";
}

document.addEventListener("DOMContentLoaded", showSlides);


// Mobile Menu Toggle
function toggleMobileMenu() {
  const navLinks = document.getElementById("nav-links");
  navLinks.classList.toggle("show");
}


// =========================
// MENU ITEMS DATA
// =========================
const menuItems = [
  { id: "jollof", name: "Jollof Rice", desc: "Classic smoky Nigerian Jollof rice with peppers.", price: 3000, img: "images/jollof.jpg" },
  { id: "efo", name: "Efo Riro", desc: "Rich spinach stew with assorted meats.", price: 2500, img: "images/efo.jpg" },
  { id: "egusi", name: "Egusi Soup", desc: "Ground melon seed soup with vegetables and meat.", price: 2800, img: "images/egusi.jpg" },
  { id: "puff", name: "Puff Puff", desc: "Sweet deep-fried dough balls.", price: 500, img: "images/puff.jpg" },
  { id: "moi", name: "Moi Moi", desc: "Steamed bean pudding wrapped in leaves.", price: 1200, img: "images/moi.jpg" },
  { id: "suya", name: "Suya", desc: "Spicy grilled beef skewers with onions and pepper.", price: 2000, img: "images/suya.jpg" },
  { id: "zobo", name: "Zobo Drink", desc: "Refreshing hibiscus drink infused with spices.", price: 800, img: "images/zobo.jpg" },
  { id: "chin", name: "Chin Chin", desc: "Crispy fried dough snack, lightly sweetened.", price: 700, img: "images/chin.jpg" },
];

// =========================
// RENDER MENU
// =========================
function renderMenu() {
  const container = document.getElementById("menu-container");
  if (!container) return;
  container.innerHTML = "";

  menuItems.forEach(item => {
    const el = document.createElement("div");
    el.className = "menu-item";
    el.innerHTML = `
      <img src="${item.img}" alt="${item.name}" style="width:100%;height:200px;object-fit:cover;border-radius:8px;">
      <h3>${item.name}</h3>
      <p>${item.desc}</p>
      <p class="price">₦${item.price}</p>
      <button class="btn btn-success">Add to Cart</button>
    `;
    el.querySelector("button").addEventListener("click", () => {
      Cart.addItem({id:item.id, name:item.name, price:item.price, quantity:1});
    });
    container.appendChild(el);
  });
}
document.addEventListener("DOMContentLoaded", renderMenu);
function renderEmptyState(container, totalElement, checkoutBtn) {
  const emptyMsg = document.createElement("p");
  emptyMsg.className = "empty-cart-message";
  emptyMsg.setAttribute("role", "status");
  emptyMsg.textContent =
    "Your cart is empty. Browse our menu to add some delicious food!";
  container.appendChild(emptyMsg);
  if (totalElement) totalElement.textContent = formatCurrency(0);
  if (checkoutBtn) checkoutBtn.disabled = true;
  updateCartCount();
}
function validateField(fieldEl) {
  const err = fieldEl.nextElementSibling;
  if (err && err.classList.contains("field-error")) {
    err.remove();
  }
  if (!fieldEl.value.trim()) {
    const message = "This field is required.";
    const err = document.createElement("div");
    err.className = "field-error";
    err.textContent = message;
    fieldEl.after(err);
    fieldEl.setAttribute("aria-invalid", "true");
    return false;
  }
  