import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// Supabase конфігурація
const supabaseUrl = 'https://ngftaomykqwfwyzrtlwj.supabase.co'
const supabaseKey = 'sb_publishable_9oJ3_8ZEiX76-l_LQvvtxQ_A7lp-PxF'
const supabase = createClient(supabaseUrl, supabaseKey)

// ==========================================================================
// СТАН ДОДАТКА
// ==========================================================================
let allProducts = []
let activeView = 'catalog' // 'catalog' | 'editor'
let catalogDisplayMode = window.innerWidth <= 768 ? 'grid' : 'table' // 'table' | 'grid'
let editingProductId = null

let galleryItems = []
let activePhotoIndex = 0
let isSoldState = false
let isCustomSubcategory = false

// Товар для видалення (модальне вікно)
let productPendingDelete = null

// ==========================================================================
// DOM ЕЛЕМЕНТИ
// ==========================================================================

// Авторизація
const loginForm = document.querySelector('#loginForm')
const loginEmail = document.querySelector('#loginEmail')
const loginPassword = document.querySelector('#loginPassword')
const loginError = document.querySelector('#loginError')
const loginSubmitBtn = document.querySelector('#loginSubmitBtn')
const loginSubmitText = document.querySelector('#loginSubmitText')
const btnLogout = document.querySelector('#btnLogout')

// Навігація та шапка
const navBrandHome = document.querySelector('#navBrandHome')
const tabCatalogBtn = document.querySelector('#tabCatalogBtn')
const tabNewProductBtn = document.querySelector('#tabNewProductBtn')
const catalogBadgeCount = document.querySelector('#catalogBadgeCount')
const statTotalCount = document.querySelector('#statTotalCount')
const statMainPageCount = document.querySelector('#statMainPageCount')
const statRentalCount = document.querySelector('#statRentalCount')

// Вкладки / Views
const viewCatalog = document.querySelector('#viewCatalog')
const viewEditor = document.querySelector('#viewEditor')

// Каталог - тулбар і фільтри
const catalogSearchInput = document.querySelector('#catalogSearchInput')
const clearSearchBtn = document.querySelector('#clearSearchBtn')
const filterCategory = document.querySelector('#filterCategory')
const filterCondition = document.querySelector('#filterCondition')
const filterSpecial = document.querySelector('#filterSpecial')
const sortSelect = document.querySelector('#sortSelect')
const btnViewTable = document.querySelector('#btnViewTable')
const btnViewGrid = document.querySelector('#btnViewGrid')
const btnRefreshCatalog = document.querySelector('#btnRefreshCatalog')
const catalogResultsCountText = document.querySelector('#catalogResultsCountText')
const btnResetFilters = document.querySelector('#btnResetFilters')

// Каталог - таблиця і сітка
const catalogTableView = document.querySelector('#catalogTableView')
const catalogTableBody = document.querySelector('#catalogTableBody')
const catalogGridView = document.querySelector('#catalogGridView')
const emptyCatalogState = document.querySelector('#emptyCatalogState')
const emptyStateTitle = document.querySelector('#emptyStateTitle')
const emptyStateDesc = document.querySelector('#emptyStateDesc')
const emptyStateActionBtn = document.querySelector('#emptyStateActionBtn')

// Редактор - шапка
const editorModeBadge = document.querySelector('#editorModeBadge')
const editorHeaderTitle = document.querySelector('#editorHeaderTitle')
const btnCancelEdit = document.querySelector('#btnCancelEdit')
const btnResetForm = document.querySelector('#btnResetForm')

// Редактор - форма
const form = document.querySelector('#productForm')
const editingProductIdInput = document.querySelector('#editingProductId')
const imagesInput = document.querySelector('#images')
const thumbsColumn = document.querySelector('#thumbsColumn')
const mainStage = document.querySelector('#mainStage')
const mainPreviewImg = document.querySelector('#mainPreviewImg')
const editorMainSoldRibbon = document.querySelector('#editorMainSoldRibbon')
const uploadPlaceholder = document.querySelector('#uploadPlaceholder')
const changePhotosBadge = document.querySelector('#changePhotosBadge')
const btnDeleteActivePhoto = document.querySelector('#btnDeleteActivePhoto')
const galleryCounterHint = document.querySelector('#galleryCounterHint')

const brandInput = document.querySelector('#brand')
const conditionSelect = document.querySelector('#condition')
const titleInput = document.querySelector('#title')
const priceInput = document.querySelector('#price')
const categoryInput = document.querySelector('#category')
const subcategoryRow = document.querySelector('#subcategoryRow')
const subcategoryInput = document.querySelector('#subcategory')
const subcategoryCustomInput = document.querySelector('#subcategoryCustom')
const toggleCustomSubcatBtn = document.querySelector('#toggleCustomSubcatBtn')
const rentalCheckbox = document.querySelector('#rental_available')
const rentalPriceGroup = document.querySelector('#rentalPriceGroup')
const rentalPriceInput = document.querySelector('#rental_price')
const isOnMainPage = document.querySelector('#is-on-main-page')
const soldStatusBtn = document.querySelector('#soldStatusBtn')
const soldStatusBtnText = document.querySelector('#soldStatusBtnText')
const descriptionInput = document.querySelector('#description')

const detailsContainer = document.querySelector('#detailsContainer')
const addDetailRowBtn = document.querySelector('#addDetailRowBtn')
const submitBtn = document.querySelector('#submitBtn')
const submitBtnText = document.querySelector('#submitBtnText')
const btnPricePreview = document.querySelector('#btnPricePreview')
const formErrorMessage = document.querySelector('#formErrorMessage')

// Модальне вікно видалення
const deleteModal = document.querySelector('#deleteModal')
const deleteModalClose = document.querySelector('#deleteModalClose')
const deleteModalBackdrop = document.querySelector('#deleteModalBackdrop')
const btnCancelDelete = document.querySelector('#btnCancelDelete')
const btnConfirmDelete = document.querySelector('#btnConfirmDelete')
const btnConfirmDeleteText = document.querySelector('#btnConfirmDeleteText')
const deleteItemImg = document.querySelector('#deleteItemImg')
const deleteItemSoldRibbon = document.querySelector('#deleteItemSoldRibbon')
const deleteItemBrand = document.querySelector('#deleteItemBrand')
const deleteItemTitle = document.querySelector('#deleteItemTitle')
const deleteItemPrice = document.querySelector('#deleteItemPrice')

