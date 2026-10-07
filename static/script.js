async function loadMenu() {
    const response = await fetch('/menu');
    const menu = await response.json();

    const menuList = document.getElementById('menu-list');
    menuList.innerHTML = ''; // очищаем "Загрузка..."

    menu.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.innerHTML = `
            <h3>${item.name}</h3>
            <p>${item.description}</p>
            <p>Цена: $${item.price}</p>
            <hr>
        `;
        menuList.appendChild(itemDiv);
    });
}

loadMenu();

document.getElementById('order-form').addEventListener('submit', async function(event) {
    event.preventDefault(); // чтобы страница не перезагружалась при отправке формы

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
        resultDiv.innerHTML = `<p>Заказ #${order.id} оформлен! Сумма: $${order.total_price}</p>`;
    } else {
        const error = await response.json();
        resultDiv.innerHTML = `<p style="color: red;">Ошибка: ${error.detail}</p>`;
    }
});