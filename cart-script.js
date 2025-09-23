/* cart-script.js
   Final version: clean, safe, styled to match index.html + style.css
*/

console.log("Cart script loaded ✅");

const Cart = (function () {
  let cart = JSON.parse(localStorage.getItem("tastyBitesCart")) || [];

  // ---------- Helpers ----------
  function saveCart() {
    localStorage.setItem("tastyBitesCart", JSON.stringify(cart));
  }

  function formatCurrency(amount) {
    try {
      return new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        minimumFractionDigits: 2,
      }).format(amount);
    } catch {
      return `₦${Number(amount).toFixed(2)}`;
    }
  }

  function getElement(id) {
    return document.getElementById(id);
  }

  function escapeHtml(unsafe) {
    if (typeof unsafe !== "string") return unsafe;
    return unsafe.replace(/[&<>"']/g, (match) => {
      const map = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      };
      return map[match];
    });
  }

  // ---------- Rendering ----------
  function renderEmptyState(container, totalElement, checkoutBtn) {
    container.innerHTML = "";
    const emptyMsg = document.createElement("div");
    emptyMsg.className = "empty-cart-message";
    emptyMsg.setAttribute("role", "status");
    emptyMsg.textContent =
      "Your cart is empty. Browse our menu to add some delicious food!";
    container.appendChild(emptyMsg);

    if (totalElement) totalElement.textContent = formatCurrency(0);
    if (checkoutBtn) checkoutBtn.disabled = true;

    updateCartCount();
  }

  function updateCartPage() {
    const container = getElement("cart-items-container");
    const totalElement = getElement("cart-total");
    const checkoutBtn = getElement("checkout-btn");

    if (!container || !totalElement || !checkoutBtn) return;

    container.innerHTML = "";

    if (cart.length === 0) {
      renderEmptyState(container, totalElement, checkoutBtn);
      return;
    }

    let total = 0;

    cart.forEach((item) => {
      const itemEl = document.createElement("div");
      itemEl.className = "cart-item";

      // Item info
      const itemInfo = document.createElement("div");
      itemInfo.className = "cart-item-info";
      itemInfo.innerHTML = `
        <div class="cart-item-name">${escapeHtml(item.name)}</div>
        <div class="cart-item-price">${formatCurrency(item.price)}</div>
      `;

      // Controls
      const controls = document.createElement("div");
      controls.className = "cart-item-controls";

      const decreaseBtn = document.createElement("button");
      decreaseBtn.type = "button";
      decreaseBtn.className = "btn btn-success";
      decreaseBtn.textContent = "−";
      decreaseBtn.setAttribute(
        "aria-label",
        `Decrease quantity of ${item.name}`
      );
      decreaseBtn.addEventListener("click", () => {
        if (item.quantity > 1) {
          item.quantity -= 1;
        } else {
          if (confirm(`Remove ${item.name} from cart?`)) {
            cart = cart.filter((i) => i.id !== item.id);
          } else {
            return;
          }
        }
        saveCart();
        updateCartPage();
      });

      const qty = document.createElement("span");
      qty.className = "quantity-display";
      qty.textContent = item.quantity;
      qty.setAttribute("aria-live", "polite");

      const increaseBtn = document.createElement("button");
      increaseBtn.type = "button";
      increaseBtn.className = "btn btn-success";
      increaseBtn.textContent = "+";
      increaseBtn.setAttribute(
        "aria-label",
        `Increase quantity of ${item.name}`
      );
      increaseBtn.addEventListener("click", () => {
        item.quantity += 1;
        saveCart();
        updateCartPage();
      });

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn btn-danger delete-btn";
      removeBtn.textContent = "🗑";
      removeBtn.setAttribute("aria-label", `Remove ${item.name} from cart`);
      removeBtn.addEventListener("click", () => {
        if (!confirm(`Remove ${item.name} from the cart?`)) return;
        cart = cart.filter((i) => i.id !== item.id);
        saveCart();
        updateCartPage();
      });

      controls.append(decreaseBtn, qty, increaseBtn, removeBtn);
      itemEl.append(itemInfo, controls);
      container.appendChild(itemEl);

      total += Number(item.price) * Number(item.quantity);
    });

    totalElement.textContent = formatCurrency(total);
    checkoutBtn.disabled = false;

    updateCartCount();
  }

  // ---------- Cart Count in Navbar ----------
  function updateCartCount() {
    const cartCountElement = getElement("cart-count");
    if (!cartCountElement) return;
    const totalItems = cart.reduce(
      (sum, item) => sum + Number(item.quantity),
      0
    );
    cartCountElement.textContent = totalItems;
    cartCountElement.style.visibility = totalItems > 0 ? "visible" : "hidden";
  }

  // ---------- Public API ----------
  function addItem(newItem) {
    if (!newItem || !newItem.id) {
      console.warn("Cart.addItem: invalid item", newItem);
      return;
    }

    const existing = cart.find((i) => i.id === newItem.id);
    if (existing) {
      existing.quantity += Number(newItem.quantity || 1);
    } else {
      cart.push({
        id: newItem.id,
        name: newItem.name || "Item",
        price: isNaN(Number(newItem.price)) ? 0 : Number(newItem.price),
        quantity: Number(newItem.quantity) || 1,
      });
    }
    saveCart();
    updateCartPage();
  }

  function clearCart(confirmBefore = true) {
    if (confirmBefore && !confirm("Clear the entire cart?")) return;
    cart = [];
    saveCart();
    updateCartPage();
  }

  return {
    init: function () {
      document.addEventListener("DOMContentLoaded", () => {
        updateCartPage();

        const checkoutBtn = getElement("checkout-btn");
        if (checkoutBtn) {
          checkoutBtn.addEventListener("click", (e) => {
            e.preventDefault();
            window.location.href =
              checkoutBtn.getAttribute("data-href") || "checkout.html";
          });
        }

        const clearBtn = getElement("clear-cart-btn");
        if (clearBtn) {
          clearBtn.addEventListener("click", () => clearCart(true));
        }
      });
    },
    addItem,
    clearCart,
    _getCart: () => JSON.parse(JSON.stringify(cart)), // for debugging
  };
})();

// Init
Cart.init();