// Модальне вікно швидкого перегляду
const previewModal = document.querySelector('#previewModal')
const previewModalClose = document.querySelector('#previewModalClose')
const previewModalBackdrop = document.querySelector('#previewModalBackdrop')
const previewModalContent = document.querySelector('#previewModalContent')

// Контейнер Toast
const toastContainer = document.querySelector('#toastContainer')

// ==========================================================================
// ФОРМАТУВАННЯ ВАЛЮТ ТА БЕЗПЕЧНИХ ЗНАЧЕНЬ
// ==========================================================================
function formatNumber(value) {
    const num = Number(value)
    const safeNum = Number.isFinite(num) ? num : 0
    return safeNum.toLocaleString('ca-CA')
}

function formatPrice(value) {
    return `${formatNumber(value)} CA$`
}

function formatRentalPrice(value) {
    return `${formatNumber(value)} CA$/день`
}

// Утиліта для безпечного відображення HTML
function escapeHtml(str) {
    if (str === null || str === undefined) return ''
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;')
}

// ==========================================================================
// TOAST СПОВІЩЕННЯ
// ==========================================================================
function showToast(message, type = 'info', duration = 3500) {
    const toast = document.createElement('div')
    toast.className = `toast-item toast-${type}`

    const text = document.createElement('span')
    text.textContent = message
    toast.appendChild(text)

    toastContainer.appendChild(toast)

    setTimeout(() => {
        toast.style.opacity = '0'
        toast.style.transform = 'translateX(30px)'
        setTimeout(() => toast.remove(), 250)
    }, duration)
}

// ==========================================================================
// НАВІГАЦІЯ ТА ПЕРЕМИКАННЯ ВКЛАДОК
// ==========================================================================
function switchView(viewName) {
    activeView = viewName

    if (viewName === 'catalog') {
        tabCatalogBtn.classList.add('is-active')
        tabNewProductBtn.classList.remove('is-active')
        viewCatalog.classList.add('is-active')
        viewEditor.classList.remove('is-active')
    } else {
        tabCatalogBtn.classList.remove('is-active')
        tabNewProductBtn.classList.add('is-active')
        viewCatalog.classList.remove('is-active')
        viewEditor.classList.add('is-active')
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }
}

tabCatalogBtn.addEventListener('click', () => switchView('catalog'))
tabNewProductBtn.addEventListener('click', () => {
    resetEditorToCreateMode()
    switchView('editor')
})
navBrandHome.addEventListener('click', (e) => {
    e.preventDefault()
    switchView('catalog')
})
emptyStateActionBtn.addEventListener('click', () => {
    resetEditorToCreateMode()
    switchView('editor')
})

// ==========================================================================
// ЗАВАНТАЖЕННЯ ДАНИХ З SUPABASE
// ==========================================================================
async function loadProducts(silent = false) {
    if (!silent) {
        btnRefreshCatalog.classList.add('is-spinning')
        catalogResultsCountText.textContent = 'Завантаження товарів із бази даних...'
    }

    try {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) throw error

        allProducts = data || []
        updateStats()
        populateCategoryFilter()
        applyFiltersAndRender()

        if (!silent) {
            showToast(`Завантажено ${allProducts.length} товарів`, 'info', 2000)
        }
    } catch (err) {
        console.error('Помилка завантаження товарів:', err)
        showToast(`Помилка підключення до Supabase: ${err.message}`, 'error', 5000)
        catalogResultsCountText.textContent = 'Не вдалося завантажити товари'
    } finally {
        btnRefreshCatalog.classList.remove('is-spinning')
    }
}

function updateStats() {
    const total = allProducts.length
    const mainCount = allProducts.filter(p => p.isonmainpage).length
    const rentalCount = allProducts.filter(p => p.rental_available).length

    statTotalCount.textContent = total
    statMainPageCount.textContent = mainCount
    statRentalCount.textContent = rentalCount

    catalogBadgeCount.textContent = total
}

function populateCategoryFilter() {
    const categories = new Set()
    allProducts.forEach(p => {
        if (p.category) categories.add(p.category.trim())
    })

    const currentVal = filterCategory.value
    filterCategory.innerHTML = '<option value="">Всі категорії</option>'
    Array.from(categories).sort().forEach(cat => {
        const opt = document.createElement('option')
        opt.value = cat
        opt.textContent = cat
        filterCategory.appendChild(opt)
    })
    filterCategory.value = currentVal
}

// ==========================================================================
// ФІЛЬТРАЦІЯ, ПОШУК ТА СОРТУВАННЯ
// ==========================================================================
function getFilteredAndSortedProducts() {
    const query = catalogSearchInput.value.trim().toLowerCase()
    const cat = filterCategory.value
    const cond = filterCondition.value
    const spec = filterSpecial.value
    const sort = sortSelect.value

    const result = allProducts.filter(product => {
        if (query) {
            const titleMatch = (product.title || '').toLowerCase().includes(query)
            const brandMatch = (product.brand || '').toLowerCase().includes(query)
            const subcatMatch = (product.subcategory || '').toLowerCase().includes(query)
            if (!titleMatch && !brandMatch && !subcatMatch) return false
        }

        if (cat && (product.category || '').toLowerCase() !== cat.toLowerCase()) {
            return false
        }

        if (cond && product.condition !== cond) {
            return false
        }

        if (spec === 'main' && !product.isonmainpage) return false
        if (spec === 'rental' && !product.rental_available) return false
        if (spec === 'available' && product.is_sold) return false
        if (spec === 'sold' && !product.is_sold) return false

        return true
    })

    result.sort((a, b) => {
        if (sort === 'newest') {
            return new Date(b.created_at || 0) - new Date(a.created_at || 0)
        }
        if (sort === 'oldest') {
            return new Date(a.created_at || 0) - new Date(b.created_at || 0)
        }
        if (sort === 'price-asc') {
            return (Number(a.price) || 0) - (Number(b.price) || 0)
        }
        if (sort === 'price-desc') {
            return (Number(b.price) || 0) - (Number(a.price) || 0)
        }
        if (sort === 'title-asc') {
            return (a.title || '').localeCompare(b.title || '')
        }
        return 0
    })

    return result
}

