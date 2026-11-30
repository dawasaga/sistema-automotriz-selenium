/**
 * Sistema Automotriz - Gestión de Clientes (CRUD)
 *
 * Módulos:
 *  1. CREAR  - Registro con validación de obligatorios y duplicidad de documento
 *  2. BUSCAR - Búsqueda en tiempo real por nombre, teléfono o documento
 *  3. EDITAR - Carga de datos actuales, validaciones activas, confirmación visual
 *  4. DESACTIVAR - Soft-delete con confirmación explícita, historial intacto
 */

// ========================
// DATOS DE DEMOSTRACIÓN
// ========================
const DEMO_CLIENTS = [
  {
    id: 'CLI-1001',
    documento: '15.420.318-K',
    nombre: 'Carlos Mendoza Silva',
    telefono: '+56 9 7845 1290',
    email: 'carlos.mendoza@email.com',
    direccion: 'Av. Las Condes 10240, Santiago',
    tipo: 'Particular',
    activo: true,
    fechaRegistro: '2026-01-15',
    vehiculos: [
      { id: 'V-1', placa: 'PD-LK-88', marca: 'Toyota', modelo: 'Hilux 2.8', anio: 2022, color: 'Blanco', kilometraje: 48500 },
      { id: 'V-2', placa: 'GH-RT-32', marca: 'Mazda', modelo: 'CX-5', anio: 2021, color: 'Rojo', kilometraje: 32000 }
    ],
    ordenes: [
      { id: 'ORD-501', vehiculoPlaca: 'PD-LK-88', fecha: '2026-02-10', tipo: 'Mantenimiento Preventivo', sintomas: 'Mantención 40.000 km', costo: 145000, estado: 'Completada' },
      { id: 'ORD-502', vehiculoPlaca: 'GH-RT-32', fecha: '2026-03-01', tipo: 'Revisión de Frenos', sintomas: 'Chirrido al frenar', costo: 89000, estado: 'Completada' }
    ]
  },
  {
    id: 'CLI-1002',
    documento: '18.902.551-3',
    nombre: 'Valentina Rojas Fuentes',
    telefono: '+56 9 6512 8841',
    email: 'v.rojas@empresa.cl',
    direccion: 'Camino Melipilla 450, Maipú',
    tipo: 'Empresa',
    activo: true,
    fechaRegistro: '2026-02-04',
    vehiculos: [
      { id: 'V-3', placa: 'KJ-99-WW', marca: 'Ford', modelo: 'Ranger XLT', anio: 2023, color: 'Gris', kilometraje: 27500 }
    ],
    ordenes: [
      { id: 'ORD-503', vehiculoPlaca: 'KJ-99-WW', fecha: '2026-02-28', tipo: 'Diagnóstico Electrónico', sintomas: 'Luz check engine intermitente', costo: 65000, estado: 'Completada' }
    ]
  },
  {
    id: 'CLI-1003',
    documento: '11.234.890-5',
    nombre: 'Roberto Gómez Carrillo',
    telefono: '+56 9 9341 5522',
    email: 'roberto.gomez@gmail.com',
    direccion: 'Calle Prat 789, Valparaíso',
    tipo: 'Particular',
    activo: false,
    fechaRegistro: '2025-11-10',
    vehiculos: [
      { id: 'V-4', placa: 'CF-55-11', marca: 'Chevrolet', modelo: 'Sail 1.5', anio: 2019, color: 'Azul', kilometraje: 94000 }
    ],
    ordenes: [
      { id: 'ORD-480', vehiculoPlaca: 'CF-55-11', fecha: '2025-11-20', tipo: 'Reparación Mayor', sintomas: 'Cambio kit de embrague', costo: 280000, estado: 'Completada' },
      { id: 'ORD-495', vehiculoPlaca: 'CF-55-11', fecha: '2025-12-18', tipo: 'Alineación y Balanceo', sintomas: 'Vibración a 100 km/h', costo: 35000, estado: 'Completada' }
    ]
  }
];

// ========================
// CREDENCIALES DE ADMINISTRADOR
// ========================
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'admin123';

