console.log("✅ Orders script loaded");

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
  const ordersEl = document.getElementById("orders-list");
  const clearBtn = document.getElementById("clear-orders");

  // Fetch all orders from localStorage
  const orders = JSON.parse(localStorage.getItem("tastyBitesOrders")) || [];

  if (!orders.length) {
    ordersEl.innerHTML =
      "<p class='muted'>No past orders found. Place an order to see it here.</p>";
    clearBtn.style.display = "none";
    return;
  }

  let html = "";
  orders
    .slice() // copy array
    .reverse() // newest first
    .forEach(order => {
      html += `
        <div class="order-section">
          <h3>Order #${order.id}</h3>
          <p class="small">
            <strong>${order.customer.name}</strong> — ${order.customer.phone}<br>
            ${order.customer.address}
          </p>
          ${order.items
            .map(
              item =>
                `<div class="order-item"><span>${item.name} × ${
                  item.quantity
                }</span><span>${formatCurrency(item.price * item.quantity)}</span></div>`
            )
            .join("")}
          <div class="totals">
            <div class="order-item">
              <strong>Total</strong>
              <strong>${formatCurrency(order.total)}</strong>
            </div>
          </div>
        </div>
      `;
    });

  ordersEl.innerHTML = html;

  // Clear order history
  clearBtn.addEventListener("click", () => {
    if (confirm("Clear all saved orders? This cannot be undone.")) {
      localStorage.removeItem("tastyBitesOrders");
      ordersEl.innerHTML =
        "<p class='muted'>No past orders found. Place an order to see it here.</p>";
      clearBtn.style.display = "none";
    }
  });
});