function applyFiltersAndRender() {
    const filtered = getFilteredAndSortedProducts()
    const hasActiveFilters = Boolean(
        catalogSearchInput.value.trim() ||
        filterCategory.value ||
        filterCondition.value ||
        filterSpecial.value
    )

    btnResetFilters.style.display = hasActiveFilters ? 'inline-block' : 'none'
    clearSearchBtn.style.display = catalogSearchInput.value ? 'block' : 'none'

    catalogResultsCountText.textContent = `Знайдено товарів: ${filtered.length} з ${allProducts.length}`

    if (filtered.length === 0) {
        catalogTableView.style.display = 'none'
        catalogGridView.style.display = 'none'
        emptyCatalogState.style.display = 'block'

        if (hasActiveFilters) {
            emptyStateTitle.textContent = 'Нічого не знайдено за вашим запитом'
            emptyStateDesc.textContent = 'Спробуйте очистити фільтри або ввести інше ключове слово'
        } else {
            emptyStateTitle.textContent = 'У каталозі поки немає товарів'
            emptyStateDesc.textContent = 'Додайте свій перший товар за допомогою форми'
        }
        return
    }

    emptyCatalogState.style.display = 'none'

    if (catalogDisplayMode === 'table') {
        catalogTableView.style.display = 'block'
        catalogGridView.style.display = 'none'
        renderTableView(filtered)
    } else {
        catalogTableView.style.display = 'none'
        catalogGridView.style.display = 'grid'
        renderGridView(filtered)
    }
}

// Події фільтрів
catalogSearchInput.addEventListener('input', applyFiltersAndRender)
clearSearchBtn.addEventListener('click', () => {
    catalogSearchInput.value = ''
    applyFiltersAndRender()
})
filterCategory.addEventListener('change', applyFiltersAndRender)
filterCondition.addEventListener('change', applyFiltersAndRender)
filterSpecial.addEventListener('change', applyFiltersAndRender)
sortSelect.addEventListener('change', applyFiltersAndRender)
btnRefreshCatalog.addEventListener('click', () => loadProducts(false))

btnResetFilters.addEventListener('click', () => {
    catalogSearchInput.value = ''
    filterCategory.value = ''
    filterCondition.value = ''
    filterSpecial.value = ''
    applyFiltersAndRender()
})

// Перемикач Таблиця / Плитка
btnViewTable.addEventListener('click', () => {
    catalogDisplayMode = 'table'
    btnViewTable.classList.add('is-active')
    btnViewGrid.classList.remove('is-active')
    applyFiltersAndRender()
})

btnViewGrid.addEventListener('click', () => {
    catalogDisplayMode = 'grid'
    btnViewGrid.classList.add('is-active')
    btnViewTable.classList.remove('is-active')
    applyFiltersAndRender()
})

// ==========================================================================
// ДОПОМІЖНІ ФУНКЦІЇ ДЛЯ СТАТУСУ "AVAILABLE" / "SOLD OUT"
// ==========================================================================
function renderSoldRibbonHtml(isSold, sizeClass = '') {
    if (!isSold) return ''
    const cls = sizeClass ? `sold-out-ribbon ${sizeClass}` : 'sold-out-ribbon'
    return `<div class="${cls}">Sold out</div>`
}

function renderSoldButtonInnerHtml(isSold) {
    return `<span class="sold-status-dot"></span><span>${isSold ? 'Sold out' : 'Available'}</span>`
}

// ==========================================================================
// РЕНДЕРИНГ ТАБЛИЧНОГО ВИГЛЯДУ
// ==========================================================================
function renderTableView(products) {
    catalogTableBody.innerHTML = ''

    products.forEach(product => {
        const tr = document.createElement('tr')

        const firstImage = (product.images && product.images.length > 0)
            ? product.images[0]
            : 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="48" height="64" fill="%23eee"><rect width="100%" height="100%"/></svg>'

        const imagesCount = product.images ? product.images.length : 0

        const formattedPrice = formatPrice(product.price)
        const rentalPart = product.rental_available && product.rental_price != null && product.rental_price !== ''
            ? `<div class="table-rental-val">Оренда: ${formatRentalPrice(product.rental_price)}</div>`
            : ''

        const isNew = (product.condition || '').toLowerCase() === 'new'
        const conditionBadge = isNew
            ? '<span class="badge-condition new">NEW</span>'
            : '<span class="badge-condition preloved">PRE-LOVED</span>'

        const dateStr = product.created_at
            ? new Date(product.created_at).toLocaleDateString('ca-CA', { day: '2-digit', month: '2-digit', year: 'numeric' })
            : '—'

        tr.innerHTML = `
            <td>
                <div class="table-thumb-wrap" data-id="${product.id}" title="Переглянути товар">
                    <img src="${firstImage}" alt="${escapeHtml(product.title || '')}" class="table-thumb-img" loading="lazy">
                    ${renderSoldRibbonHtml(product.is_sold, 'sold-out-ribbon--xs')}
                    ${imagesCount > 1 ? `<span class="table-photo-count">${imagesCount}</span>` : ''}
                </div>
            </td>
            <td>
                <div class="table-product-brand">${escapeHtml(product.brand || '—')}</div>
                <div class="table-product-title">${escapeHtml(product.title || 'Без назви')}</div>
            </td>
            <td>
                <span class="table-cat-badge">${escapeHtml(product.category || '—')}</span>
                ${product.subcategory ? `<span class="table-subcat-badge">${escapeHtml(product.subcategory)}</span>` : ''}
            </td>
            <td>${conditionBadge}</td>
            <td>
                <div class="table-price-val">${formattedPrice}</div>
                ${rentalPart}
            </td>
            <td class="table-switch-cell">
                <button type="button" class="sold-status-btn sold-status-btn-sm btn-toggle-sold-table ${product.is_sold ? 'is-sold' : 'is-available'}" data-id="${product.id}" title="Змінити статус наявності">
                    ${renderSoldButtonInnerHtml(product.is_sold)}
                </button>
            </td>
            <td class="table-switch-cell">
                <label class="toggle-switch" title="Відображати на головній сторінці">
                    <input type="checkbox" class="toggle-main-page" data-id="${product.id}" ${product.isonmainpage ? 'checked' : ''}>
                    <span class="toggle-slider"></span>
                </label>
            </td>
            <td><span style="font-size:0.75rem; color:var(--text-muted);">${dateStr}</span></td>
            <td>
                <div class="table-actions-group">
                    <button type="button" class="action-btn btn-action-preview" data-id="${product.id}" title="Швидкий перегляд">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                            <circle cx="12" cy="12" r="3"></circle>
                        </svg>
                    </button>
                    <button type="button" class="action-btn btn-action-edit" data-id="${product.id}" title="Редагувати товар">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                    </button>
                    <button type="button" class="action-btn btn-action-delete" data-id="${product.id}" title="Видалити товар">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </div>
            </td>
        `

        tr.querySelector('.table-thumb-wrap').addEventListener('click', () => openPreviewModal(product))
        tr.querySelector('.btn-action-preview').addEventListener('click', () => openPreviewModal(product))
        tr.querySelector('.btn-action-edit').addEventListener('click', () => startEditingProduct(product))
        tr.querySelector('.btn-action-delete').addEventListener('click', () => openDeleteModal(product))

        const toggleSoldBtn = tr.querySelector('.btn-toggle-sold-table')
        toggleSoldBtn.addEventListener('click', async () => {
            toggleSoldBtn.disabled = true
            await toggleProductSold(product.id, !product.is_sold)
        })

        const toggleMainInput = tr.querySelector('.toggle-main-page')
        toggleMainInput.addEventListener('change', async (e) => {
            await toggleProductMainPage(product.id, e.target.checked)
        })

        catalogTableBody.appendChild(tr)
    })
}

