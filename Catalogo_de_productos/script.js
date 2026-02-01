//***Variables***/
let productosAll = [];
let filtroActual = {
  texto: '',
  categoria: 'all'
};
let busquedaTimeout = null;

//***pagina ya cargada** */
document.addEventListener('DOMContentLoaded', function() {
  console.log('✅ Página cargada, inicializando...');
  
  // Solo ejecutar si estamos en página con catálogo
  if (document.getElementById('productsContainer')) {
    inicializarAplicacion();
  }
});

//***funcion principal */
function inicializarAplicacion() {
  console.log('Inicializando aplicación...');
  
  // Referencias a elementos
  const searchInput = document.getElementById('searchInput');
  const categorySelect = document.getElementById('categorySelect');
  const searchBtn = document.getElementById('searchBtn');
  const productsContainer = document.getElementById('productsContainer');
  const loading = document.getElementById('loading');
  const error = document.getElementById('error');
  
  // Verificar que todos los elementos existen
  if (!searchInput || !categorySelect || !productsContainer) {
    console.error(' Elementos del DOM no encontrados');
    return;
  }
  
  console.log('Todos los elementos del DOM encontrados');
  
  
  cargarProductos();
  
  // Configurar eventos del buscador
  configurarEventosBusqueda(searchInput, categorySelect, searchBtn);
}

//** configurar eventos */
function configurarEventosBusqueda(searchInput, categorySelect, searchBtn) {
  console.log('Configurando eventos de búsqueda...');
  
  // buscador
  searchInput.addEventListener('input', function(e) {
    const texto = e.target.value.trim();
    filtroActual.texto = texto;
    
    console.log(`🔍 Buscando: "${texto}"`);
    
    // Limpiar timeout anterior
    if (busquedaTimeout) {
      clearTimeout(busquedaTimeout);
    }
    
    // Debounce: esperar 300ms después de que el usuario deje de escribir
    busquedaTimeout = setTimeout(() => {
      aplicarFiltros();
    }, 300);
  });
  
  // BUSCADOR - También buscar al presionar Enter
  searchInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      console.log('buscando...');
      aplicarFiltros();
    }
  });
  
  // CATEGORÍA 
  // Buscar inmediatamente al cambiar
  categorySelect.addEventListener('change', function() {
    filtroActual.categoria = this.value;
    console.log(`Categoría seleccionada: ${this.value}`);
    aplicarFiltros();
  });
  
  // BOTÓN BUSCAR 
  if (searchBtn) {
    searchBtn.addEventListener('click', function() {
      console.log('Botón buscar');
      aplicarFiltros();
    });
  }
  
  console.log('✅ Eventos de búsqueda configurados');
}

// se cargan los productos desde el JSON 
function cargarProductos() {
  console.log('Cargando productos desde JSON...');
  
  const loading = document.getElementById('loading');
  const error = document.getElementById('error');
  
  if (loading) loading.classList.remove('hidden');
  if (error) error.classList.add('hidden');
  
  fetch('./products.json')
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      console.log(`✅ ${data.length} productos cargados`);
      productosAll = data;
      
      // Inicializar interfaz
      inicializarCategorias();
      mostrarProductos(productosAll);
      
      if (loading) loading.classList.add('hidden');
      
      // Mostrar mensaje de éxito
      mostrarMensaje('success', ` ${data.length} joyas cargadas`, 2000);
    })
    .catch(err => {
      console.error(' Error cargando productos:', err);
      
      if (loading) loading.classList.add('hidden');
      if (error) {
        error.classList.remove('hidden');
        error.innerHTML = `
          <p>⚠️ No se pudo cargar el catálogo</p>
          <p><small>${err.message}</small></p>
          <button onclick="cargarProductos()" class="btn-gold">Reintentar</button>
        `;
      }
      
      mostrarMensaje('error', 'Error cargando productos', 3000);
    });
}


//filtros de busqueda
function aplicarFiltros() {
  console.log('filtros:', filtroActual);
  
  if (productosAll.length === 0) {
    console.warn('No hay productos para filtrar');
    return;
  }
  
  // Mostrar estado de "buscando"
  mostrarEstadoBusqueda();
  
  // Filtrar productos
  const productosFiltrados = productosAll.filter(producto => {
    return coincideConBusqueda(producto, filtroActual.texto) &&
           coincideConCategoria(producto, filtroActual.categoria);
  });
  
  console.log(`Resultados: ${productosFiltrados.length} productos`);
  
  // Mostrar resultados
  mostrarProductos(productosFiltrados);
}

