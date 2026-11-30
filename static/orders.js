function getAdminKey() {
    let key = sessionStorage.getItem('adminKey');
    if (!key) {
        key = prompt('Введите ключ администратора:');
        if (key) sessionStorage.setItem('adminKey', key);
    }
    return key;
}

async function loadOrders() {
  const response = await fetch('/orders', {
      headers: { 'X-Admin-Key': getAdminKey() }
    });
    if (response.status === 401) {
      sessionStorage.removeItem('adminKey');
      document.getElementById('orders-list').textContent =
          'Неверный ключ администратора. Обновите страницу и введите ключ снова.';
      return;
    }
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
    });
}

async function updateStatus(orderId, newStatus) {
    const response = await fetch(`/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Key': getAdminKey()
        },
        body: JSON.stringify({ status: newStatus })
    });

  if (response.status === 401) {
    sessionStorage.removeItem("adminKey");
    alert('Неверный ключ администратора. Обновите страницу и введите ключ снова.');
    return;
  }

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