// ==========================================================================
// РЕНДЕРИНГ СІТКОВОГО ВИГЛЯДУ (LOOKBOOK CARDS)
// ==========================================================================
function renderGridView(products) {
    catalogGridView.innerHTML = ''

    products.forEach(product => {
        const card = document.createElement('div')
        card.className = 'product-card'

        const firstImage = (product.images && product.images.length > 0)
            ? product.images[0]
            : 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" fill="%23eee"><rect width="100%" height="100%"/></svg>'

        const formattedPrice = formatPrice(product.price)

        card.innerHTML = `
            <div class="product-card-photo-wrap" title="Переглянути деталі">
                <img src="${firstImage}" alt="${escapeHtml(product.title || '')}" loading="lazy">
                ${renderSoldRibbonHtml(product.is_sold)}
                <div class="product-card-badges">
                    ${product.isonmainpage ? '<span class="card-badge featured">ГОЛОВНА</span>' : ''}
                    ${product.condition === 'New' ? '<span class="card-badge">NEW</span>' : ''}
                    ${product.rental_available ? '<span class="card-badge">ОРЕНДА</span>' : ''}
                </div>
            </div>
            <div class="product-card-body">
                <div class="card-brand">${escapeHtml(product.brand || '—')}</div>
                <div class="card-title">${escapeHtml(product.title || 'Без назви')}</div>
                <div class="card-meta-sub">${escapeHtml(product.category || '')} ${product.subcategory ? '• ' + escapeHtml(product.subcategory) : ''}</div>
                <div class="card-sold-row">
                    <button type="button" class="sold-status-btn sold-status-btn-sm btn-toggle-sold-grid ${product.is_sold ? 'is-sold' : 'is-available'}" title="Змінити статус наявності">
                        ${renderSoldButtonInnerHtml(product.is_sold)}
                    </button>
                </div>
                <div class="card-footer">
                    <div class="card-price">${formattedPrice}</div>
                    <div class="card-actions">
                        <button type="button" class="action-btn btn-grid-edit" title="Редагувати">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                        </button>
                        <button type="button" class="action-btn btn-action-delete btn-grid-delete" title="Видалити">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        `

        card.querySelector('.product-card-photo-wrap').addEventListener('click', () => openPreviewModal(product))
        const gridSoldBtn = card.querySelector('.btn-toggle-sold-grid')
        gridSoldBtn.addEventListener('click', async () => {
            gridSoldBtn.disabled = true
            await toggleProductSold(product.id, !product.is_sold)
        })
        card.querySelector('.btn-grid-edit').addEventListener('click', () => startEditingProduct(product))
        card.querySelector('.btn-grid-delete').addEventListener('click', () => openDeleteModal(product))

        catalogGridView.appendChild(card)
    })
}

// Швидке перемикання "На головній" прямо зі списку
async function toggleProductMainPage(id, isonmainpage) {
    try {
        const { error } = await supabase
            .from('products')
            .update({ isonmainpage })
            .eq('id', id)

        if (error) throw error

        const item = allProducts.find(p => p.id === id)
        if (item) item.isonmainpage = isonmainpage

        updateStats()
        showToast(isonmainpage ? 'Товар виведено на головну' : 'Товар прибрано з головної', 'success', 2000)
    } catch (err) {
        console.error('Помилка оновлення статусу:', err)
        showToast(`Помилка оновлення: ${err.message}`, 'error')
        loadProducts(true)
    }
}

// Швидке перемикання "Available" / "Sold out" прямо зі списку або перегляду
async function toggleProductSold(id, is_sold) {
    try {
        const { error } = await supabase
            .from('products')
            .update({ is_sold })
            .eq('id', id)

        if (error) throw error

        const item = allProducts.find(p => p.id === id)
        if (item) item.is_sold = is_sold

        if (editingProductId === id) {
            setEditorSoldState(is_sold)
        }

        applyFiltersAndRender()
        showToast(is_sold ? 'Статус змінено на Sold out' : 'Статус змінено на Available', 'success', 2000)
        return true
    } catch (err) {
        console.error('Помилка оновлення статусу наявності:', err)
        showToast(`Помилка оновлення: ${err.message}`, 'error')
        loadProducts(true)
        return false
    }
}

// ==========================================================================
// ГАЛЕРЕЯ У РЕДАКТОРІ (ПІДТРИМКА URL ТА НОВИХ ФАЙЛІВ)
// ==========================================================================
function renderGallery() {
    thumbsColumn.querySelectorAll('.thumb-item').forEach(el => el.remove())
    const addBtn = thumbsColumn.querySelector('.thumb-add-btn')

    galleryCounterHint.textContent = `${galleryItems.length} фотографій`

    if (galleryItems.length === 0) {
        mainPreviewImg.style.display = 'none'
        mainPreviewImg.removeAttribute('src')
        editorMainSoldRibbon.style.display = 'none'
        uploadPlaceholder.style.display = 'flex'
        changePhotosBadge.style.display = 'none'
        btnDeleteActivePhoto.style.display = 'none'
        return
    }

    if (activePhotoIndex < 0 || activePhotoIndex >= galleryItems.length) {
        activePhotoIndex = 0
    }

    uploadPlaceholder.style.display = 'none'
    changePhotosBadge.style.display = 'block'
    btnDeleteActivePhoto.style.display = 'block'
    mainPreviewImg.style.display = 'block'
    mainPreviewImg.src = galleryItems[activePhotoIndex].src
    editorMainSoldRibbon.style.display = isSoldState ? 'block' : 'none'

    galleryItems.forEach((item, index) => {
        const thumb = document.createElement('div')
        thumb.className = `thumb-item ${index === activePhotoIndex ? 'is-active' : ''}`

        const img = document.createElement('img')
        img.src = item.src
        img.alt = `Фото ${index + 1}`

        const removeBtn = document.createElement('button')
        removeBtn.type = 'button'
        removeBtn.className = 'thumb-remove'
        removeBtn.textContent = '×'
        removeBtn.title = 'Видалити фото'
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation()
            removeGalleryPhoto(index)
        })

        thumb.addEventListener('click', () => {
            activePhotoIndex = index
            renderGallery()
        })

        thumb.appendChild(img)
        if (isSoldState) {
            const ribbon = document.createElement('div')
            ribbon.className = 'sold-out-ribbon sold-out-ribbon--sm'
            ribbon.textContent = 'Sold out'
            thumb.appendChild(ribbon)
        }
        thumb.appendChild(removeBtn)
        thumbsColumn.insertBefore(thumb, addBtn)
    })
}