function coincideConBusqueda(producto, textoBusqueda) {
  if (!textoBusqueda || textoBusqueda.trim() === '') {
    return true;
  }
  
  const texto = textoBusqueda.toLowerCase().trim();
  
  // Buscar en el título
  if (producto.title.toLowerCase().includes(texto)) {
    return true;
  }
  
  // Buscar en descripción (si existe)
  if (producto.description && producto.description.toLowerCase().includes(texto)) {
    return true;
  }
  
  // Buscar en categorías (array)
  if (producto.categories && Array.isArray(producto.categories)) {
    for (let categoria of producto.categories) {
      if (categoria.toLowerCase().includes(texto)) {
        return true;
      }
    }
  }
  
  // Buscar en género
  if (producto.gender && producto.gender.toLowerCase().includes(texto)) {
    return true;
  }
  
  return false;
}

function coincideConCategoria(producto, categoriaSeleccionada) {
  if (!categoriaSeleccionada || categoriaSeleccionada === 'all') {
    return true;
  }
  
  if (!producto.categories || !Array.isArray(producto.categories)) {
    return false;
  }
  
  return producto.categories.some(cat => 
    cat.toLowerCase() === categoriaSeleccionada.toLowerCase()
  );
}

// ===============================
// MOSTRAR PRODUCTOS EN PANTALLA
// ===============================
function mostrarProductos(productos) {
  const container = document.getElementById('productsContainer');
  if (!container) return;
  
  container.innerHTML = '';
  
  if (productos.length === 0) {
    mostrarSinResultados();
    return;
  }
  
  // Crear contenedor grid
  const grid = document.createElement('div');
  grid.className = 'catalogo-grid';
  
  // Añadir cada producto
  productos.forEach(producto => {
    grid.appendChild(crearCardProducto(producto));
  });
  
  container.appendChild(grid);
  
  // Mostrar contador
  mostrarContadorResultados(productos.length);
}

function crearCardProducto(producto) {
  const card = document.createElement('article');
  card.className = 'product-card-grid';
  card.dataset.id = producto.id;
  
  // Formatear precio
  const precioFormateado = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR'
  }).format(producto.price);
  
  // Determinar si es edición limitada
  const esLimitado = producto.categories && 
                    producto.categories.includes('edicion limitada');
  
  // Determinar si coincide con búsqueda para resaltar
  const textoBusqueda = filtroActual.texto.toLowerCase();
  const titulo = resaltarTextoCoincidente(producto.title, textoBusqueda);
  
  card.innerHTML = `
    <div class="product-img">
      <img src="${producto.image}" 
           alt="${producto.title}"
           loading="lazy"
           onerror="this.src='https://via.placeholder.com/300x300/000/fff?text=Imagen+no+disponible'">
      ${esLimitado ? '<span class="badge-limited">🕊️ Limitada</span>' : ''}
    </div>
    <div class="product-info">
      <h3 class="gold-text">${titulo}</h3>
      <p class="price">${precioFormateado}</p>
      <div class="categories">
        ${producto.categories ? producto.categories.map(cat => 
          `<span class="category-tag ${cat === filtroActual.categoria ? 'active' : ''}">${cat}</span>`
        ).join('') : ''}
      </div>
      <p class="gender"><strong>Para:</strong> ${producto.gender || 'mujer'}</p>
      <button class="btn-view" onclick="verDetalle(${producto.id})">
        Ver detalles
      </button>
    </div>
  `;
  
  return card;
}

function resaltarTextoCoincidente(texto, busqueda) {
  if (!busqueda) return texto;
  
  const regex = new RegExp(`(${busqueda})`, 'gi');
  return texto.replace(regex, '<mark class="search-highlight">$1</mark>');
}

// ===============================
// INTERFAZ DE USUARIO - ESTADOS Y MENSAJES
// ===============================
function mostrarEstadoBusqueda() {
  const container = document.getElementById('productsContainer');
  if (!container) return;
  
  // Mostrar skeleton loader
  container.innerHTML = `
    <div class="searching-state">
      <div class="spinner"></div>
      <p>Buscando en nuestra colección...</p>
    </div>
  `;
}

