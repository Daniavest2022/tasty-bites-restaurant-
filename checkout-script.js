console.log("✅ Checkout script loaded");

function formatCurrency(amount) {
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2
    }).format(amount);
  } catch {
    return "₦" + (Number(amount) || 0).toFixed(2);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const itemsEl = document.getElementById("checkout-items");
  const totalEl = document.getElementById("checkout-total");
  const formEl = document.getElementById("checkout-form");
  const summaryEl = document.getElementById("order-summary");

  // Get cart from localStorage
  const cart = JSON.parse(localStorage.getItem("tastyBitesCart")) || [];
  
  if (!cart.length) {
    itemsEl.innerHTML = `
      <div class="summary-card">
        <h2>Your cart is empty</h2>
        <p class="muted">You haven't added any meals yet.</p>
        <a href="menu.html" class="btn btn-primary">Continue Shopping</a>
      </div>
    `;
    formEl.style.display = "none";
    return;
  }

  let total = 0;
  let html = "<div class='order-section'>";
  cart.forEach(item => {
    const line = item.price * item.quantity;
    total += line;
    html += `
      <div class="order-item">
        <span>${item.name} × ${item.quantity}</span>
        <span>${formatCurrency(line)}</span>
      </div>
    `;
  });
  html += "</div>";
  itemsEl.innerHTML = html;
  totalEl.textContent = formatCurrency(total);

  // Update summary card
  if (summaryEl) {
    summaryEl.innerHTML = `
      <h2>You're ordering ${cart.length} item(s)</h2>
      <p>Total: ${formatCurrency(total)}</p>
    `;
  }

  // Handle form submit
  formEl.addEventListener("submit", e => {
    e.preventDefault();

    const order = {
      id: Date.now(),
      customer: {
        name: document.getElementById("customer-name").value,
        email: document.getElementById("customer-email").value,
        phone: document.getElementById("customer-phone").value,
        address: document.getElementById("customer-address").value
      },
      items: cart,
      total: total
    };

    // Save order for confirmation page
    localStorage.setItem("lastOrder", JSON.stringify(order));

    // Save to full order history
    const orders = JSON.parse(localStorage.getItem("tastyBitesOrders")) || [];
    orders.push(order);
    localStorage.setItem("tastyBitesOrders", JSON.stringify(orders));

    // Clear cart
    localStorage.removeItem("tastyBitesCart");

    // Redirect to confirmation page
    window.location.href = "order-confirmation.html";
  });
});