// ========================
// ESTADO DE LA APLICACIÓN
// ========================
let clients = [];
let selectedClientId = null;
let lastCreatedId = null;
let isLoggedIn = false;

// ========================
// INICIALIZACIÓN
// ========================
document.addEventListener('DOMContentLoaded', () => {
  bindLogin();
  // Si ya hay sesión guardada, entrar directo
  if (sessionStorage.getItem('automotriz_logged_in') === 'true') {
    showApp();
  }
});

function loadClients() {
  try {
    const stored = localStorage.getItem('automotriz_clients');
    clients = stored ? JSON.parse(stored) : JSON.parse(JSON.stringify(DEMO_CLIENTS));
  } catch {
    clients = JSON.parse(JSON.stringify(DEMO_CLIENTS));
  }
  save();
}

function save() {
  localStorage.setItem('automotriz_clients', JSON.stringify(clients));
}

// ========================
// LOGIN
// ========================
function bindLogin() {
  document.getElementById('loginForm').addEventListener('submit', e => {
    e.preventDefault();
    const user = document.getElementById('loginUser').value.trim();
    const pass = document.getElementById('loginPass').value;
    const errorMsg = document.getElementById('loginError');

    if (user === ADMIN_USER && pass === ADMIN_PASS) {
      errorMsg.style.display = 'none';
      sessionStorage.setItem('automotriz_logged_in', 'true');
      showApp();
    } else {
      errorMsg.style.display = 'block';
      document.getElementById('loginPass').value = '';
      document.getElementById('loginPass').focus();
    }
  });
}

function showApp() {
  isLoggedIn = true;
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('appHeader').style.display = 'flex';
  document.getElementById('appMain').style.display = 'block';
  document.getElementById('appFooter').style.display = 'block';

  loadClients();
  bindTabs();
  bindSearch();
  bindCreate();
  bindEdit();
  bindDeactivate();
  bindModals();
  bindLogout();
  renderSearchResults();
}

function bindLogout() {
  document.getElementById('btnLogout').addEventListener('click', () => {
    sessionStorage.removeItem('automotriz_logged_in');
    isLoggedIn = false;
    location.reload();
  });
}

// ========================
// NAVEGACIÓN POR TABS
// ========================
function bindTabs() {
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
    });
  });
}

function switchToTab(tabName) {
  document.querySelectorAll('.tab').forEach(t => {
    t.classList.toggle('active', t.dataset.tab === tabName);
  });
  document.querySelectorAll('.tab-content').forEach(c => {
    c.classList.toggle('active', c.id === 'tab-' + tabName);
  });
}

// (Rol eliminado: el único usuario es Administrador)

// ========================
// MÓDULO 1: BUSCAR (READ)
// ========================
function bindSearch() {
  const input = document.getElementById('searchInput');
  const btnClear = document.getElementById('btnClearSearch');

  input.addEventListener('input', () => {
    btnClear.style.display = input.value ? 'block' : 'none';
    renderSearchResults();
  });

  btnClear.addEventListener('click', () => {
    input.value = '';
    btnClear.style.display = 'none';
    input.focus();
    renderSearchResults();
  });

  // Desde estado vacío: ir a crear
  document.getElementById('btnGoToCreateFromSearch').addEventListener('click', () => {
    switchToTab('crear');
    // Pasar texto de búsqueda al nombre
    const searchVal = document.getElementById('searchInput').value.trim();
    if (searchVal && isNaN(searchVal.replace(/[\.\-\s]/g, ''))) {
      document.getElementById('createName').value = searchVal;
    }
  });

  // Botones del panel de detalle
  document.getElementById('btnDetailEdit').addEventListener('click', () => {
    if (selectedClientId) {
      switchToTab('editar');
      loadEditForm(selectedClientId);
    }
  });

  document.getElementById('btnDetailOrder').addEventListener('click', () => {
    openOrderModal();
  });

  document.getElementById('btnDetailVehicle').addEventListener('click', () => {
    openVehicleModal();
  });
}

