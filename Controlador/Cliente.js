const defaultProducts = [
  {
    id: 1,
    name: "Sérum Glow Niacinamida + Rose",
    category: "Sérums",
    audience: ["Mujer", "Hombre"],
    skinTypes: ["Mixta", "Grasa", "Normal"],
    price: 68900,
    tag: "Top Ventas",
    img: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=600&q=80",
    desc: "Minimiza poros, unifica el tono y aporta luminosidad inmediata sin sensación grasa.",
    actives: "Niacinamida 10%, Extracto de Rosa Damascena, Ácido Hialurónico."
  },
  {
    id: 2,
    name: "Crema Hidratante Botanique Calm",
    category: "Hidratantes",
    audience: ["Mujer"],
    skinTypes: ["Seca", "Sensible", "Mixta"],
    price: 74500,
    tag: "Piel Sensible",
    img: "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=600&q=80",
    desc: "Hidratación profunda de 24 horas con centella asiática y ceramidas reparadoras.",
    actives: "Centella Asiática, Ceramidas NP, Escualano Vegetal."
  },
  {
    id: 3,
    name: "Protector Solar Oil Control FPS 50+",
    category: "Protección Solar",
    audience: ["Hombre", "Mujer"],
    skinTypes: ["Grasa", "Mixta", "Normal"],
    price: 62000,
    tag: "Toque Seco",
    img: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80",
    desc: "Alta protección UVA/UVB con acabado mate invisible y cero residuo blanco.",
    actives: "Filtros Fotoestables, Sílice Matificante, Vitamina E."
  },
  {
    id: 4,
    name: "Gel Limpiador Suave Aminoácidos",
    category: "Limpiadores",
    audience: ["Hombre", "Mujer"],
    skinTypes: ["Mixta", "Sensible", "Grasa", "Seca", "Normal"],
    price: 49900,
    tag: "Nuevo",
    img: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=600&q=80",
    desc: "Limpia impurezas y exceso de sebo respetando la barrera natural de tu piel.",
    actives: "Complejo de Aminoácidos, Pantenol B5, Alantoína."
  },
  {
    id: 5,
    name: "Sérum Ácido Hialurónico Triple Peso",
    category: "Sérums",
    audience: ["Mujer", "Hombre"],
    skinTypes: ["Seca", "Mixta", "Normal"],
    price: 71000,
    tag: "Hidratación",
    img: "https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&w=600&q=80",
    desc: "Rellena líneas finas de deshidratación y devuelve elasticidad al rostro.",
    actives: "Ácido Hialurónico 2%, Beta-Glucano, Agua Termal."
  },
  {
    id: 6,
    name: "Gel Hidratante Refresh Men Control",
    category: "Hidratantes",
    audience: ["Hombre"],
    skinTypes: ["Grasa", "Mixta", "Normal"],
    price: 65000,
    tag: "Fórmula Ligera",
    img: "https://images.unsplash.com/photo-1629198688000-71f23e745b6e?auto=format&fit=crop&w=600&q=80",
    desc: "Textura acuosa de absorción ultrarrápida ideal para después del afeitado.",
    actives: "Zinc PCA, Aloe Vera Orgánico, Niacinamida 5%."
  }
];

const defaultUser = {
  id: 1,
  name: "María López",
  email: "maria.lopez@email.com",
  phone: "+57 310 456 7890",
  skinType: "Mixta",
  address: "Calle 12 # 45 - 20, Apto 302"
};

const defaultOrders = [
  {
    id: "SKN-1042",
    date: "2026-11-28",
    status: "Entregado",
    total: 130900,
    payment: "Transferencia / Nequi / Daviplata",
    items: ["1x Sérum Glow Niacinamida + Rose", "1x Protector Solar Oil Control FPS 50+"]
  },
  {
    id: "SKN-1089",
    date: "2026-12-04",
    status: "En camino",
    total: 74500,
    payment: "Pago contra entrega",
    items: ["1x Crema Hidratante Botanique Calm"]
  }
];

