// header on scroll
const header = document.getElementById('siteHeader');
window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
});

// mobile nav
const nav = document.getElementById('siteNav');
const navToggle = document.getElementById('navToggle');
const navClose = document.getElementById('navClose');

navToggle.addEventListener('click', () => nav.classList.toggle('open'));
navClose.addEventListener('click', () => nav.classList.remove('open'));
document.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', () => nav.classList.remove('open')));

// reveal on scroll
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.15 });
revealEls.forEach(el => io.observe(el));

// carousel controls
document.querySelectorAll('.car-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const track = document.getElementById(btn.dataset.car);
        const cardWidth = track.querySelector('.card').offsetWidth + 22;
        track.scrollBy({ left: btn.classList.contains('next') ? cardWidth * 2 : -cardWidth * 2, behavior: 'smooth' });
    });
});

// category pills scroll to block + active state
const pills = document.querySelectorAll('.cat-pill');
pills.forEach(pill => {
    pill.addEventListener('click', () => {
        pills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        document.getElementById(pill.dataset.target).scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});

/* ============================================================
   CARRINHO DE COMPRAS
   ============================================================ */

// Guarda os produtos adicionados. Cada item: { name, price, qty }
let cart = [];

// Referências dos elementos do carrinho
const cartWrapper = document.getElementById('cartWrapper');
const cartPanel = document.getElementById('cartPanel');
const cartItemsList = document.getElementById('cartItemsList');
const cartEmptyMsg = document.getElementById('cartEmptyMsg');
const cartTotalEl = document.getElementById('cartTotal');
const abrirCarrinho = document.getElementById('abrir-carrinho');
const botaoWhatsapp = document.getElementById('botaoWhatsapp');
const cartSummary = document.getElementById('cartSummary');

// Transforma um número em texto de moeda. Ex: 14.9 -> "R$14,90"
function formatBRL(value) {
    return 'R$' + value.toFixed(2).replace('.', ',');
}

// Tenta ler um preço no formato "R$14,90" dentro do texto do card.
// Retorna null se o texto não for um preço (ex: "Roll-on", "Kit", "120g") --
// isso acontece nos produtos que ainda não têm preço definido no site.
function parsePriceFromText(text) {
    const match = text.match(/R\$\s*([\d.]+,\d{2})/);
    if (!match) return null;
    return parseFloat(match[1].replace('.', '').replace(',', '.'));
}

// Adiciona um produto ao carrinho, ou aumenta a quantidade se já existir
function addToCart(name, price) {
    const existing = cart.find(item => item.name === name);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ name, price, qty: 1 });
    }
    renderCart();
}

// Aumenta a quantidade de um item que já está no carrinho
function increaseQty(name) {
    const item = cart.find(i => i.name === name);
    if (item) item.qty += 1;
    renderCart();
}

// Diminui a quantidade; remove o item se a quantidade chegar a zero
function decreaseQty(name) {
    const item = cart.find(i => i.name === name);
    if (!item) return;
    item.qty -= 1;
    if (item.qty <= 0) {
        cart = cart.filter(i => i.name !== name);
    }
    renderCart();
}

// Remove um item do carrinho por completo, independente da quantidade
function removeFromCart(name) {
    cart = cart.filter(i => i.name !== name);
    renderCart();
}

// Redesenha a lista de itens e o total sempre que o carrinho muda
function renderCart() {
    cartItemsList.innerHTML = '';
    cartEmptyMsg.classList.toggle('hidden', cart.length > 0);

    let total = 0;

    cart.forEach(item => {
        total += item.price * item.qty;

        const row = document.createElement('div');
        row.className = 'cart-item';
        row.innerHTML = `
            <span class="cart-item-name">${item.name}</span>
            <div class="cart-item-qty">
                <button class="qty-btn minus" aria-label="Diminuir quantidade">−</button>
                <span class="qty-value">${item.qty}</span>
                <button class="qty-btn plus" aria-label="Aumentar quantidade">+</button>
            </div>
            <span class="cart-item-price">${formatBRL(item.price * item.qty)}</span>
            <button class="remove-btn" aria-label="Remover produto"><i class="bi bi-trash"></i></button>
        `;

        row.querySelector('.minus').addEventListener('click', () => decreaseQty(item.name));
        row.querySelector('.plus').addEventListener('click', () => increaseQty(item.name));
        row.querySelector('.remove-btn').addEventListener('click', () => removeFromCart(item.name));

        cartItemsList.appendChild(row);
    });

    cartTotalEl.textContent = formatBRL(total);
    updateCartVisibility();
}

function updateCartVisibility() {
    const hasItems = cart.length > 0;
    cartWrapper.classList.toggle('visible', hasItems);
    document.body.style.paddingBottom = hasItems ? cartWrapper.offsetHeight + 'px' : '';
}

// ------------------------------------------------------------
// Clique nos botões "+" de cada card de produto (ícone bi-cart-plus)
// Usa delegação de evento: um único listener no documento inteiro,
// que verifica se o clique aconteceu dentro de um elemento ".add".
// Assim funciona pra todos os cards já existentes e também pra
// produtos futuros, sem precisar repetir código pra cada card.
// ------------------------------------------------------------
document.addEventListener('click', (e) => {
    const addBtn = e.target.closest('.add');
    if (!addBtn) return;

    const card = addBtn.closest('.card');
    const name = card.querySelector('h4').textContent.trim();
    const priceText = card.querySelector('.price').textContent.trim();
    const price = parsePriceFromText(priceText) ?? 0; // 0 se o produto ainda não tem preço definido

    addToCart(name, price);
});

// ------------------------------------------------------------
// Abrir/fechar o painel do carrinho ao clicar (ou usar o teclado) na seta
// ------------------------------------------------------------
function toggleCartPanel() {
    cartPanel.classList.toggle('open');
    abrirCarrinho.classList.toggle('open');
}

abrirCarrinho.addEventListener('click', toggleCartPanel);

abrirCarrinho.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleCartPanel();
    }
});

cartSummary.addEventListener('click', toggleCartPanel);

cartSummary.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleCartPanel();
    }
});

// ------------------------------------------------------------
// Botão "Finalizar compra": monta a lista do carrinho numa mensagem
// e abre o WhatsApp já com o texto preenchido
// ------------------------------------------------------------
botaoWhatsapp.addEventListener('click', () => {
    if (cart.length === 0) {
        alert('Seu carrinho está vazio.');
        return;
    }

    let mensagem = 'Olá! Gostaria de finalizar esse pedido:%0A%0A';
    cart.forEach(item => {
        mensagem += `• ${item.qty}x ${item.name} - ${formatBRL(item.price * item.qty)}%0A`;
    });
    const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    mensagem += `%0ATotal: ${formatBRL(total)}`;

    window.open(`https://wa.me/5535984011734?text=${mensagem}`, '_blank');
});

window.addEventListener('resize', updateCartVisibility);