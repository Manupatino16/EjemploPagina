// Variables globales
let currentSlide = 0;
const slides = document.querySelectorAll('.carousel-slide');
const totalSlides = slides.length;

// Inicialización cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    // Agregar clase para habilitar JavaScript
    document.body.classList.add('js-enabled');
    
    // Asegurar que la sección de inicio esté activa por defecto
    showSection('inicio');
    
    // Marcar el link de inicio como activo
    const inicioLink = document.querySelector('.nav-link[data-section="inicio"]');
    if (inicioLink) {
        inicioLink.classList.add('active');
    }
    
    initializeCarousel();
    initializeNavigation();
    initializeSearch();
    startAutoSlide();
});

// Inicializar carrusel
function initializeCarousel() {
    const carousel = document.getElementById('carousel');
    const indicators = document.getElementById('indicators');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    if (!carousel || !indicators || !prevBtn || !nextBtn) {
        console.log('Elementos del carrusel no encontrados');
        return;
    }

    // Crear indicadores
    for (let i = 0; i < totalSlides; i++) {
        const indicator = document.createElement('div');
        indicator.classList.add('indicator');
        if (i === 0) indicator.classList.add('active');
        indicator.addEventListener('click', () => goToSlide(i));
        indicators.appendChild(indicator);
    }

    // Event listeners para botones
    prevBtn.addEventListener('click', prevSlide);
    nextBtn.addEventListener('click', nextSlide);

    // Actualizar carrusel
    updateCarousel();
}

// Funciones del carrusel
function updateCarousel() {
    const carousel = document.getElementById('carousel');
    const indicators = document.querySelectorAll('.indicator');
    
    if (!carousel) return;
    
    carousel.style.transform = `translateX(-${currentSlide * 100}%)`;
    
    // Actualizar indicadores
    indicators.forEach((indicator, index) => {
        indicator.classList.toggle('active', index === currentSlide);
    });

    // Actualizar slides activos
    slides.forEach((slide, index) => {
        slide.classList.toggle('active', index === currentSlide);
    });
}

function nextSlide() {
    currentSlide = (currentSlide + 1) % totalSlides;
    updateCarousel();
}

function prevSlide() {
    currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
    updateCarousel();
}

function goToSlide(slideIndex) {
    currentSlide = slideIndex;
    updateCarousel();
}

// Auto-slide del carrusel
function startAutoSlide() {
    setInterval(() => {
        nextSlide();
    }, 5000); // Cambia cada 5 segundos
}

// Inicializar navegación
function initializeNavigation() {
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Toggle menu móvil
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });
    }

    // Navegación entre secciones
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSection = link.getAttribute('data-section');
            
            if (targetSection) {
                showSection(targetSection);
                
                // Cerrar menú móvil si está abierto
                if (navMenu) navMenu.classList.remove('active');
                if (navToggle) navToggle.classList.remove('active');
                
                // Actualizar link activo
                navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            }
        });
    });
}

// Mostrar sección específica
function showSection(sectionId) {
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        
        // Scroll suave al inicio de la sección
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
}

// Inicializar búsqueda
function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');

    if (!searchInput || !searchBtn) return;

    function performSearch() {
        const searchTerm = searchInput.value.toLowerCase().trim();
        
        if (searchTerm === '') {
            alert('Por favor, ingresa un término de búsqueda');
            return;
        }

        // Buscar en todas las secciones
        const results = searchInContent(searchTerm);
        displaySearchResults(results, searchTerm);
    }

    searchBtn.addEventListener('click', performSearch);
    
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
}

// Función de búsqueda en contenido
function searchInContent(searchTerm) {
    const results = [];
    const sections = ['hoteles', 'turismo', 'emprendimientos'];
    
    sections.forEach(sectionId => {
        const section = document.getElementById(sectionId);
        if (!section) return;
        
        const cards = section.querySelectorAll('.hotel-card, .tourism-card, .business-card');
        
        cards.forEach(card => {
            const titleElement = card.querySelector('h3');
            const descriptionElement = card.querySelector('p');
            const categoryElement = card.querySelector('.business-category');
            
            if (!titleElement || !descriptionElement) return;
            
            const title = titleElement.textContent.toLowerCase();
            const description = descriptionElement.textContent.toLowerCase();
            const category = categoryElement ? categoryElement.textContent.toLowerCase() : '';
            
            if (title.includes(searchTerm) || 
                description.includes(searchTerm) || 
                category.includes(searchTerm)) {
                
                results.push({
                    section: sectionId,
                    title: titleElement.textContent,
                    description: descriptionElement.textContent.substring(0, 100) + '...',
                    element: card
                });
            }
        });
    });
    
    return results;
}

