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
            <p>Клиент: ${order.customer_name}</p>
            <p>Блюдо: ${order.item_name} x${order.quantity}</p>
            <p>Сумма: $${order.total_price}</p>
            <p>Статус: <span id="status-${order.id}" class="status-${order.status}">${order.status}</span></p>
            <button onclick="updateStatus(${order.id}, 'cooking')">В готовке</button>
            <button onclick="updateStatus(${order.id}, 'delivered')">Доставлено</button>
            <button onclick="updateStatus(${order.id}, 'cancelled')">Отменить</button>
        `;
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
        document.getElementById(`status-${orderId}`).textContent = updatedOrder.status;
    } else {
        alert('Не удалось обновить статус');
    }
}

loadOrders();