function removeGalleryPhoto(index) {
    const removed = galleryItems[index]
    if (removed && removed.type === 'file' && removed.src.startsWith('blob:')) {
        URL.revokeObjectURL(removed.src)
    }

    galleryItems.splice(index, 1)
    if (activePhotoIndex >= galleryItems.length) {
        activePhotoIndex = Math.max(0, galleryItems.length - 1)
    }
    renderGallery()
}

btnDeleteActivePhoto.addEventListener('click', () => {
    if (galleryItems.length > 0) {
        removeGalleryPhoto(activePhotoIndex)
    }
})

function handleNewFiles(fileList) {
    const incoming = Array.from(fileList || [])
    let addedCount = 0

    for (const file of incoming) {
        if (!file.type.startsWith('image/')) {
            showToast(`Файл "${file.name}" не є зображенням`, 'error')
            continue
        }
        if (file.size > 8 * 1024 * 1024) {
            showToast(`Фото "${file.name}" більше 8 МБ`, 'error')
            continue
        }

        const objectUrl = URL.createObjectURL(file)
        galleryItems.push({
            type: 'file',
            src: objectUrl,
            file
        })
        addedCount++
    }

    if (addedCount > 0) {
        activePhotoIndex = galleryItems.length - 1
        formErrorMessage.textContent = ''
    }

    imagesInput.value = ''
    renderGallery()
}

imagesInput.addEventListener('change', (e) => handleNewFiles(e.target.files))

mainStage.addEventListener('dragover', (e) => {
    e.preventDefault()
    mainStage.classList.add('drag-over')
})

mainStage.addEventListener('dragleave', () => {
    mainStage.classList.remove('drag-over')
})

mainStage.addEventListener('drop', (e) => {
    e.preventDefault()
    mainStage.classList.remove('drag-over')
    if (e.dataTransfer?.files?.length) {
        handleNewFiles(e.dataTransfer.files)
    }
})

// ==========================================================================
// ДЕТАЛІ ТА ВИМІРИ (DETAILS & MEASUREMENTS)
// ==========================================================================
const initialDetailRows = [
    { key: 'composition', placeholderVal: 'Напр. 100% Silk' },
    { key: 'size', placeholderVal: 'Напр. IT 38 / S' },
    { key: 'measurements', placeholderVal: 'Напр. Chest 88 cm, Length 62 cm' },
    { key: 'origin', placeholderVal: 'Напр. Made in Italy' },
    { key: 'color', placeholderVal: 'Напр. Black' }
]

function createDetailRow(defaultKey = '', defaultValue = '', valPlaceholder = 'Значення') {
    const li = document.createElement('li')
    li.className = 'ed-spec-row'

    const keyInput = document.createElement('input')
    keyInput.type = 'text'
    keyInput.className = 'spec-key-input'
    keyInput.placeholder = 'key (напр. size)'
    keyInput.value = defaultKey

    const valInput = document.createElement('input')
    valInput.type = 'text'
    valInput.className = 'spec-val-input'
    valInput.placeholder = valPlaceholder
    valInput.value = defaultValue

    const removeBtn = document.createElement('button')
    removeBtn.type = 'button'
    removeBtn.className = 'spec-remove-btn'
    removeBtn.textContent = '×'
    removeBtn.title = 'Видалити рядок'
    removeBtn.addEventListener('click', () => li.remove())

    li.appendChild(keyInput)
    li.appendChild(valInput)
    li.appendChild(removeBtn)
    detailsContainer.appendChild(li)
}

function initDefaultDetails(existingObj = null) {
    detailsContainer.innerHTML = ''

    if (existingObj && typeof existingObj === 'object') {
        const entries = Object.entries(existingObj)
        if (entries.length > 0) {
            entries.forEach(([key, val]) => createDetailRow(key, val, 'Значення'))
            return
        }
    }

    initialDetailRows.forEach(item => createDetailRow(item.key, '', item.placeholderVal))
}

addDetailRowBtn.addEventListener('click', () => createDetailRow('', '', 'Значення'))

function collectDetails() {
    const detailsObj = {}
    const rows = Array.from(detailsContainer.querySelectorAll('.ed-spec-row'))

    for (const row of rows) {
        const key = row.querySelector('.spec-key-input').value.trim()
        const val = row.querySelector('.spec-val-input').value.trim()

        if (key && val) {
            detailsObj[key] = val
        }
    }

    return detailsObj
}

// ==========================================================================
// ФОРМА РЕДАКТОРА: ЦІНА, ОРЕНДА ТА РЕЖИМИ
// ==========================================================================
function updatePricePreview() {
    btnPricePreview.textContent = formatNumber(priceInput.value)
}

priceInput.addEventListener('input', updatePricePreview)

function setEditorSoldState(sold) {
    isSoldState = Boolean(sold)
    soldStatusBtn.classList.toggle('is-sold', isSoldState)
    soldStatusBtn.classList.toggle('is-available', !isSoldState)
    soldStatusBtn.setAttribute('aria-pressed', String(isSoldState))
    soldStatusBtnText.textContent = isSoldState ? 'Sold out' : 'Available'
    renderGallery()
}

soldStatusBtn.addEventListener('click', () => {
    setEditorSoldState(!isSoldState)
})

rentalCheckbox.addEventListener('change', () => {
    const isChecked = rentalCheckbox.checked
    rentalPriceGroup.style.display = isChecked ? 'flex' : 'none'
    rentalPriceInput.required = isChecked
    if (!isChecked) {
        rentalPriceInput.value = ''
    }
})