function filterClients(query, includeInactive = true) {
  const q = query.toLowerCase().replace(/[\.\-\s\+]/g, '');
  return clients.filter(c => {
    if (!includeInactive && !c.activo) return false;
    if (!query) return true;
    const name = c.nombre.toLowerCase();
    const doc = c.documento.toLowerCase().replace(/[\.\-\s]/g, '');
    const phone = c.telefono.replace(/[\s\+\-]/g, '');
    return name.includes(query.toLowerCase()) || doc.includes(q) || phone.includes(q);
  });
}

function renderSearchResults() {
  const query = document.getElementById('searchInput').value.trim();
  const results = filterClients(query);
  const container = document.getElementById('searchResults');
  const empty = document.getElementById('searchEmpty');

  if (results.length === 0) {
    container.innerHTML = '';
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';
  container.innerHTML = results.map(c => `
    <div class="client-item ${c.id === selectedClientId ? 'selected' : ''}" data-id="${c.id}">
      <div class="client-item-info">
        <span class="client-item-name">
          ${c.nombre}
          ${!c.activo ? '<span class="badge badge-inactive">Inactivo</span>' : ''}
        </span>
        <span class="client-item-meta">📄 ${c.documento} &nbsp;|&nbsp; 📞 ${c.telefono}</span>
      </div>
      <div class="client-item-right">
        🚗 ${c.vehiculos.length} vehículo${c.vehiculos.length !== 1 ? 's' : ''}
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.client-item').forEach(item => {
    item.addEventListener('click', () => selectClient(item.dataset.id));
  });
}

function selectClient(id) {
  selectedClientId = id;
  const client = clients.find(c => c.id === id);
  if (!client) return;

  renderSearchResults(); // actualizar selección visual

  const detail = document.getElementById('clientDetail');
  detail.style.display = 'block';

  document.getElementById('detailName').textContent = client.nombre;
  document.getElementById('detailDoc').textContent = client.documento;
  document.getElementById('detailPhone').textContent = client.telefono;
  document.getElementById('detailEmail').textContent = client.email || '—';
  document.getElementById('detailAddress').textContent = client.direccion || '—';

  const badge = document.getElementById('detailBadge');
  if (client.activo) {
    badge.textContent = 'Activo';
    badge.className = 'badge badge-active';
  } else {
    badge.textContent = 'Inactivo';
    badge.className = 'badge badge-inactive';
  }

  // Botón de orden deshabilitado si inactivo
  const btnOrder = document.getElementById('btnDetailOrder');
  btnOrder.disabled = !client.activo;
  btnOrder.title = client.activo ? '' : 'Cliente inactivo: no se pueden crear órdenes';

  // Vehículos
  const vList = document.getElementById('detailVehicles');
  if (client.vehiculos.length === 0) {
    vList.innerHTML = '<p class="text-muted">Sin vehículos registrados.</p>';
  } else {
    vList.innerHTML = client.vehiculos.map(v => `
      <div class="vehicle-item">
        <strong>${v.placa}</strong> — ${v.marca} ${v.modelo} (${v.anio}) · ${v.color || '—'} · ${v.kilometraje ? v.kilometraje.toLocaleString() + ' km' : '—'}
      </div>
    `).join('');
  }

  // Órdenes
  const oList = document.getElementById('detailOrders');
  if (!client.ordenes || client.ordenes.length === 0) {
    oList.innerHTML = '<p class="text-muted">Sin órdenes registradas.</p>';
  } else {
    oList.innerHTML = client.ordenes.map(o => `
      <div class="order-item">
        <div>
          <strong>${o.id}</strong> · ${o.tipo} · ${o.vehiculoPlaca}<br>
          <span class="text-muted">${o.sintomas}</span>
        </div>
        <div style="text-align:right;">
          <div>${o.fecha}</div>
          <strong>$${(o.costo || 0).toLocaleString()}</strong>
        </div>
      </div>
    `).join('');
  }
}

// ========================
// MÓDULO 2: CREAR (CREATE)
// ========================
function bindCreate() {
  const docInput = document.getElementById('createDoc');
  const docError = document.getElementById('createDocError');
  const docHint = document.getElementById('createDocHint');

  // Verificar duplicidad en tiempo real
  docInput.addEventListener('input', () => {
    const val = docInput.value.trim().toLowerCase().replace(/[\.\-\s]/g, '');
    if (!val) {
      docError.style.display = 'none';
      docHint.style.display = 'block';
      return;
    }
    const exists = clients.some(c => c.documento.toLowerCase().replace(/[\.\-\s]/g, '') === val);
    docError.style.display = exists ? 'block' : 'none';
    docHint.style.display = exists ? 'none' : 'block';
  });

  // Submit
  document.getElementById('formCreate').addEventListener('submit', e => {
    e.preventDefault();

    const doc = document.getElementById('createDoc').value.trim();
    const name = document.getElementById('createName').value.trim();
    const phone = document.getElementById('createPhone').value.trim();
    const email = document.getElementById('createEmail').value.trim();
    const type = document.getElementById('createType').value;
    const address = document.getElementById('createAddress').value.trim();

    if (!doc || !name || !phone) {
      toast('Completa los campos obligatorios: documento, nombre y teléfono.', 'error');
      return;
    }

    if (doc.length > 20) {
      toast('El documento no puede superar los 20 caracteres.', 'error');
      return;
    }
    if (name.length > 60) {
      toast('El nombre no puede superar los 60 caracteres.', 'error');
      return;
    }
    if (phone.length > 20) {
      toast('El teléfono no puede superar los 20 caracteres.', 'error');
      return;
    }
    if (email.length > 60) {
      toast('El correo no puede superar los 60 caracteres.', 'error');
      return;
    }
    if (address.length > 100) {
      toast('La dirección no puede superar los 100 caracteres.', 'error');
      return;
    }

    // Verificar duplicidad
    const docNorm = doc.toLowerCase().replace(/[\.\-\s]/g, '');
    if (clients.some(c => c.documento.toLowerCase().replace(/[\.\-\s]/g, '') === docNorm)) {
      toast('Este documento ya está registrado en el sistema.', 'error');
      return;
    }

    const newClient = {
      id: 'CLI-' + Date.now().toString().slice(-4),
      documento: doc,
      nombre: name,
      telefono: phone,
      email: email || '',
      direccion: address || '',
      tipo: type,
      activo: true,
      fechaRegistro: new Date().toISOString().split('T')[0],
      vehiculos: [],
      ordenes: []
    };

    clients.unshift(newClient);
    save();
    lastCreatedId = newClient.id;
    selectedClientId = newClient.id;

    document.getElementById('formCreate').reset();
    toast('✅ Cliente "' + name + '" registrado con éxito.', 'success');

    // Mostrar acciones post-creación
    const successPanel = document.getElementById('createSuccess');
    successPanel.style.display = 'block';
    document.getElementById('createSuccessName').textContent = name + ' (' + doc + ')';

    renderSearchResults();
  });

  // Post-creación: acciones rápidas
  document.getElementById('btnPostOrder').addEventListener('click', () => {
    document.getElementById('createSuccess').style.display = 'none';
    if (lastCreatedId) {
      selectedClientId = lastCreatedId;
      openOrderModal();
    }
  });

  document.getElementById('btnPostVehicle').addEventListener('click', () => {
    document.getElementById('createSuccess').style.display = 'none';
    if (lastCreatedId) {
      selectedClientId = lastCreatedId;
      openVehicleModal();
    }
  });

  document.getElementById('btnPostView').addEventListener('click', () => {
    document.getElementById('createSuccess').style.display = 'none';
    if (lastCreatedId) {
      switchToTab('buscar');
      selectClient(lastCreatedId);
    }
  });
}

// ========================
// MÓDULO 3: EDITAR (UPDATE)
// ========================
function bindEdit() {
  const input = document.getElementById('editSearchInput');
  input.addEventListener('input', () => renderEditSearch());

  document.getElementById('formEdit').addEventListener('submit', e => {
    e.preventDefault();
    handleEditSubmit();
  });

  document.getElementById('btnCancelEdit').addEventListener('click', () => {
    document.getElementById('editFormCard').style.display = 'none';
  });

  renderEditSearch();
}

function renderEditSearch() {
  const query = document.getElementById('editSearchInput').value.trim();
  const results = filterClients(query);
  const container = document.getElementById('editSearchResults');
  const empty = document.getElementById('editSearchEmpty');

  if (results.length === 0) {
    container.innerHTML = '';
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';
  container.innerHTML = results.map(c => `
    <div class="client-item" data-id="${c.id}">
      <div class="client-item-info">
        <span class="client-item-name">${c.nombre} ${!c.activo ? '<span class="badge badge-inactive">Inactivo</span>' : ''}</span>
        <span class="client-item-meta">📄 ${c.documento}</span>
      </div>
      <div class="client-item-right">
        <button class="btn btn-sm btn-secondary">✏️ Editar</button>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.client-item').forEach(item => {
    item.addEventListener('click', () => loadEditForm(item.dataset.id));
  });
}

