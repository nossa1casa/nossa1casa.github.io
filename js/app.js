import { db } from './firebase-config.js';
import {
  collection, doc, setDoc, getDocs, addDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ===== STATE =====
let currentUser = null;
let allProducts = [];
let escolhas = {};
let currentChooseProductId = null;

// ===== INIT =====
document.addEventListener('DOMContentLoaded', async () => {
  const savedNome = localStorage.getItem('nossacasa_nome');
  const savedSobrenome = localStorage.getItem('nossacasa_sobrenome');

  if (savedNome && savedSobrenome) {
    currentUser = { nome: savedNome, sobrenome: savedSobrenome };
    showUserGreeting();
  }

  await Promise.all([loadProducts(), loadEscolhas()]);

  if (!currentUser) {
    setTimeout(() => showModal('welcomeOverlay'), 2000);
  }

  setupSearch();
  setupModals();
});

// ===== LOAD PRODUCTS =====
async function loadProducts() {
  try {
    const res = await fetch('produtos.json');
    allProducts = await res.json();
    renderProducts(allProducts);
  } catch (err) {
    console.error('Erro ao carregar produtos:', err);
  }
}

// ===== LOAD ESCOLHAS =====
async function loadEscolhas() {
  try {
    const snapshot = await getDocs(collection(db, 'escolhas'));
    snapshot.forEach(d => { escolhas[d.id] = d.data(); });
  } catch (err) {
    console.error('Erro ao carregar escolhas:', err);
  }
}

// ===== RENDER PRODUCTS =====
function renderProducts(products) {
  const grid = document.getElementById('productsGrid');
  const empty = document.getElementById('emptyState');

  if (products.length === 0) {
    grid.innerHTML = '';
    empty.style.display = 'flex';
    return;
  }

  empty.style.display = 'none';
  grid.innerHTML = products.map((p, i) => buildCard(p, i)).join('');

  grid.querySelectorAll('.btn-choose').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!btn.disabled) openChooseModal(btn.dataset.id);
    });
  });

  grid.querySelectorAll('.btn-details').forEach(btn => {
    btn.addEventListener('click', () => openDetailsModal(btn.dataset.id));
  });
}

function buildCard(produto, index) {
  const escolha = escolhas[produto.id];
  const isChosen = !!escolha;
  const chosenBy = isChosen ? escolha.escolhido_por : '';

  const price = new Intl.NumberFormat('pt-BR', {
    style: 'currency', currency: 'BRL'
  }).format(produto.preco_medio);

  return `
    <div class="col-12 col-sm-6 col-lg-4 col-xl-3 card-enter" style="animation-delay:${index * 0.07}s">
      <div class="product-card ${isChosen ? 'chosen' : ''}">
        <div class="card-image-wrapper">
          <img src="${produto.imagem_capa}" alt="${produto.nome}"
               onerror="this.onerror=null;this.src='assets/placeholder.svg'">
          ${isChosen ? `<div class="chosen-badge"><i class="bi bi-check-lg"></i> Presenteado</div>` : ''}
        </div>
        <div class="card-body-custom">
          <span class="card-brand">${produto.marca}</span>
          <h3 class="card-title-custom">${produto.nome}</h3>
          <p class="card-description">${produto.descricao_curta}</p>
          <p class="card-price">${price}</p>
        </div>
        <div class="card-actions">
          <div class="tooltip-wrapper ${isChosen ? 'has-tooltip' : ''}"
               data-tooltip="${isChosen ? 'Já presenteado por ' + chosenBy : ''}">
            <button
              class="btn-choose"
              data-id="${produto.id}"
              ${isChosen ? 'disabled' : ''}>
              ${isChosen
                ? `<i class="bi bi-check-lg"></i> Escolhido`
                : `<i class="bi bi-gift"></i> Escolher Item`}
            </button>
          </div>
          <button class="btn-details" data-id="${produto.id}">+ Detalhes</button>
        </div>
      </div>
    </div>`;
}

// ===== SEARCH =====
function setupSearch() {
  const input = document.getElementById('searchInput');
  const clearBtn = document.getElementById('searchClear');
  const info = document.getElementById('resultsInfo');

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    clearBtn.style.display = q ? 'flex' : 'none';

    if (!q) {
      renderProducts(allProducts);
      info.textContent = '';
      return;
    }

    const filtered = allProducts.filter(p =>
      p.nome.toLowerCase().includes(q) ||
      p.marca.toLowerCase().includes(q) ||
      p.descricao_curta.toLowerCase().includes(q)
    );

    renderProducts(filtered);
    info.textContent = filtered.length
      ? `${filtered.length} ${filtered.length === 1 ? 'item encontrado' : 'itens encontrados'}`
      : '';

    if (!filtered.length) {
      document.getElementById('searchTerm').textContent = input.value;
    }
  });

  clearBtn.addEventListener('click', () => {
    input.value = '';
    clearBtn.style.display = 'none';
    info.textContent = '';
    renderProducts(allProducts);
  });
}

// ===== GREETING =====
function showUserGreeting() {
  const welcome = document.getElementById('userWelcomeMsg');
  const nameSpan = document.getElementById('welcomeName');
  const headerGreeting = document.getElementById('headerGreeting');

  nameSpan.textContent = currentUser.nome;
  welcome.style.display = 'block';
  headerGreeting.textContent = `Olá, ${currentUser.nome}! 👋`;
}