function mostrarSinResultados() {
  const container = document.getElementById('productsContainer');
  if (!container) return;
  
  container.innerHTML = `
    <div class="no-results">
      <div class="no-results-icon">🔍</div>
      <h3 class="gold-text">No se encontraron joyas</h3>
      <p>No hay productos que coincidan con "${filtroActual.texto}"</p>
      ${filtroActual.categoria !== 'all' ? 
        `<p>en la categoría <strong>${filtroActual.categoria}</strong></p>` : ''}
      <button onclick="resetearFiltros()" class="btn-gold">
        Ver todas las joyas
      </button>
    </div>
  `;
}

function mostrarContadorResultados(cantidad) {
  let contador = document.getElementById('resultsCounter');
  
  if (!contador) {
    contador = document.createElement('div');
    contador.id = 'resultsCounter';
    contador.className = 'results-counter';
    
    const container = document.getElementById('productsContainer');
    if (container && container.parentNode) {
      container.parentNode.insertBefore(contador, container);
    }
  }
  
  contador.innerHTML = `
    <p>
      Mostrando <span class="gold-text">${cantidad}</span> 
      ${cantidad === 1 ? 'joya' : 'joyas'}
      ${filtroActual.texto ? ` para "<strong>${filtroActual.texto}</strong>"` : ''}
      ${filtroActual.categoria !== 'all' ? 
        ` en <strong>${filtroActual.categoria}</strong>` : ''}
    </p>
  `;
}

function mostrarMensaje(tipo, texto, duracion = 3000) {
  // Eliminar mensaje anterior si existe
  const mensajeAnterior = document.getElementById('flashMessage');
  if (mensajeAnterior) mensajeAnterior.remove();
  
  // Crear nuevo mensaje
  const mensaje = document.createElement('div');
  mensaje.id = 'flashMessage';
  mensaje.className = `flash-message ${tipo}`;
  mensaje.innerHTML = texto;
  
  // Añadir al DOM
  document.body.appendChild(mensaje);
  
  // Mostrar con animación
  setTimeout(() => mensaje.classList.add('show'), 10);
  
  // Ocultar después de la duración
  setTimeout(() => {
    mensaje.classList.remove('show');
    setTimeout(() => mensaje.remove(), 300);
  }, duracion);
}

// ===============================
// INICIALIZAR CATEGORÍAS EN SELECT
// ===============================
function inicializarCategorias() {
  const select = document.getElementById('categorySelect');
  if (!select) return;
  
  // Obtener categorías únicas
  const categorias = new Set();
  productosAll.forEach(producto => {
    if (producto.categories && Array.isArray(producto.categories)) {
      producto.categories.forEach(cat => categorias.add(cat));
    }
  });
  
  // Ordenar alfabéticamente
  const categoriasOrdenadas = Array.from(categorias).sort();
  
  // Construir opciones
  select.innerHTML = `
    <option value="all">✨ Todas las categorías</option>
    ${categoriasOrdenadas.map(cat => 
      `<option value="${cat}">${capitalizarPrimeraLetra(cat)}</option>`
    ).join('')}
  `;
}

function capitalizarPrimeraLetra(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// ===============================
// FUNCIONES DE UTILIDAD
// ===============================
function resetearFiltros() {
  console.log('🔄 Reseteando filtros...');
  
  const searchInput = document.getElementById('searchInput');
  const categorySelect = document.getElementById('categorySelect');
  
  if (searchInput) searchInput.value = '';
  if (categorySelect) categorySelect.value = 'all';
  
  filtroActual = { texto: '', categoria: 'all' };
  
  mostrarProductos(productosAll);
  mostrarMensaje('info', 'Filtros restablecidos', 2000);
}

function verDetalle(id) {
  const producto = productosAll.find(p => p.id === id);
  if (producto) {
    alert(`🔍 Detalles de: ${producto.title}\n\n` +
          `💰 Precio: ${producto.price} €\n` +
          `📂 Categorías: ${producto.categories?.join(', ') || 'No especificado'}\n` +
          `👤 Género: ${producto.gender || 'No especificado'}`);
  }
}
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