// Mostrar resultados de búsqueda
function displaySearchResults(results, searchTerm) {
    if (results.length === 0) {
        alert(`No se encontraron resultados para "${searchTerm}"`);
        return;
    }

    // Crear modal de resultados
    createSearchModal(results, searchTerm);
}

// Crear modal de resultados de búsqueda
function createSearchModal(results, searchTerm) {
    // Remover modal existente si existe
    const existingModal = document.getElementById('searchModal');
    if (existingModal) {
        existingModal.remove();
    }

    const modal = document.createElement('div');
    modal.id = 'searchModal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        z-index: 2000;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: fadeIn 0.3s ease;
    `;

    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
        background: white;
        padding: 30px;
        border-radius: 10px;
        max-width: 600px;
        max-height: 80vh;
        overflow-y: auto;
        position: relative;
        animation: slideIn 0.3s ease;
    `;

    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '&times;';
    closeBtn.style.cssText = `
        position: absolute;
        top: 10px;
        right: 15px;
        background: none;
        border: none;
        font-size: 24px;
        cursor: pointer;
        color: #666;
    `;
    closeBtn.addEventListener('click', () => modal.remove());

    const title = document.createElement('h3');
    title.textContent = `Resultados para "${searchTerm}" (${results.length})`;
    title.style.cssText = `
        color: var(--primary-color);
        margin-bottom: 20px;
        padding-right: 30px;
    `;

    modalContent.appendChild(closeBtn);
    modalContent.appendChild(title);

    results.forEach(result => {
        const resultItem = document.createElement('div');
        resultItem.style.cssText = `
            padding: 15px;
            border-bottom: 1px solid #eee;
            cursor: pointer;
            transition: background 0.3s ease;
        `;
        
        resultItem.addEventListener('mouseenter', () => {
            resultItem.style.background = '#f8f9fa';
        });
        
        resultItem.addEventListener('mouseleave', () => {
            resultItem.style.background = 'transparent';
        });

        resultItem.innerHTML = `
            <h4 style="color: var(--primary-color); margin-bottom: 5px;">${result.title}</h4>
            <p style="color: #666; font-size: 14px; margin-bottom: 5px;">${result.description}</p>
            <small style="color: var(--secondary-color); text-transform: capitalize;">Sección: ${result.section}</small>
        `;

        resultItem.addEventListener('click', () => {
            showSection(result.section);
            modal.remove();
            
            // Highlight del elemento encontrado
            setTimeout(() => {
                result.element.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'center' 
                });
                result.element.style.transform = 'scale(1.02)';
                result.element.style.boxShadow = '0 10px 30px rgba(44, 90, 160, 0.3)';
                
                setTimeout(() => {
                    result.element.style.transform = '';
                    result.element.style.boxShadow = '';
                }, 2000);
            }, 500);
        });

        modalContent.appendChild(resultItem);
    });

    modal.appendChild(modalContent);
    document.body.appendChild(modal);

    // Cerrar modal al hacer click fuera
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });

    // Agregar estilos de animación
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        @keyframes slideIn {
            from { transform: translateY(-50px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
}

// Funciones adicionales para mejorar la experiencia
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.backdropFilter = 'blur(10px)';
        } else {
            navbar.style.background = 'var(--white)';
            navbar.style.backdropFilter = 'none';
        }
    }
});

// Lazy loading para imágenes
const images = document.querySelectorAll('img');
if (window.IntersectionObserver) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.style.opacity = '0';
                img.style.transition = 'opacity 0.5s ease';
                
                img.onload = () => {
                    img.style.opacity = '1';
                };
                
                observer.unobserve(img);
            }
        });
    });

    images.forEach(img => imageObserver.observe(img));
}

// Smooth scroll para todos los enlaces internos
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Efectos de parallax ligero para el hero
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    if (hero && window.innerWidth > 768) { // Solo en desktop
        hero.style.transform = `translateY(${scrolled * 0.3}px)`;
    }
});

// Animación de entrada para las tarjetas
if (window.IntersectionObserver) {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Aplicar animación a todas las tarjetas
    document.querySelectorAll('.hotel-card, .tourism-card, .business-card, .info-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        cardObserver.observe(card);
    });
}

console.log('Portal Municipal - JavaScript cargado correctamente');