function setCustomSubcategoryMode(isCustom) {
    isCustomSubcategory = isCustom
    if (isCustom) {
        subcategoryInput.style.display = 'none'
        subcategoryCustomInput.style.display = 'block'
        if (toggleCustomSubcatBtn) {
            toggleCustomSubcatBtn.textContent = 'Список'
            toggleCustomSubcatBtn.title = 'Обрати підкатегорію зі списку'
        }
    } else {
        subcategoryInput.style.display = 'block'
        subcategoryCustomInput.style.display = 'none'
        if (toggleCustomSubcatBtn) {
            toggleCustomSubcatBtn.textContent = 'Своя'
            toggleCustomSubcatBtn.title = 'Ввести власну підкатегорію'
        }
    }
}

function updateSubcategoryVisibility() {
    const isClothing = categoryInput.value === 'Clothing'
    subcategoryRow.style.display = isClothing ? 'flex' : 'none'
    if (!isClothing) {
        subcategoryInput.value = ''
        subcategoryCustomInput.value = ''
        setCustomSubcategoryMode(false)
    }
}

function getSubcategoryValue() {
    if (categoryInput.value !== 'Clothing') return null
    const val = isCustomSubcategory ? subcategoryCustomInput.value.trim() : subcategoryInput.value.trim()
    return val || null
}

function setSubcategoryValue(val) {
    updateSubcategoryVisibility()
    if (categoryInput.value !== 'Clothing') return

    const cleanVal = (val || '').trim()
    if (!cleanVal) {
        setCustomSubcategoryMode(false)
        subcategoryInput.value = ''
        subcategoryCustomInput.value = ''
        return
    }

    const hasOption = Array.from(subcategoryInput.options).some(opt => opt.value === cleanVal)
    if (hasOption) {
        setCustomSubcategoryMode(false)
        subcategoryInput.value = cleanVal
        subcategoryCustomInput.value = ''
    } else {
        setCustomSubcategoryMode(true)
        subcategoryInput.value = ''
        subcategoryCustomInput.value = cleanVal
    }
}

categoryInput.addEventListener('change', updateSubcategoryVisibility)

if (toggleCustomSubcatBtn) {
    toggleCustomSubcatBtn.addEventListener('click', () => {
        setCustomSubcategoryMode(!isCustomSubcategory)
    })
}

// Перехід у режим створення
function resetEditorToCreateMode() {
    editingProductId = null
    editingProductIdInput.value = ''

    editorModeBadge.textContent = 'НОВИЙ ТОВАР'
    editorModeBadge.classList.remove('editing')
    editorHeaderTitle.textContent = 'Створення позиції в каталозі'
    submitBtnText.textContent = 'ДОДАТИ ТОВАР'
    btnCancelEdit.style.display = 'none'

    form.reset()
    setEditorSoldState(false)
    updateSubcategoryVisibility()
    galleryItems = []
    activePhotoIndex = 0
    renderGallery()
    updatePricePreview()
    rentalPriceGroup.style.display = 'none'
    rentalPriceInput.required = false
    initDefaultDetails()
    formErrorMessage.textContent = ''
}

// Перехід у режим редагування товару
function startEditingProduct(product) {
    editingProductId = product.id
    editingProductIdInput.value = product.id

    editorModeBadge.textContent = `РЕДАГУВАННЯ • ID: ${String(product.id).slice(0, 8)}`
    editorModeBadge.classList.add('editing')
    editorHeaderTitle.textContent = `${product.brand || ''} — ${product.title || ''}`
    submitBtnText.textContent = 'ЗБЕРЕГТИ ЗМІНИ'
    btnCancelEdit.style.display = 'inline-flex'

    brandInput.value = product.brand || ''
    conditionSelect.value = product.condition || 'New'
    titleInput.value = product.title || ''
    priceInput.value = product.price ?? ''
    categoryInput.value = product.category || ''
    setSubcategoryValue(product.subcategory)
    descriptionInput.value = product.description || ''

    rentalCheckbox.checked = Boolean(product.rental_available)
    rentalPriceGroup.style.display = product.rental_available ? 'flex' : 'none'
    rentalPriceInput.required = Boolean(product.rental_available)
    rentalPriceInput.value = product.rental_price ?? ''

    isOnMainPage.checked = Boolean(product.isonmainpage)
    setEditorSoldState(Boolean(product.is_sold))

    galleryItems = []
    if (Array.isArray(product.images)) {
        product.images.forEach(url => {
            galleryItems.push({
                type: 'url',
                src: url
            })
        })
    }
    activePhotoIndex = 0
    renderGallery()
    updatePricePreview()

    initDefaultDetails(product.details)
    formErrorMessage.textContent = ''

    switchView('editor')
}

btnCancelEdit.addEventListener('click', () => {
    resetEditorToCreateMode()
    switchView('catalog')
})

btnResetForm.addEventListener('click', () => {
    if (confirm('Очистити всі поля форми?')) {
        if (editingProductId) {
            const currentItem = allProducts.find(p => p.id === editingProductId)
            if (currentItem) startEditingProduct(currentItem)
        } else {
            resetEditorToCreateMode()
        }
    }
})

// ==========================================================================
// ЗБЕРЕЖЕННЯ ТОВАРУ (ДОДАВАННЯ ТА ОНОВЛЕННЯ)
// ==========================================================================
async function uploadImageFile(file) {
    const extMatch = file.name.match(/\.([a-zA-Z0-9]+)$/)
    const fileExt = extMatch ? extMatch[1].toLowerCase() : 'jpg'
    const fileName = `${crypto.randomUUID()}.${fileExt}`

    const { data, error } = await supabase
        .storage
        .from('Product')
        .upload(fileName, file, {
            cacheControl: '3600',
            upsert: false
        })

    if (error) throw error

    const { data: urlData } = supabase
        .storage
        .from('Product')
        .getPublicUrl(data.path)

    return urlData.publicUrl
}

