async function loadOrders() {
    const response = await fetch('/orders');
    const orders = await response.json();

    const ordersList = document.getElementById('orders-list');
    ordersList.innerHTML = '';

    if (orders.length === 0) {
        ordersList.innerHTML = '<p>Заказов пока нет.</p>';
        return;
    }

    orders.forEach(order => {
        const orderDiv = document.createElement('div');
        orderDiv.className = 'order-item';
        orderDiv.innerHTML = `
            <p><strong>Заказ #${order.id}</strong></p>
            <p>Клиент: <span class="customer"></span></p>
            <p>Блюдо: <span class="item"></span> x${order.quantity}</p>
            <p>Сумма: $${order.total_price}</p>
            <p>Статус: <span id="status-${order.id}" class="status"></span></p>
            <button onclick="updateStatus(${order.id}, 'cooking')">В готовке</button>
            <button onclick="updateStatus(${order.id}, 'delivered')">Доставлено</button>
            <button onclick="updateStatus(${order.id}, 'cancelled')">Отменить</button>
        `;
      const statusEl = orderDiv.querySelector('.status');
      statusEl.textContent = order.status;
      statusEl.className = 'status-' + order.status;
      orderDiv.querySelector('.customer').textContent = order.customer_name;
      orderDiv.querySelector('.item').textContent = order.item_name;
      ordersList.appendChild(orderDiv);
      ordersList.appendChild(orderDiv);
    });
}

async function updateStatus(orderId, newStatus) {
    const response = await fetch(`/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
    });

    if (response.ok) {
      const updatedOrder = await response.json();
      const statusEl = document.getElementById(`status-${orderId}`);
      statusEl.textContent = updatedOrder.status;
      statusEl.className = 'status-' + updatedOrder.status;
    } else {
        alert('Не удалось обновить статус');
    }
}

loadOrders();
