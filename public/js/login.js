document.addEventListener('DOMContentLoaded', () => {
    const clientCard = document.getElementById('clientCard');
    const adminCard = document.getElementById('adminCard');
    const adminForm = document.getElementById('adminForm');
    const roleSelection = document.querySelector('.role-selection');
    const accessForm = document.getElementById('accessForm');
    const adminCodeInput = document.getElementById('adminCode');
    const backBtn = document.getElementById('backBtn');
    const errorMsg = document.getElementById('errorMsg');

    // Client Entry
    clientCard.addEventListener('click', () => {
        localStorage.setItem('userRole', 'cliente');
        window.location.href = '/';
    });

    // Toggle Admin Form
    adminCard.addEventListener('click', () => {
        roleSelection.style.display = 'none';
        adminForm.style.display = 'block';
        adminCodeInput.focus();
    });

    backBtn.addEventListener('click', () => {
        adminForm.style.display = 'none';
        roleSelection.style.display = 'flex';
        errorMsg.style.display = 'none';
    });

    // Admin Validation
    accessForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = adminCodeInput.value;

        if (code === '1234') {
            localStorage.setItem('userRole', 'admin');
            window.location.href = '/';
        } else {
            errorMsg.style.display = 'block';
            adminCodeInput.value = '';
            adminCodeInput.focus();
        }
    });

    // Carousel Background Logic (Same as app.js for consistency)
    initBackgroundSlider();
});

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