form.addEventListener('submit', async (event) => {
    event.preventDefault()
    formErrorMessage.textContent = ''

    if (galleryItems.length === 0) {
        formErrorMessage.textContent = 'Додайте хоча б одну фотографію товару!'
        showToast('Потрібно додати хоча б одну фотографію', 'error')
        return
    }

    const brand = brandInput.value.trim()
    const title = titleInput.value.trim()
    const category = categoryInput.value.trim()
    const price = Number(priceInput.value)

    if (!brand || !title || !category || priceInput.value === '' || !Number.isFinite(price)) {
        formErrorMessage.textContent = 'Заповніть обов’язкові поля: бренд, назва, категорія та ціна.'
        showToast('Заповніть обов’язкові поля', 'error')
        return
    }

    submitBtn.disabled = true
    const isEditMode = Boolean(editingProductId)

    try {
        showToast(isEditMode ? 'Оновлюємо фотографії...' : 'Завантажуємо нові фотографії...', 'info', 2000)

        const finalImageUrls = []
        for (const item of galleryItems) {
            if (item.type === 'file' && item.file) {
                const uploadedUrl = await uploadImageFile(item.file)
                finalImageUrls.push(uploadedUrl)
            } else if (item.type === 'url' && item.src) {
                finalImageUrls.push(item.src)
            }
        }

        const isRentalAvailable = rentalCheckbox.checked
        const rentalPriceVal = rentalPriceInput.value
        const detailsPayload = collectDetails()

        const productPayload = {
            brand,
            title,
            category,
            subcategory: getSubcategoryValue(),
            price,
            condition: conditionSelect.value,
            details: detailsPayload,
            rental_available: isRentalAvailable,
            rental_price: (isRentalAvailable && rentalPriceVal !== '') ? Number(rentalPriceVal) : null,
            images: finalImageUrls,
            description: descriptionInput.value.trim() || null,
            isonmainpage: isOnMainPage.checked,
            is_sold: isSoldState
        }

        if (isEditMode) {
            showToast('Зберігаємо оновлення товару...', 'info', 2000)

            const { error } = await supabase
                .from('products')
                .update(productPayload)
                .eq('id', editingProductId)
                .select()

            if (error) throw error

            showToast(`Товар "${brand} — ${title}" успішно оновлено!`, 'success', 3500)
        } else {
            showToast('Створюємо новий товар...', 'info', 2000)

            productPayload.id = crypto.randomUUID()

            const { error } = await supabase
                .from('products')
                .insert([productPayload])
                .select()

            if (error) throw error

            showToast(`Товар "${brand} — ${title}" успішно додано!`, 'success', 3500)
        }

        await loadProducts(true)
        resetEditorToCreateMode()
        switchView('catalog')
    } catch (err) {
        console.error('Помилка збереження:', err)
        formErrorMessage.textContent = `Помилка: ${err.message || 'Не вдалося зберегти'}`
        showToast(`Помилка збереження: ${err.message}`, 'error', 5000)
    } finally {
        submitBtn.disabled = false
    }
})

// ==========================================================================
// ВИДАЛЕННЯ ТОВАРУ (МОДАЛЬНЕ ВІКНО)
// ==========================================================================
function openDeleteModal(product) {
    productPendingDelete = product

    const firstImage = (product.images && product.images.length > 0)
        ? product.images[0]
        : 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="60" height="80" fill="%23eee"><rect width="100%" height="100%"/></svg>'

    deleteItemImg.src = firstImage
    deleteItemSoldRibbon.style.display = product.is_sold ? 'block' : 'none'
    deleteItemBrand.textContent = product.brand || 'Бренд'
    deleteItemTitle.textContent = product.title || 'Назва товару'
    deleteItemPrice.textContent = formatPrice(product.price)

    deleteModal.classList.add('is-open')
    deleteModal.setAttribute('aria-hidden', 'false')
}

function closeDeleteModal() {
    deleteModal.classList.remove('is-open')
    deleteModal.setAttribute('aria-hidden', 'true')
    productPendingDelete = null
}

deleteModalClose.addEventListener('click', closeDeleteModal)
deleteModalBackdrop.addEventListener('click', closeDeleteModal)
btnCancelDelete.addEventListener('click', closeDeleteModal)

btnConfirmDelete.addEventListener('click', async () => {
    if (!productPendingDelete) return

    btnConfirmDelete.disabled = true
    btnConfirmDeleteText.textContent = 'Видалення...'

    const targetId = productPendingDelete.id
    const targetTitle = `${productPendingDelete.brand || ''} ${productPendingDelete.title || ''}`

    try {
        const { error } = await supabase
            .from('products')
            .delete()
            .eq('id', targetId)

        if (error) throw error

        allProducts = allProducts.filter(p => p.id !== targetId)
        updateStats()
        applyFiltersAndRender()

        closeDeleteModal()
        showToast(`Товар "${targetTitle}" успішно видалено!`, 'success', 3500)

        if (editingProductId === targetId) {
            resetEditorToCreateMode()
        }
    } catch (err) {
        console.error('Помилка видалення:', err)
        showToast(`Не вдалося видалити: ${err.message}`, 'error', 5000)
    } finally {
        btnConfirmDelete.disabled = false
        btnConfirmDeleteText.textContent = 'Видалити назавжди'
    }
})

