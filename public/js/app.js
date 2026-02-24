const API_URL = '/atracciones';
const attractionsContainer = document.getElementById('attractionsContainer');
const modal = document.getElementById('modal');
const attractionForm = document.getElementById('attractionForm');
const addBtn = document.getElementById('addBtn');
const cancelBtn = document.getElementById('cancelBtn');
const modalTitle = document.getElementById('modalTitle');

const confirmPurchaseBtn = document.getElementById('confirmPurchaseBtn');
const salesTableBody = document.getElementById('salesTableBody');

let attractions = [];
let ticketTypes = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    const role = checkRole();
    fetchAttractions();
    if (role === 'admin') {
        fetchTicketTypes();
        fetchSales();
    }
    initBackgroundSlider();
});

function checkRole() {
    const role = localStorage.getItem('userRole');
    if (!role) {
        window.location.href = '/login';
        return;
    }

    if (role === 'admin') {
        document.body.classList.add('admin-mode');
    }
    return role;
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

async function fetchAttractions() {
    try {
        const response = await fetch(API_URL);
        attractions = await response.json();
        renderAttractions();
    } catch (error) {
        console.error('Error fetching attractions:', error);
    }
}

function renderAttractions() {
    attractionsContainer.innerHTML = attractions.map(attraction => `
        <div class="card">
            <div class="card-header">
                <div>
                    <h3 class="card-title">${attraction.nombre}</h3>
                    <p style="font-size: 0.8rem; color: var(--accent);">${attraction.categoria.toUpperCase()}</p>
                </div>
                <span class="badge badge-${getStatusClass(attraction.estado)}">${attraction.estado}</span>
            </div>
            <div class="card-info">
                <div class="info-item">
                    <span>Altura Mínima</span>
                    <span>${attraction.alturaMinima} cm</span>
                </div>
                <div class="info-item">
                    <span>Tiempo de Espera</span>
                    <span>${attraction.tiempoEspera} min</span>
                </div>
            </div>
            <div class="card-actions admin-only">
                <button class="btn btn-outline btn-sm" onclick="editAttraction(${attraction.id})">Editar</button>
                <button class="btn btn-outline btn-sm" style="color: var(--danger); border-color: rgba(239, 68, 68, 0.4);" onclick="deleteAttraction(${attraction.id})">Eliminar</button>
            </div>
        </div>
    `).join('');
}

function getStatusClass(estado) {
    if (estado === 'activa') return 'active';
    if (estado === 'en mantenimiento') return 'maintenance';
    return 'out';
}

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('userRole');
    window.location.href = '/login';
});

// Modal handling
addBtn.addEventListener('click', () => {
    modalTitle.innerText = 'Agregar Atracción';
    attractionForm.reset();
    document.getElementById('attractionId').value = '';
    modal.style.display = 'flex';
});

cancelBtn.addEventListener('click', () => {
    modal.style.display = 'none';
});

window.onclick = (event) => {
    if (event.target === modal) {
        modal.style.display = 'none';
    }
};

// --- Admin Sales Logic ---

async function fetchTicketTypes() {
    try {
        const response = await fetch('/boletos');
        ticketTypes = await response.json();
    } catch (error) {
        console.error('Error fetching tickets:', error);
    }
}

async function fetchSales() {
    try {
        const response = await fetch('/ventas');
        const sales = await response.json();
        renderSales(sales);
    } catch (error) {
        console.error('Error fetching sales:', error);
    }
}

function renderSales(sales) {
    if (!salesTableBody) return;

    salesTableBody.innerHTML = sales.reverse().map(sale => {
        const date = new Date(sale.timestamp).toLocaleString();
        const cliente = sale.cliente || 'Anónimo';
        let itemsHtml = '';

        Object.keys(sale.items).forEach(id => {
            const ticket = ticketTypes.find(t => t.id === id);
            const qty = sale.items[id];
            const name = ticket ? ticket.nombre : id;

            itemsHtml += `
                <div class="sales-item-tag">
                    ${qty}x ${name}
                </div>
            `;
        });

        return `
            <tr>
                <td>${date}</td>
                <td style="font-weight: 600; color: var(--text);">${cliente}</td>
                <td>${itemsHtml}</td>
                <td class="sales-total-cell">$${sale.total ? sale.total.toFixed(2) : '0.00'}</td>
            </tr>
        `;
    }).join('');
}

// Form submission
attractionForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('attractionId').value;

    const attractionData = {
        nombre: document.getElementById('nombre').value,
        categoria: document.getElementById('categoria').value,
        estado: document.getElementById('estado').value,
        alturaMinima: parseInt(document.getElementById('alturaMinima').value),
        tiempoEspera: parseInt(document.getElementById('tiempoEspera').value)
    };

    try {
        if (id) {
            // Update
            await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(attractionData)
            });
        } else {
            // Create
            await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(attractionData)
            });
        }

        modal.style.display = 'none';
        fetchAttractions();
    } catch (error) {
        console.error('Error saving attraction:', error);
    }
});

// Edit
window.editAttraction = (id) => {
    // id comes from HTML attribute, might be string or number
    const attraction = attractions.find(a => String(a.id) === String(id));
    if (attraction) {
        modalTitle.innerText = 'Editar Atracción';
        document.getElementById('attractionId').value = attraction.id;
        document.getElementById('nombre').value = attraction.nombre;
        document.getElementById('categoria').value = attraction.categoria;
        document.getElementById('estado').value = attraction.estado;
        document.getElementById('alturaMinima').value = attraction.alturaMinima;
        document.getElementById('tiempoEspera').value = attraction.tiempoEspera;
        modal.style.display = 'flex';
    }
};

// Delete
window.deleteAttraction = async (id) => {
    if (confirm('¿Estás seguro de que deseas eliminar esta atracción?')) {
        try {
            const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
            if (!response.ok) throw new Error('Failed to delete');
            fetchAttractions();
        } catch (error) {
            console.error('Error deleting attraction:', error);
            alert('Error al eliminar la atracción. Por favor, intenta de nuevo.');
        }
    }
};