// ===== MODAL HELPERS =====
function showModal(id) {
  const el = document.getElementById(id);
  el.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function hideModal(id) {
  document.getElementById(id).style.display = 'none';
  document.body.style.overflow = '';
}

// ===== MODALS SETUP =====
function setupModals() {
  // Welcome
  document.getElementById('btnWelcomeConfirm').addEventListener('click', handleWelcomeConfirm);
  ['inputNome', 'inputSobrenome'].forEach(id =>
    document.getElementById(id).addEventListener('keydown', e => {
      if (e.key === 'Enter') handleWelcomeConfirm();
    })
  );

  // Thanks
  document.getElementById('btnThanksOk').addEventListener('click', () => hideModal('thanksOverlay'));

  // Choose
  document.getElementById('btnChooseClose').addEventListener('click', () => hideModal('chooseOverlay'));
  document.getElementById('btnChooseConfirm').addEventListener('click', handleChooseConfirm);
  document.getElementById('chooseOverlay').addEventListener('click', e => {
    if (e.target.id === 'chooseOverlay') hideModal('chooseOverlay');
  });

  // Details
  document.getElementById('btnDetailsClose').addEventListener('click', () => hideModal('detailsOverlay'));
  document.getElementById('detailsOverlay').addEventListener('click', e => {
    if (e.target.id === 'detailsOverlay') hideModal('detailsOverlay');
  });
}

// ===== WELCOME CONFIRM =====
async function handleWelcomeConfirm() {
  const nome = document.getElementById('inputNome').value.trim();
  const sobrenome = document.getElementById('inputSobrenome').value.trim();
  const errorEl = document.getElementById('welcomeError');

  if (!nome || !sobrenome) {
    errorEl.style.display = 'block';
    return;
  }

  errorEl.style.display = 'none';
  currentUser = { nome, sobrenome };

  localStorage.setItem('nossacasa_nome', nome);
  localStorage.setItem('nossacasa_sobrenome', sobrenome);

  try {
    await addDoc(collection(db, 'usuarios'), {
      nome, sobrenome, timestamp: serverTimestamp()
    });
  } catch (err) {
    console.error('Erro ao salvar usuário:', err);
  }

  hideModal('welcomeOverlay');
  showModal('thanksOverlay');
  showUserGreeting();
}

// ===== CHOOSE ITEM =====
function openChooseModal(productId) {
  if (!currentUser) {
    showModal('welcomeOverlay');
    return;
  }
  currentChooseProductId = productId;
  const p = allProducts.find(p => p.id === productId);
  document.getElementById('chooseItemTitle').textContent = `Ótima escolha! 🎁`;
  document.getElementById('chooseItemSubtitle').textContent = `"${p.nome}"`;
  document.getElementById('inputAcompanhante').value = '';
  showModal('chooseOverlay');
}

async function handleChooseConfirm() {
  if (!currentChooseProductId || !currentUser) return;

  const acompanhante = document.getElementById('inputAcompanhante').value.trim();
  const nomeCompleto = `${currentUser.nome} ${currentUser.sobrenome}`;

  const data = {
    escolhido_por: nomeCompleto,
    acompanhantes: acompanhante ? [acompanhante] : [],
    timestamp: serverTimestamp()
  };

  try {
    await setDoc(doc(db, 'escolhas', currentChooseProductId), data);
    escolhas[currentChooseProductId] = data;
    renderProducts(currentFilteredProducts());
  } catch (err) {
    console.error('Erro ao salvar escolha:', err);
  }

  hideModal('chooseOverlay');
  currentChooseProductId = null;
}

function currentFilteredProducts() {
  const q = document.getElementById('searchInput').value.trim().toLowerCase();
  if (!q) return allProducts;
  return allProducts.filter(p =>
    p.nome.toLowerCase().includes(q) ||
    p.marca.toLowerCase().includes(q) ||
    p.descricao_curta.toLowerCase().includes(q)
  );
}

// ===== DETAILS =====
function openDetailsModal(productId) {
  const p = allProducts.find(p => p.id === productId);
  if (!p) return;

  const d = p.detalhes;
  const price = new Intl.NumberFormat('pt-BR', {
    style: 'currency', currency: 'BRL'
  }).format(p.preco_medio);

  const allImgs = [p.imagem_capa, ...(d.imagens_extras || [])].filter(Boolean);
  const gallery = allImgs.length > 0
    ? `<div class="details-gallery">${allImgs.map(img =>
        `<img src="${img}" alt="${p.nome}" onerror="this.style.display='none'">`
      ).join('')}</div>`
    : '';

  document.getElementById('detailsContent').innerHTML = `
    <div class="details-header">
      <p class="details-brand">${p.marca}</p>
      <h2 class="details-title">${p.nome}</h2>
      <p class="details-price">${price}</p>
    </div>
    ${gallery}
    <p class="details-desc">${d.descricao_completa}</p>
    ${detailRow('📐', 'Medidas', d.medidas)}
    ${detailRow('🎨', 'Preferências de cores e material', d.cores_preferidas)}
    ${d.observacoes ? detailRow('📝', 'Observações', d.observacoes) : ''}
    ${detailRow('🏠', 'Endereço de entrega', d.endereco_entrega)}
    ${d.link_loja ? `
      <a href="${d.link_loja}" target="_blank" rel="noopener" class="details-link">
        <i class="bi bi-box-arrow-up-right"></i> Ver na loja
      </a>` : ''}
  `;

  showModal('detailsOverlay');
}

function detailRow(icon, label, value) {
  return `
    <div class="details-section">
      <p class="details-section-label">${icon} ${label}</p>
      <p class="details-section-value">${value}</p>
    </div>`;
}
