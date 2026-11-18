async function loadMenu() {
    const response = await fetch('/menu');
    const menu = await response.json();

    const menuList = document.getElementById('menu-list');
    menuList.innerHTML = '';

    menu.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'menu-item';
        itemDiv.innerHTML = `
            <h3 class="name"></h3>
            <p class="description"></p>
            <p class="price">$${item.price}</p>
        `;
        itemDiv.querySelector('.name').textContent = item.name;
        itemDiv.querySelector('.description').textContent = item.description;
        menuList.appendChild(itemDiv);
    });
}

loadMenu();

document.getElementById('order-form').addEventListener('submit', async function(event) {
    event.preventDefault();

    const customerName = document.getElementById('customer-name').value;
    const itemId = parseInt(document.getElementById('item-id').value);
    const quantity = parseInt(document.getElementById('quantity').value);

    const response = await fetch('/orders', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            customer_name: customerName,
            item_id: itemId,
            quantity: quantity
        })
    });

    const resultDiv = document.getElementById('order-result');

    if (response.ok) {
        const order = await response.json();
        resultDiv.textContent = `Заказ #${order.id} оформлен! Сумма: $${order.total_price}`;
        resultDiv.style.color = '';
    } else {
        const error = await response.json();

        let message;
        if (Array.isArray(error.detail)) {
            message = error.detail[0].msg;   // ошибка валидации (422)
        } else {
            message = error.detail;          // обычная ошибка (404 и т.д.)
        }

        resultDiv.textContent = `Ошибка: ${message}`;
        resultDiv.style.color = 'red';
    }
});