function mapearProductoCliente(item) {
  const precioNum = Number(String(item.precio ?? item.PrecioRegular ?? 0).replace(/[^\d.]/g, "")) || 0;
  const pielTexto = item.tipoPiel || item.TipoPielRecomendada || "Mixta";
  const skinTypes = pielTexto
    .split(",")
    .map(s => s.replace(/\(.*\)/, "").trim())
    .filter(Boolean);

  const genero = (item.genero || "").toLowerCase();
  const audience = genero === "hombre"
    ? ["Hombre"]
    : (genero === "mujer" ? ["Mujer"] : ["Mujer", "Hombre"]);

  return {
    id: Number(item.id ?? item.IdProducto ?? 0),
    name: item.nombre || item.NombreProducto || "Producto Skiniverse",
    category: item.categoria || item.Categoria || "Sérums",
    audience,
    skinTypes: skinTypes.length ? skinTypes : ["Mixta"],
    price: precioNum,
    tag: item.categoria || item.Categoria || "Skiniverse",
    img: item.imagen || item.ImagenUrl || "https://via.placeholder.com/300",
    desc: `Ideal para piel ${pielTexto}.`,
    actives: item.activos || item["Ingredientes Activos"] || "Fórmula Skiniverse"
  };
}

const dbService = {
  async getProducts() {
    try {
      const res = await fetch("../Modelo/ProductoModelo.php?accion=listar");
      if (res.ok) {
        const json = await res.json();
        const lista = Array.isArray(json) ? json : (json.data || json.items || []);
        if (Array.isArray(lista) && lista.length > 0) {
          const normalizados = lista.map(mapearProductoCliente);
          localStorage.setItem("skn_products", JSON.stringify(normalizados));
          return normalizados;
        }
      }
    } catch (_) {
      // Si falla la red, usa respaldo local
    }

    if (typeof DB_CONFIG !== "undefined" && DB_CONFIG.USE_BACKEND) {
      const res = await fetch(`${DB_CONFIG.BASE_URL}/productos.php`);
      return await res.json();
    }
    return JSON.parse(localStorage.getItem("skn_products")) || defaultProducts;
  },

  async getUser() {
    try {
      const res = await fetch("../Modelo/obtenerUsuarioActual.php");
      if (res.ok) {
        const data = await res.json();
        if (data.ok) {
          const previo = JSON.parse(localStorage.getItem("skn_user")) || defaultUser;
          const actualizado = {
            ...previo,
            id: data.id,
            name: data.name,
            email: data.email
          };
          localStorage.setItem("skn_user", JSON.stringify(actualizado));
          return actualizado;
        }
      }
    } catch (_) {}

    if (typeof DB_CONFIG !== "undefined" && DB_CONFIG.USE_BACKEND) {
      const res = await fetch(`${DB_CONFIG.BASE_URL}/usuario.php?id=${DB_CONFIG.USER_ID}`);
      return await res.json();
    }
    return JSON.parse(localStorage.getItem("skn_user")) || defaultUser;
  },

  async updateUser(userData) {
    if (typeof DB_CONFIG !== "undefined" && DB_CONFIG.USE_BACKEND) {
      await fetch(`${DB_CONFIG.BASE_URL}/usuario.php`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData)
      });
    }
    localStorage.setItem("skn_user", JSON.stringify(userData));
    return userData;
  },

  async getOrders() {
    if (typeof DB_CONFIG !== "undefined" && DB_CONFIG.USE_BACKEND) {
      const res = await fetch(`${DB_CONFIG.BASE_URL}/pedidos.php?usuario_id=${DB_CONFIG.USER_ID}`);
      return await res.json();
    }
    return JSON.parse(localStorage.getItem("skn_orders")) || defaultOrders;
  },

  async createOrder(orderData) {
    if (typeof DB_CONFIG !== "undefined" && DB_CONFIG.USE_BACKEND) {
      const res = await fetch(`${DB_CONFIG.BASE_URL}/pedidos.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario_id: DB_CONFIG.USER_ID, ...orderData })
      });
      return await res.json();
    }
    const orders = await this.getOrders();
    orders.unshift(orderData);
    localStorage.setItem("skn_orders", JSON.stringify(orders));
    return orderData;
  }
};

let products = [];
let currentUser = {};
let orders = [];
let cart = JSON.parse(localStorage.getItem("skn_cart")) || [];
let favorites = JSON.parse(localStorage.getItem("skn_favs")) || [];
let selectedCategory = "Todos";
let selectedAudience = "Elige una opción";
let scanRecommendedSkin = null;

const formatCOP = (value) => "$" + Number(value).toLocaleString("es-CO");

async function initApp() {
  products = await dbService.getProducts();
  currentUser = await dbService.getUser();
  orders = await dbService.getOrders();

  syncProfileUI();
  renderProducts();
  renderOrders();
  updateCartUI();
  lucide.createIcons();
}

function switchTab(tabName) {
  document.querySelectorAll(".view-section").forEach(sec => sec.classList.remove("active"));
  document.querySelectorAll(".nav-tab").forEach(btn => btn.classList.remove("active"));

  document.getElementById(`view-${tabName}`).classList.add("active");
  document.getElementById(`tab-${tabName}`).classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function toggleOptionMenu(event) {
  event.stopPropagation();
  document.getElementById("option-dropdown-menu").classList.toggle("open");
}

document.addEventListener("click", (e) => {
  const wrap = document.getElementById("option-dropdown-wrap");
  if (wrap && !wrap.contains(e.target)) {
    document.getElementById("option-dropdown-menu").classList.remove("open");
  }
});

function selectAudienceOption(option) {
  const menu = document.getElementById("option-dropdown-menu");
  if (menu) menu.classList.remove("open");

  const routes = {
    "Todos los perfiles": "Cliente.html",
    "Hombre": "Hombre.html",
    "Mujer": "Mujer.html",
    "Escaneo Facial": "EscaneoFacial.html"
  };

  const targetUrl = routes[option];
  if (targetUrl) {
    window.location.href = targetUrl;
  }
}

function runFacialScan() {
  const statusText = document.getElementById("scan-status-text");
  const subText = document.getElementById("scan-sub-text");
  const btn = document.getElementById("btn-run-scan");

  btn.disabled = true;
  statusText.textContent = "Analizando textura, poros y nivel de hidratación...";
  subText.textContent = "Procesando diagnóstico inteligente Skiniverse...";

  setTimeout(() => {
    const detectedSkin = currentUser.skinType || "Mixta";
    scanRecommendedSkin = detectedSkin;
    selectedAudience = "Elige una opción";

    statusText.textContent = `¡Diagnóstico listo! Piel ${detectedSkin} detectada`;
    subText.textContent = "Hemos filtrado el catálogo con los activos ideales para tu piel.";
    btn.disabled = false;

    document.getElementById("choose-option-label").textContent = `Piel ${detectedSkin}`;
    document.getElementById("active-filter-subtitle").textContent =
      `✨ Rutina personalizada según tu Escaneo Facial (Piel ${detectedSkin})`;

    setTimeout(() => {
      document.getElementById("scan-modal").classList.remove("open");
      switchTab("tienda");
      renderProducts();
      showToast(`✨ Catálogo adaptado a tu piel ${detectedSkin}`);
    }, 900);
  }, 1300);
}

function setCategory(category, btnElement) {
  selectedCategory = category;
  document.querySelectorAll(".cat-pill").forEach(b => b.classList.remove("active"));
  btnElement.classList.add("active");
  renderProducts();
}

function toggleFavorite(productId) {
  if (favorites.includes(productId)) {
    favorites = favorites.filter(id => id !== productId);
    showToast("Eliminado de favoritos");
  } else {
    favorites.push(productId);
    showToast("Guardado en tus favoritos ♥");
  }
  localStorage.setItem("skn_favs", JSON.stringify(favorites));
  renderProducts();
}

function renderProducts() {
  const grid = document.getElementById("products-grid");
  const query = document.getElementById("search-input").value.toLowerCase().trim();

  const filtered = products.filter(p => {
    const matchCat = selectedCategory === "Todos" || p.category === selectedCategory;
    const matchAudience = selectedAudience === "Elige una opción" || p.audience.includes(selectedAudience);
    const matchScan = !scanRecommendedSkin || (p.skinTypes && p.skinTypes.includes(scanRecommendedSkin));
    const matchSearch = p.name.toLowerCase().includes(query) || p.desc.toLowerCase().includes(query);
    return matchCat && matchAudience && matchScan && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column:1/-1; text-align:center; padding:48px 20px; background:#fff; border-radius:20px;">
        <p style="font-size:16px; font-weight:700; color:var(--primary-dark);">No encontramos productos con esos filtros</p>
        <p style="font-size:13.5px; color:var(--text-muted); margin:6px 0 16px;">Prueba limpiando la búsqueda o seleccionando "Todos".</p>
        <button class="btn-primary-dark" onclick="resetFilters()">Restablecer filtros</button>
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map(p => {
    const isLiked = favorites.includes(p.id);
    return `
      <article class="product-card">
        <div>
          <div class="product-img-wrap" onclick="openProductDetail(${p.id})">
            <img src="${p.img}" alt="${p.name}">
            <span class="product-tag">${p.tag}</span>
            <button class="fav-btn ${isLiked ? "liked" : ""}" onclick="event.stopPropagation(); toggleFavorite(${p.id})" title="Favorito">
              <i data-lucide="heart" width="16"></i>
            </button>
          </div>
          <div class="product-cat">${p.category} • ${p.audience.join(" / ")}</div>
          <h3 class="product-title" onclick="openProductDetail(${p.id})">${p.name}</h3>
          <p class="product-desc">${p.desc}</p>
        </div>
        <div class="product-footer">
          <span class="product-price">${formatCOP(p.price)}</span>
          <button class="btn-add-cart" onclick="addToCart(${p.id})">
            <i data-lucide="plus" width="15"></i> Agregar
          </button>
        </div>
      </article>
    `;
  }).join("");

  lucide.createIcons();
}

function resetFilters() {
  selectedCategory = "Todos";
  selectedAudience = "Elige una opción";
  scanRecommendedSkin = null;
  document.getElementById("search-input").value = "";
  document.getElementById("choose-option-label").textContent = "Elige una opción";
  document.getElementById("active-filter-subtitle").textContent = "Elige tus productos favoritos o filtra según tu perfil y escaneo facial";
  document.querySelectorAll(".cat-pill").forEach((b, idx) => b.classList.toggle("active", idx === 0));
  renderProducts();
}

function openProductDetail(productId) {
  const p = products.find(item => item.id === productId);
  if (!p) return;

  document.getElementById("detail-modal-body").innerHTML = `
    <button onclick="document.getElementById('detail-modal').classList.remove('open')" style="position:absolute; top:16px; right:16px; background:#f1f5f9; border:none; width:32px; height:32px; border-radius:50%; cursor:pointer;">✕</button>
    <img src="${p.img}" alt="${p.name}" style="width:100%; height:220px; object-fit:cover; border-radius:16px; margin-bottom:16px;">
    <div class="product-cat">${p.category} • Ideal para piel ${p.skinTypes.join(", ")}</div>
    <h2 style="color:var(--primary-dark); margin:4px 0 10px;">${p.name}</h2>
    <p style="font-size:14px; color:var(--text-muted); line-height:1.55; margin-bottom:14px;">${p.desc}</p>
    <div style="background:#f8f7fc; padding:12px 14px; border-radius:12px; font-size:13px; margin-bottom:18px;">
      <strong>Activos principales:</strong> ${p.actives}
    </div>
    <div style="display:flex; justify-content:space-between; align-items:center;">
      <span style="font-size:22px; font-weight:700; color:var(--primary-dark);">${formatCOP(p.price)}</span>
      <button class="btn-primary-dark" onclick="addToCart(${p.id}); document.getElementById('detail-modal').classList.remove('open');">
        Agregar al carrito
      </button>
    </div>
  `;
  document.getElementById("detail-modal").classList.add("open");
}

function toggleCart() {
  document.getElementById("cart-overlay").classList.toggle("open");
}

function addToCart(productId) {
  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: productId, qty: 1 });
  }
  saveCart();
  showToast("Producto agregado al carrito 🛍️");
}

function changeQty(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== productId);
  }
  saveCart();
}

function saveCart() {
  localStorage.setItem("skn_cart", JSON.stringify(cart));
  updateCartUI();
}

function updateCartUI() {
  const container = document.getElementById("cart-items-container");
  const countBadge = document.getElementById("cart-count");
  const totalEl = document.getElementById("cart-total");

  const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
  countBadge.textContent = totalItems;

  if (cart.length === 0) {
    container.innerHTML = `<p style="text-align:center; color:var(--text-muted); margin-top:40px; font-size:14px;">Tu carrito está vacío.</p>`;
    totalEl.textContent = "$0";
    return;
  }

  let totalPrice = 0;
  container.innerHTML = cart.map(item => {
    const p = products.find(prod => prod.id === item.id);
    if (!p) return "";
    totalPrice += p.price * item.qty;
    return `
      <div class="cart-item">
        <img src="${p.img}" alt="${p.name}">
        <div style="flex:1;">
          <div style="font-size:13.5px; font-weight:700; color:var(--primary-dark);">${p.name}</div>
          <div style="font-size:13px; color:var(--accent-purple); font-weight:600;">${formatCOP(p.price)}</div>
          <div class="qty-controls">
            <button class="qty-btn" onclick="changeQty(${p.id}, -1)">-</button>
            <span style="font-size:13px; font-weight:700;">${item.qty}</span>
            <button class="qty-btn" onclick="changeQty(${p.id}, 1)">+</button>
          </div>
        </div>
      </div>
    `;
  }).join("");

  totalEl.textContent = formatCOP(totalPrice);
}

function openCheckoutModal() {
  if (cart.length === 0) {
    showToast("Agrega al menos un producto al carrito");
    return;
  }
  document.getElementById("checkout-name").textContent = currentUser.name;
  document.getElementById("checkout-address").textContent = currentUser.address;
  document.getElementById("checkout-total").textContent = document.getElementById("cart-total").textContent;
  toggleCart();
  document.getElementById("checkout-modal").classList.add("open");
}

function closeCheckoutModal() {
  document.getElementById("checkout-modal").classList.remove("open");
}

async function confirmOrder() {
  let total = 0;
  const itemDescriptions = cart.map(item => {
    const p = products.find(prod => prod.id === item.id);
    total += p.price * item.qty;
    return `${item.qty}x ${p.name}`;
  });

  const newOrder = {
    id: "SKN-" + Math.floor(1100 + Math.random() * 8900),
    date: new Date().toISOString().split("T")[0],
    status: "En preparación",
    total: total,
    payment: document.getElementById("payment-method").value,
    items: itemDescriptions
  };

  await dbService.createOrder(newOrder);
  orders = await dbService.getOrders();

  cart = [];
  saveCart();
  closeCheckoutModal();
  syncProfileUI();
  renderOrders();
  switchTab("pedidos");
  showToast("✅ ¡Pedido registrado en la base de datos!");
}

function renderOrders() {
  const list = document.getElementById("orders-list");
  list.innerHTML = orders.map(o => `
    <div class="order-card">
      <div class="order-top">
        <div>
          <strong style="font-size:16px; color:var(--primary-dark);">Pedido #${o.id}</strong>
          <span style="font-size:13px; color:var(--text-muted); margin-left:10px;">Fecha: ${o.date}</span>
        </div>
        <span class="order-badge ${o.status === "Entregado" ? "status-done" : "status-process"}">${o.status}</span>
      </div>
      <div class="order-products-list">
        <strong>Productos:</strong> ${o.items.join(" • ")}
      </div>
      <div class="order-bottom">
        <span><strong>Pago:</strong> ${o.payment}</span>
        <span style="font-size:16px; font-weight:700; color:var(--accent-purple);">Total: ${formatCOP(o.total)}</span>
      </div>
    </div>
  `).join("");
}

function syncProfileUI() {
  const initials = currentUser.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
  const firstName = currentUser.name.split(" ")[0];

  document.getElementById("nav-avatar").textContent = initials;
  document.getElementById("nav-username").textContent = currentUser.name;
  document.getElementById("hero-greeting-name").textContent = firstName;

  document.getElementById("card-avatar").textContent = initials;
  document.getElementById("card-fullname").textContent = currentUser.name;
  document.getElementById("card-email").textContent = currentUser.email;
  document.getElementById("card-skintype").textContent = `Tipo de piel: ${currentUser.skinType}`;
  document.getElementById("card-address").textContent = currentUser.address;
  document.getElementById("card-phone").textContent = currentUser.phone;
  document.getElementById("card-orders-count").textContent = orders.length;

  document.getElementById("edit-name").value = currentUser.name;
  document.getElementById("edit-email").value = currentUser.email;
  document.getElementById("edit-phone").value = currentUser.phone;
  document.getElementById("edit-skintype").value = currentUser.skinType;
  document.getElementById("edit-address").value = currentUser.address;
}

async function saveProfile(event) {
  event.preventDefault();
  currentUser = {
    ...currentUser,
    name: document.getElementById("edit-name").value,
    email: document.getElementById("edit-email").value,
    phone: document.getElementById("edit-phone").value,
    skinType: document.getElementById("edit-skintype").value,
    address: document.getElementById("edit-address").value
  };

  await dbService.updateUser(currentUser);
  syncProfileUI();
  showToast("✅ Perfil actualizado correctamente");
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}

initApp();