function loadEditForm(id) {
  const client = clients.find(c => c.id === id);
  if (!client) return;

  document.getElementById('editFormCard').style.display = 'block';
  document.getElementById('editingClientName').textContent = client.nombre;
  document.getElementById('editId').value = client.id;
  document.getElementById('editDoc').value = client.documento;
  document.getElementById('editName').value = client.nombre;
  document.getElementById('editPhone').value = client.telefono;
  document.getElementById('editEmail').value = client.email || '';
  document.getElementById('editType').value = client.tipo || 'Particular';
  document.getElementById('editAddress').value = client.direccion || '';

  // Scroll al formulario
  document.getElementById('editFormCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function handleEditSubmit() {
  const id = document.getElementById('editId').value;
  const name = document.getElementById('editName').value.trim();
  const phone = document.getElementById('editPhone').value.trim();

  if (!name || !phone) {
    toast('El nombre y teléfono son obligatorios.', 'error');
    return;
  }

  if (name.length > 60) {
    toast('El nombre no puede superar los 60 caracteres.', 'error');
    return;
  }
  if (phone.length > 20) {
    toast('El teléfono no puede superar los 20 caracteres.', 'error');
    return;
  }
  const email = document.getElementById('editEmail').value.trim();
  if (email.length > 60) {
    toast('El correo no puede superar los 60 caracteres.', 'error');
    return;
  }
  const address = document.getElementById('editAddress').value.trim();
  if (address.length > 100) {
    toast('La dirección no puede superar los 100 caracteres.', 'error');
    return;
  }

  const client = clients.find(c => c.id === id);
  if (!client) return;

  client.nombre = name;
  client.telefono = phone;
  client.email = email;
  client.tipo = document.getElementById('editType').value;
  client.direccion = address;

  save();
  toast('✅ Datos de "' + name + '" actualizados correctamente.', 'success');

  document.getElementById('editingClientName').textContent = name;
  renderEditSearch();
  renderSearchResults();

  // Si es el cliente seleccionado en la vista de buscar, refrescar
  if (selectedClientId === id) {
    selectClient(id);
  }
}

// ========================
// MÓDULO 4: DESACTIVAR (DELETE)
// ========================
let deactTargetId = null;

function bindDeactivate() {
  const input = document.getElementById('deactSearchInput');
  input.addEventListener('input', () => renderDeactSearch());

  document.getElementById('btnConfirmDeactivate').addEventListener('click', () => {
    executeDeactivate();
  });

  document.getElementById('btnCancelDeactivate').addEventListener('click', () => {
    document.getElementById('deactPanel').style.display = 'none';
    deactTargetId = null;
  });

  document.getElementById('btnReactivate').addEventListener('click', () => {
    executeReactivate();
  });

  document.getElementById('btnCancelReactivate').addEventListener('click', () => {
    document.getElementById('deactPanel').style.display = 'none';
    deactTargetId = null;
  });

  renderDeactSearch();
}

function renderDeactSearch() {
  const query = document.getElementById('deactSearchInput').value.trim();
  const results = filterClients(query);
  const container = document.getElementById('deactSearchResults');
  const empty = document.getElementById('deactSearchEmpty');

  if (results.length === 0) {
    container.innerHTML = '';
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';
  container.innerHTML = results.map(c => `
    <div class="client-item" data-id="${c.id}">
      <div class="client-item-info">
        <span class="client-item-name">${c.nombre} 
          ${c.activo 
            ? '<span class="badge badge-active">Activo</span>' 
            : '<span class="badge badge-inactive">Inactivo</span>'}
        </span>
        <span class="client-item-meta">📄 ${c.documento} &nbsp;|&nbsp; 🚗 ${c.vehiculos.length} vehículo${c.vehiculos.length !== 1 ? 's' : ''} &nbsp;|&nbsp; 📋 ${(c.ordenes || []).length} orden${(c.ordenes || []).length !== 1 ? 'es' : ''}</span>
      </div>
      <div class="client-item-right">
        <button class="btn btn-sm ${c.activo ? 'btn-danger' : 'btn-success'}">${c.activo ? '🗑️ Desactivar' : '✅ Reactivar'}</button>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.client-item').forEach(item => {
    item.addEventListener('click', () => showDeactPanel(item.dataset.id));
  });
}

function showDeactPanel(id) {
  const client = clients.find(c => c.id === id);
  if (!client) return;

  deactTargetId = id;
  const panel = document.getElementById('deactPanel');
  panel.style.display = 'block';

  const activeInfo = document.getElementById('deactInfoActive');
  const inactiveInfo = document.getElementById('deactInfoInactive');

  if (client.activo) {
    activeInfo.style.display = 'block';
    inactiveInfo.style.display = 'none';
    document.getElementById('deactClientName').textContent = client.nombre;
  } else {
    activeInfo.style.display = 'none';
    inactiveInfo.style.display = 'block';
    document.getElementById('deactClientNameInactive').textContent = client.nombre;
  }

  panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function executeDeactivate() {
  const client = clients.find(c => c.id === deactTargetId);
  if (!client) return;

  client.activo = false;
  save();

  toast('Cliente "' + client.nombre + '" desactivado. Su historial permanece intacto.', 'warning');

  document.getElementById('deactPanel').style.display = 'none';
  deactTargetId = null;
  renderDeactSearch();
  renderSearchResults();

  if (selectedClientId === client.id) selectClient(client.id);
}

function executeReactivate() {
  const client = clients.find(c => c.id === deactTargetId);
  if (!client) return;

  client.activo = true;
  save();

  toast('✅ Cliente "' + client.nombre + '" reactivado exitosamente.', 'success');

  document.getElementById('deactPanel').style.display = 'none';
  deactTargetId = null;
  renderDeactSearch();
  renderSearchResults();

  if (selectedClientId === client.id) selectClient(client.id);
}

// ========================
// MODALES: VEHÍCULO Y ORDEN
// ========================
function bindModals() {
  // Vehículo
  document.getElementById('btnCloseVehicle').addEventListener('click', () => closeModal('modalVehicle'));
  document.getElementById('formVehicle').addEventListener('submit', e => {
    e.preventDefault();
    handleAddVehicle();
  });

  // Orden
  document.getElementById('btnCloseOrder').addEventListener('click', () => closeModal('modalOrder'));
  document.getElementById('formOrder').addEventListener('submit', e => {
    e.preventDefault();
    handleCreateOrder();
  });

  // Cerrar con Escape
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeModal('modalVehicle');
      closeModal('modalOrder');
    }
  });
}

function openVehicleModal() {
  const client = clients.find(c => c.id === selectedClientId);
  if (!client) {
    toast('Selecciona un cliente primero.', 'warning');
    return;
  }
  document.getElementById('formVehicle').reset();
  document.getElementById('modalVehicle').style.display = 'flex';
}

function handleAddVehicle() {
  const client = clients.find(c => c.id === selectedClientId);
  if (!client) return;

  const plate = document.getElementById('vPlate').value.trim().toUpperCase();
  const year = parseInt(document.getElementById('vYear').value);
  const brand = document.getElementById('vBrand').value.trim();
  const model = document.getElementById('vModel').value.trim();
  const color = document.getElementById('vColor').value.trim();
  const mileage = parseInt(document.getElementById('vMileage').value) || 0;

  if (!plate || !year || !brand || !model) {
    toast('Completa placa, año, marca y modelo.', 'error');
    return;
  }

  if (plate.length > 10) {
    toast('La placa no puede superar los 10 caracteres.', 'error');
    return;
  }
  if (brand.length > 30) {
    toast('La marca no puede superar los 30 caracteres.', 'error');
    return;
  }
  if (model.length > 30) {
    toast('El modelo no puede superar los 30 caracteres.', 'error');
    return;
  }
  if (color.length > 25) {
    toast('El color no puede superar los 25 caracteres.', 'error');
    return;
  }
  if (year < 1900 || year > 2030) {
    toast('Ingresa un año válido (entre 1900 y 2030).', 'error');
    return;
  }
  if (mileage < 0 || mileage > 9999999) {
    toast('El kilometraje debe ser entre 0 y 9.999.999 km.', 'error');
    return;
  }

  if (client.vehiculos.some(v => v.placa === plate)) {
    toast('La placa ' + plate + ' ya está registrada para este cliente.', 'warning');
    return;
  }

  client.vehiculos.push({
    id: 'V-' + Date.now().toString().slice(-4),
    placa: plate, marca: brand, modelo: model,
    anio: year, color: color || '—', kilometraje: mileage
  });

  save();
  closeModal('modalVehicle');
  toast('🚗 Vehículo ' + brand + ' ' + model + ' [' + plate + '] agregado.', 'success');
  if (selectedClientId === client.id) selectClient(client.id);
  renderSearchResults();
}

function openOrderModal() {
  const client = clients.find(c => c.id === selectedClientId);
  if (!client) {
    toast('Selecciona un cliente primero.', 'warning');
    return;
  }
  if (!client.activo) {
    toast('No se pueden crear órdenes para clientes inactivos.', 'error');
    return;
  }
  if (client.vehiculos.length === 0) {
    toast('El cliente no tiene vehículos. Registra uno primero.', 'warning');
    openVehicleModal();
    return;
  }

  const select = document.getElementById('orderVehicle');
  select.innerHTML = client.vehiculos.map(v =>
    `<option value="${v.placa}">${v.placa} — ${v.marca} ${v.modelo} (${v.anio})</option>`
  ).join('');

  document.getElementById('orderSymptoms').value = '';
  document.getElementById('modalOrder').style.display = 'flex';
}

function handleCreateOrder() {
  const client = clients.find(c => c.id === selectedClientId);
  if (!client || !client.activo) return;

  const plate = document.getElementById('orderVehicle').value;
  const type = document.getElementById('orderServiceType').value;
  const symptoms = document.getElementById('orderSymptoms').value.trim();

  if (!symptoms) {
    toast('Describe el motivo o falla reportada.', 'error');
    return;
  }

  if (symptoms.length > 300) {
    toast('La descripción del motivo no puede superar los 300 caracteres.', 'error');
    return;
  }

  if (!client.ordenes) client.ordenes = [];
  client.ordenes.unshift({
    id: 'ORD-' + Date.now().toString().slice(-4),
    vehiculoPlaca: plate, fecha: new Date().toISOString().split('T')[0],
    tipo: type, sintomas: symptoms, costo: 0, estado: 'En Proceso'
  });

  save();
  closeModal('modalOrder');
  toast('📋 Orden de servicio creada para vehículo ' + plate + '.', 'success');
  if (selectedClientId === client.id) selectClient(client.id);
}

function closeModal(id) {
  document.getElementById(id).style.display = 'none';
}

// ========================
// TOAST NOTIFICATIONS
// ========================
function toast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = 'toast toast-' + type;
  el.textContent = message;
  container.appendChild(el);

  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(10px)';
    el.style.transition = 'all 0.3s';
    setTimeout(() => el.remove(), 300);
  }, 3500);
}
