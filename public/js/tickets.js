const ticketsContainer = document.getElementById('ticketsContainer');
const purchaseTotal = document.getElementById('purchaseTotal');
const confirmPurchaseBtn = document.getElementById('confirmPurchaseBtn');
const successModal = document.getElementById('successModal');
const clienteNombreInput = document.getElementById('clienteNombre');

let ticketTypes = [];
let currentPurchase = {};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkRole();
    fetchTicketTypes();
    initBackgroundSlider();

    // Validate on name input
    clienteNombreInput.addEventListener('input', calculateTotal);
});

function checkRole() {
    const role = localStorage.getItem('userRole');
    if (!role) {
        window.location.href = '/login';
        return;
    }
}

function initBackgroundSlider() {
    const slides = document.querySelectorAll('.slide');
    if (slides.length === 0) return;

    let currentSlide = 0;
    setInterval(() => {
        slides[currentSlide].classList.remove('active');
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].classList.add('active');
    }, 5000);
}

async function fetchTicketTypes() {
    try {
        const response = await fetch('/boletos');
        ticketTypes = await response.json();
        renderTickets();
    } catch (error) {
        console.error('Error fetching tickets:', error);
    }
}

function renderTickets() {
    ticketsContainer.innerHTML = ticketTypes.map(ticket => {
        const qty = currentPurchase[ticket.id] || 0;
        return `
            <div class="ticket-card">
                <div class="ticket-info">
                    <h4>${ticket.nombre}</h4>
                    <p>${ticket.descripcion}</p>
                    <span class="ticket-price">$${ticket.precio}</span>
                </div>
                <div class="quantity-control">
                    <button class="qty-btn" onclick="updateQuantity('${ticket.id}', -1)" ${qty === 0 ? 'disabled' : ''}>-</button>
                    <span class="qty-value">${qty}</span>
                    <button class="qty-btn" onclick="updateQuantity('${ticket.id}', 1)">+</button>
                </div>
            </div>
        `;
    }).join('');
    calculateTotal();
}

window.updateQuantity = (id, delta) => {
    const currentQty = currentPurchase[id] || 0;
    const newQty = Math.max(0, currentQty + delta);

    if (newQty === 0) {
        delete currentPurchase[id];
    } else {
        currentPurchase[id] = newQty;
    }

    renderTickets();
};

function calculateTotal() {
    let total = 0;
    let totalItems = 0;

    Object.keys(currentPurchase).forEach(id => {
        const ticket = ticketTypes.find(t => t.id === id);
        if (ticket) {
            total += ticket.precio * currentPurchase[id];
            totalItems += currentPurchase[id];
        }
    });

    const hasName = clienteNombreInput.value.trim().length > 0;

    purchaseTotal.innerText = `$${total.toFixed(2)}`;
    confirmPurchaseBtn.disabled = totalItems === 0 || !hasName;
}

document.getElementById('confirmPurchaseBtn').addEventListener('click', async () => {
    const nombre = clienteNombreInput.value.trim();
    if (!nombre) {
        alert('Por favor, ingresa tu nombre para continuar.');
        return;
    }

    try {
        const response = await fetch('/comprar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                cliente: nombre,
                items: currentPurchase,
                total: parseFloat(purchaseTotal.innerText.replace('$', '')),
                timestamp: new Date().toISOString()
            })
        });

        if (response.ok) {
            successModal.style.display = 'flex';
            currentPurchase = {}; // Reset
            clienteNombreInput.value = ''; // Reset name
            renderTickets(); // Reset UI
        }
    } catch (error) {
        console.error('Error during purchase:', error);
        alert('Hubo un error al procesar tu compra. Por favor, intenta de nuevo.');
    }
});

document.getElementById('closeSuccessBtn').addEventListener('click', () => {
    successModal.style.display = 'none';
});

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('userRole');
    window.location.href = '/login';
});

window.onclick = (event) => {
    if (event.target === successModal) {
        successModal.style.display = 'none';
    }
};