// ==========================================================================
// ШВИДКИЙ ПЕРЕГЛЯД ТОВАРУ (QUICK PREVIEW MODAL)
// ==========================================================================
function openPreviewModal(product) {
    const images = Array.isArray(product.images) && product.images.length > 0
        ? product.images
        : ['data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" fill="%23eee"><rect width="100%" height="100%"/></svg>']

    const detailsList = product.details && typeof product.details === 'object'
        ? Object.entries(product.details).map(([k, v]) => `
            <div style="display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px solid #eee; font-size:0.82rem;">
                <span style="color:var(--text-light); text-transform:uppercase; font-size:0.7rem; font-weight:600;">${escapeHtml(k)}</span>
                <span style="font-weight:500;">${escapeHtml(v)}</span>
            </div>
        `).join('')
        : '<p style="color:var(--text-light); font-size:0.8rem;">Не вказано</p>'

    const rentalHtml = product.rental_available && product.rental_price != null && product.rental_price !== ''
        ? `<div style="font-size:0.84rem; color:var(--text-muted); margin-top:4px;">Доступно для оренди: <b>${formatRentalPrice(product.rental_price)}</b></div>`
        : ''

    previewModalContent.innerHTML = `
        <div class="preview-gallery-col">
            <div class="preview-gallery-main">
                <img id="previewModalMainImg" src="${images[0]}" alt="${escapeHtml(product.title || '')}">
                ${renderSoldRibbonHtml(product.is_sold, 'sold-out-ribbon--lg')}
            </div>
            ${images.length > 1 ? `
                <div class="preview-gallery-thumbs" id="previewModalThumbs">
                    ${images.map((url, idx) => `
                        <div class="preview-thumb-wrap ${idx === 0 ? 'is-active' : ''}" data-idx="${idx}">
                            <img src="${url}" alt="Фото ${idx + 1}">
                            ${renderSoldRibbonHtml(product.is_sold, 'sold-out-ribbon--xs')}
                        </div>
                    `).join('')}
                </div>
            ` : ''}
        </div>
        <div class="preview-details-col">
            <div>
                <div style="font-size:0.74rem; font-weight:700; letter-spacing:0.2em; text-transform:uppercase; color:var(--text-muted); margin-bottom:4px;">
                    ${escapeHtml(product.brand || 'БРЕНД')} • <span style="color:var(--text-main);">${escapeHtml(product.condition || 'NEW')}</span>
                </div>
                <h2 style="font-family:var(--font-serif); font-size:2rem; font-weight:400; line-height:1.2; margin-bottom:12px;">
                    ${escapeHtml(product.title || 'Без назви')}
                </h2>
                <div style="font-size:1.5rem; font-weight:600; color:var(--text-main);">
                    ${formatPrice(product.price)}
                </div>
                ${rentalHtml}
            </div>

            <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <span class="stat-pill" style="font-size:0.75rem;">Категорія: <b>${escapeHtml(product.category || '—')}</b></span>
                ${product.subcategory ? `<span class="stat-pill" style="font-size:0.75rem;">Підкатегорія: <b>${escapeHtml(product.subcategory)}</b></span>` : ''}
                ${product.isonmainpage ? '<span class="stat-pill" style="background:#111; color:#fff; border-color:#111;">На головній сторінці</span>' : ''}
            </div>

            <div>
                <div style="font-size:0.72rem; font-weight:700; letter-spacing:0.16em; text-transform:uppercase; margin-bottom:8px;">
                    DETAILS &amp; MEASUREMENTS
                </div>
                <div>${detailsList}</div>
            </div>

            ${product.description ? `
                <div>
                    <div style="font-size:0.72rem; font-weight:700; letter-spacing:0.16em; text-transform:uppercase; margin-bottom:6px;">
                        DESCRIPTION
                    </div>
                    <p style="font-size:0.86rem; color:var(--text-muted); line-height:1.6; white-space:pre-wrap;">${escapeHtml(product.description)}</p>
                </div>
            ` : ''}

            <div style="display:flex; gap:12px; margin-top:auto; padding-top:16px; align-items:center;">
                <button type="button" class="sold-status-btn ${product.is_sold ? 'is-sold' : 'is-available'}" id="btnPreviewToggleSold" title="Змінити статус наявності">
                    ${renderSoldButtonInnerHtml(product.is_sold)}
                </button>
                <button type="button" class="btn-primary-dark" id="btnPreviewEditThis" style="flex:1;">
                    Редагувати цей товар
                </button>
            </div>
        </div>
    `

    const mainImg = previewModalContent.querySelector('#previewModalMainImg')
    previewModalContent.querySelectorAll('#previewModalThumbs .preview-thumb-wrap').forEach(thumb => {
        thumb.addEventListener('click', () => {
            previewModalContent.querySelectorAll('#previewModalThumbs .preview-thumb-wrap').forEach(t => t.classList.remove('is-active'))
            thumb.classList.add('is-active')
            mainImg.src = thumb.querySelector('img').src
        })
    })

    const previewSoldBtn = previewModalContent.querySelector('#btnPreviewToggleSold')
    previewSoldBtn.addEventListener('click', async () => {
        previewSoldBtn.disabled = true
        const nextSold = !product.is_sold
        const ok = await toggleProductSold(product.id, nextSold)
        if (ok) {
            product.is_sold = nextSold
            openPreviewModal(product)
        } else {
            previewSoldBtn.disabled = false
        }
    })

    previewModalContent.querySelector('#btnPreviewEditThis').addEventListener('click', () => {
        closePreviewModal()
        startEditingProduct(product)
    })

    previewModal.classList.add('is-open')
    previewModal.setAttribute('aria-hidden', 'false')
}

function closePreviewModal() {
    previewModal.classList.remove('is-open')
    previewModal.setAttribute('aria-hidden', 'true')
}

previewModalClose.addEventListener('click', closePreviewModal)
previewModalBackdrop.addEventListener('click', closePreviewModal)

window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeDeleteModal()
        closePreviewModal()
    }
})

// ==========================================================================
// АВТОРИЗАЦІЯ ТА ПЕРЕВІРКА ПРАВ АДМІНІСТРАТОРА
// ==========================================================================
function setAuthLocked(locked) {
    document.body.classList.toggle('is-auth-locked', locked)
}

async function verifyAdminSession(session) {
    if (!session) {
        setAuthLocked(true)
        allProducts = []
        return false
    }

    const { data: isAdmin, error } = await supabase.rpc('is_admin')
    if (!error && isAdmin === false) {
        await supabase.auth.signOut()
        setAuthLocked(true)
        allProducts = []
        loginError.textContent = 'У цього облікового запису немає прав адміністратора.'
        return false
    }

    if (error) {
        console.warn('Функція public.is_admin() ще не налаштована в Supabase:', error.message)
    }

    loginError.textContent = ''
    setAuthLocked(false)
    return true
}

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault()
    loginError.textContent = ''

    const email = loginEmail.value.trim()
    const password = loginPassword.value

    if (!email || !password) {
        loginError.textContent = 'Введіть email та пароль.'
        return
    }

    loginSubmitBtn.disabled = true
    loginSubmitText.textContent = 'Вхід...'

    try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) {
            loginError.textContent = error.message === 'Invalid login credentials'
                ? 'Невірний email або пароль.'
                : error.message
            return
        }

        const isAllowed = await verifyAdminSession(data.session)
        if (isAllowed) {
            loginPassword.value = ''
            showToast('Вхід виконано успішно', 'success', 2500)
            await loadProducts()
        }
    } catch (err) {
        console.error('Помилка авторизації:', err)
        loginError.textContent = 'Не вдалося виконати вхід. Спробуйте ще раз.'
    } finally {
        loginSubmitBtn.disabled = false
        loginSubmitText.textContent = 'Увійти'
    }
})

btnLogout.addEventListener('click', async () => {
    await supabase.auth.signOut()
    allProducts = []
    setAuthLocked(true)
    showToast('Ви вийшли з акаунту', 'info', 2500)
})

supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') {
        allProducts = []
        setAuthLocked(true)
    }
})

// ==========================================================================
// ІНІЦІАЛІЗАЦІЯ ПРИ СТАРТІ
// ==========================================================================
async function initApp() {
    btnViewTable.classList.toggle('is-active', catalogDisplayMode === 'table')
    btnViewGrid.classList.toggle('is-active', catalogDisplayMode === 'grid')
    initDefaultDetails()
    const { data: { session } } = await supabase.auth.getSession()
    const isAllowed = await verifyAdminSession(session)
    if (isAllowed) {
        await loadProducts()
    }
}

initApp()