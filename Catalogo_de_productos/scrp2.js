// ===============================
// SELECTORES
function productoTieneCategoria(producto, categoriaBuscada) {
  if (!categoriaBuscada) return true;

  const buscada = categoriaBuscada.trim().toLowerCase();

  if (Array.isArray(producto.category)) {
    return producto.category.some(cat =>
      cat.trim().toLowerCase() === buscada
    );
  }

  if (typeof producto.category === "string") {
    return producto.category.trim().toLowerCase() === buscada;
  }

  return false;
}

// ===============================
const searchInput = document.getElementById("searchInput");
const categorySelect = document.getElementById("categorySelect");
const genderSelect = document.getElementById("genderSelect");
const productsContainer = document.getElementById("productsContainer");
const loading = document.getElementById("loading");
const error = document.getElementById("error");

// ===============================
// ESTADO
// ===============================
let productosAll = [];

// ===============================
// CARGA JSON
// ===============================
if (loading) loading.classList.remove("hidden");
if (error) error.classList.add("hidden");

fetch("./products.json")
  .then(response => {
    if (!response.ok) throw new Error("No se pudo cargar products.json");
    return response.json();
  })
  .then(data => {
    productosAll = data;

    cargarCategorias(productosAll);

    // 👉 FILTRO DESDE EL MENÚ (HASH)
    const hash = decodeURIComponent(window.location.hash.replace("#", ""));

    if (hash) {
      if (categorySelect) categorySelect.value = hash;

      const filtrados = productosAll.filter(p =>
       productoTieneCategoria(p, hash)

      );

      mostrarProductos(filtrados);
    } else {
      mostrarProductos(productosAll);
    }

    if (loading) loading.classList.add("hidden");
  })
  .catch(err => {
    console.error(err);
    if (loading) loading.classList.add("hidden");
    if (error) error.classList.remove("hidden");
  });

// ===============================
// MOSTRAR PRODUCTOS
// ===============================
function mostrarProductos(productos) {
  productsContainer.innerHTML = "";

  if (productos.length === 0) {
    productsContainer.innerHTML = "<p>No se encontraron joyas.</p>";
    return;
  }

  productos.forEach(producto => {
    const card = document.createElement("article");
    card.classList.add("product-card");

    card.innerHTML = `
      <div class="product-img">
        <img src="${producto.image}" alt="${producto.title}">
      </div>

      <div class="product-info">
        <h3 class="gold-text">${producto.title}</h3>
        <p class="price">${producto.price} €</p>
        <p><strong>Categorías:</strong> ${
  Array.isArray(producto.category)
    ? producto.category.join(", ")
    : producto.category
}</p>

        <p><strong>Género:</strong> ${producto.gender}</p>
      </div>
    `;

    productsContainer.appendChild(card);
  });
}

// ===============================
// CARGAR CATEGORÍAS
// ===============================
function cargarCategorias(productos) {
  const categoriasSet = new Set();

  productos.forEach(p => {
    p.categories.forEach(cat => categoriasSet.add(cat));
  });

  categorySelect.innerHTML = `<option value="all">Todas</option>`;

  categoriasSet.forEach(cat => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    categorySelect.appendChild(option);
  });
}

// ===============================
// FILTROS MANUALES
// ===============================
if (searchInput) searchInput.addEventListener("input", filtrarProductos);
if (categorySelect) categorySelect.addEventListener("change", filtrarProductos);
if (genderSelect) genderSelect.addEventListener("change", filtrarProductos);

function filtrarProductos() {
  const texto = searchInput.value.trim().toLowerCase();
  const categoria = categorySelect.value;

  // Mostrar loading fake
  loading.classList.remove("hidden");
  productsContainer.innerHTML = "";

  setTimeout(() => {
    const filtrados = productosAll.filter(producto => {
      const coincideTexto = productoCoincideTexto(producto, texto);
      const coincideCategoria = productoTieneCategoria(producto, categoria);

      return coincideTexto && coincideCategoria;
    });

    loading.classList.add("hidden");

    if (filtrados.length === 0) {
      let mensaje = "No se ha encontrado ninguna joya con ese nombre";

      if (texto && categoria !== "all") {
        mensaje = "No quedan productos de esa categoría";
      }

      productsContainer.innerHTML = `
        <p class="no-results error-text">${mensaje}</p>
      `;
      return;
    }

    mostrarProductos(filtrados);
  }, 5000); // ⏳ 5 segundos
}

// ===============================
// ESCUCHAR CAMBIOS DE HASH (MENÚ)
// ===============================
window.addEventListener("hashchange", () => {
  const hash = decodeURIComponent(window.location.hash.replace("#", ""));

  if (!hash || hash === "all") {
    categorySelect.value = "all";
    mostrarProductos(productosAll);
    return;
  }

  if (categorySelect) {
    categorySelect.value = hash;
  }

  const filtrados = productosAll.filter(p =>
    p.categories.includes(hash)
  );

  mostrarProductos(filtrados);
});

function productoCoincideTexto(producto, texto) {
  if (!texto) return true;

  const t = texto.toLowerCase().trim();

  // Normalización singular/plural
  const normalizado = t.endsWith("s") ? t.slice(0, -1) : t;

  // Coincide por nombre
  if (producto.title.toLowerCase().includes(normalizado)) return true;

  // Coincide por categoría escrita en el input
  return productoTieneCategoria(producto, normalizado);
}


