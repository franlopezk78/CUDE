document.addEventListener('DOMContentLoaded', () => {
    // --- Selectores DOM ---
    const form = document.getElementById('knife-form');
    const grid = document.getElementById('inventory-grid');
    const template = document.getElementById('knife-card-template');
    const totalCount = document.getElementById('total-count');
    const searchInput = document.getElementById('search');

    const sidebar = document.getElementById('sidebar');
    const openSidebarBtn = document.getElementById('open-sidebar-btn');
    const closeSidebarBtn = document.getElementById('close-sidebar');
    const viewInventoryBtn = document.getElementById('view-inventory-btn');
    
    const categorySelection = document.getElementById('category-selection');
    const inventoryHeader = document.getElementById('inventory-header');
    const viewTitle = document.getElementById('view-title');
    const categoryBtns = document.querySelectorAll('.category-card');
    
    const clearInventoryBtn = document.getElementById('clear-inventory-btn');
    const simulate2025Btn = document.getElementById('simulate-2025-btn');
    const globalStatsBtn = document.getElementById('global-stats-btn');
    const recoverCatalogBtn = document.getElementById('recover-catalog-btn');
    const exportDataBtn = document.getElementById('export-data-btn');
    const importDataFile = document.getElementById('import-data-file');

    const salesModal = document.getElementById('sales-modal');
    const openSalesBtn = document.getElementById('open-sales-btn');
    const closeSalesBtn = document.getElementById('close-sales');
    const salesForm = document.getElementById('sales-form');
    const referenciasList = document.getElementById('referencias-list');
    
    const alertsBtn = document.getElementById('alerts-btn');
    const alertsBadge = document.getElementById('alerts-badge');
    const alertsModal = document.getElementById('alerts-modal');
    const closeAlertsBtn = document.getElementById('close-alerts');
    const alertsContent = document.getElementById('alerts-content');
    const generateOrderPdfBtn = document.getElementById('generate-order-pdf');
    const saveOrderBtn = document.getElementById('save-order-btn');
    const loadOrdersBtn = document.getElementById('load-orders-btn');
    const ordersHistoryModal = document.getElementById('orders-history-modal');
    const closeOrdersHistoryBtn = document.getElementById('close-orders-history');
    const ordersHistoryContent = document.getElementById('orders-history-content');
    const ORDERS_STORAGE_KEY = 'cuchilleria_orders';

    const globalStatsModal = document.getElementById('global-stats-modal');
    const closeGlobalStatsBtn = document.getElementById('close-global-stats');
    const globalStatsContent = document.getElementById('global-stats-content');

    const refStatsModal = document.getElementById('ref-stats-modal');
    const closeRefStatsBtn = document.getElementById('close-ref-stats');
    const refStatsContent = document.getElementById('ref-stats-content');

    const cardDetailModal = document.getElementById('card-detail-modal');
    const closeCardDetailBtn = document.getElementById('close-card-detail');
    const cardDetailContent = document.getElementById('card-detail-content');

    const tipoArticuloSelect = document.getElementById('tipo-articulo');
    const cuchilloFields = document.getElementById('cuchillo-fields');
    const submitBtn = document.getElementById('submit-btn');

    const tipoGuardaSelect = document.getElementById('tipo-guarda');
    const groupStockCrucetas = document.getElementById('group-stock-crucetas');
    const groupStockVirolas = document.getElementById('group-stock-virolas');

    const empunaduraSelect = document.getElementById('empunadura');
    const materialGroup = document.getElementById('material-group');
    const materialSelect = document.getElementById('material');
    
    // --- Estado de la Aplicación ---
    const STORAGE_KEY = 'cuchilleria_inventory';
    let inventory = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    let editingId = null;
    let currentCategory = null;


    // --- Motor de Inferencia ---
    const updateMaterialFromModel = () => {
        const mod = document.getElementById('modelo').value.trim().toUpperCase();
        const tipo = tipoArticuloSelect.value;
        let inferred = null;

        if (mod.endsWith('-GVC')) inferred = 'G10 verde';
        else if (mod.endsWith('-GV')) inferred = 'G10 verde';
        else if (mod.endsWith('-GC')) inferred = 'Nogal';
        else if (mod.endsWith('-G')) inferred = 'Nogal';
        else if (mod.endsWith('-KP')) inferred = 'Cocobolo pulido';
        else if (mod.endsWith('-KC')) inferred = 'Cocobolo';
        else if (mod.endsWith('-K')) inferred = 'Cocobolo';
        else if (mod.endsWith('-DP')) inferred = 'Abedul pulido';
        else if (mod.endsWith('-D')) inferred = 'Abedul';
        else if (mod.endsWith('-MC')) inferred = 'Micarta negra';
        else if (mod.endsWith('-M')) inferred = 'Micarta negra';
        else if (mod.endsWith('-LC')) inferred = 'Olivo';
        else if (mod.endsWith('-L')) inferred = 'Olivo';
        else if (mod.endsWith('-XC')) inferred = 'Micarta marrón';
        else if (mod.endsWith('-X')) inferred = 'Micarta marrón';
        else if (mod.endsWith('-BC') && tipo === 'Cuchillo') inferred = 'Micarta negra';
        else if (mod.endsWith('-B') && tipo === 'Cuchillo') inferred = 'Micarta negra';
        else if (mod.endsWith('-R')) inferred = 'Estamina roja';
        else if (mod.endsWith('-T')) inferred = 'Yute negro';
        else if (mod.endsWith('-Y')) inferred = 'Yute marrón';
        else if (mod.endsWith('-JA')) inferred = 'Juma azul';
        else if (mod.endsWith('-JV')) inferred = 'Juma verde';
        else if (mod.endsWith('-JM')) inferred = 'Juma marrón';
        else if (mod.endsWith('-JR')) inferred = 'Juma rojo';
        else if (mod.endsWith('-J')) inferred = 'G10 naranja';
        else if (mod.endsWith('-NC') && tipo === 'Cuchillo') inferred = 'Micarta negra';
        else if (mod.endsWith('-N') && tipo === 'Cuchillo') {
            if (mod.startsWith('115-') || mod.startsWith('291-') || mod.startsWith('299-')) inferred = 'Micarta negra';
            else if (mod.startsWith('177-')) inferred = 'Inyectado negro/naranja';
            else if (mod.startsWith('178-') || mod.startsWith('179-') || mod.startsWith('180-')) inferred = 'Sin cachas';
        }
        else if (mod === '207-H') inferred = 'Hoja suelta';
        else if (mod.endsWith('-H')) inferred = 'Negro o naranja';
        else if (mod.endsWith('-C')) inferred = 'Ciervo';

        if (inferred) {
            if (tipo === 'Cuchillo') {
                let emp = 'Cachas';
                const baseMod = mod.split('-')[0];
                if (fijacionesMap[baseMod]) {
                    document.getElementById('pasador').value = fijacionesMap[baseMod];
                }
                
                if (mod === '207-H') emp = 'Ninguna';
                else if (mod.endsWith('-H')) emp = 'Mango inyectado';
                else if (mod.endsWith('-N')) {
                    if (mod.startsWith('177-')) emp = 'Mango inyectado';
                    if (mod.startsWith('178-') || mod.startsWith('179-') || mod.startsWith('180-')) emp = 'Ninguna';
                }
                empunaduraSelect.value = emp;
            }
            empunaduraSelect.dispatchEvent(new Event('change'));
            materialSelect.value = inferred;
        }
    };

    const materialesPorEmpunadura = {
        'Cachas': [
            'Olivo', 'Nogal', 'Boj', 'Ciervo', 'Toro',
            'Abedul', 'Abedul pulido', 'Bocote',
            'Micarta negra', 'Micarta marrón', 'Micarta blanca',
            'G10 verde', 'G10 naranja',
            'Cocobolo', 'Cocobolo pulido',
            'Estamina roja',
            'Yute negro', 'Yute marrón',
            'Juma azul', 'Juma verde', 'Juma marrón', 'Juma rojo', 'Otro'
        ],
        'Mango': ['Olivo', 'Abedul', 'Ciervo'],
        'Mango inyectado': ['Negro o naranja', 'Inyectado negro/naranja', 'Color negro', 'Color naranja'],
        'Ninguna': ['Sin cachas', 'Hoja suelta']
    };

    // --- Migración de Datos Existentes ---
    const migrateMaterials = () => {
        let changed = false;
        inventory.forEach(ref => {
            const mod = (ref.modelo || '').trim().toUpperCase();
            let inferred = null;

            if (mod.endsWith('-GVC')) inferred = 'G10 verde';
            else if (mod.endsWith('-GV')) inferred = 'G10 verde';
            else if (mod.endsWith('-GC')) inferred = 'Nogal';
            else if (mod.endsWith('-G')) inferred = 'Nogal';
            else if (mod.endsWith('-KP')) inferred = 'Cocobolo pulido';
            else if (mod.endsWith('-KC')) inferred = 'Cocobolo';
            else if (mod.endsWith('-K')) inferred = 'Cocobolo';
            else if (mod.endsWith('-DP')) inferred = 'Abedul pulido';
            else if (mod.endsWith('-D')) inferred = 'Abedul';
            else if (mod.endsWith('-MC')) inferred = 'Micarta negra';
            else if (mod.endsWith('-M')) inferred = 'Micarta negra';
            else if (mod.endsWith('-LC')) inferred = 'Olivo';
            else if (mod.endsWith('-L')) inferred = 'Olivo';
            else if (mod.endsWith('-XC')) inferred = 'Micarta marrón';
            else if (mod.endsWith('-X')) inferred = 'Micarta marrón';
            else if (mod.endsWith('-BC') && ref.tipoArticulo === 'Cuchillo') inferred = 'Micarta negra';
            else if (mod.endsWith('-B') && ref.tipoArticulo === 'Cuchillo') inferred = 'Micarta negra';
            else if (mod.endsWith('-R')) inferred = 'Estamina roja';
            else if (mod.endsWith('-T')) inferred = 'Yute negro';
            else if (mod.endsWith('-Y')) inferred = 'Yute marrón';
            else if (mod.endsWith('-JA')) inferred = 'Juma azul';
            else if (mod.endsWith('-JV')) inferred = 'Juma verde';
            else if (mod.endsWith('-JM')) inferred = 'Juma marrón';
            else if (mod.endsWith('-JR')) inferred = 'Juma rojo';
            else if (mod.endsWith('-J')) inferred = 'G10 naranja';
            else if (mod.endsWith('-NC') && ref.tipoArticulo === 'Cuchillo') inferred = 'Micarta negra';
            else if (mod.endsWith('-N') && ref.tipoArticulo === 'Cuchillo') {
                if (mod.startsWith('115-') || mod.startsWith('291-') || mod.startsWith('299-')) inferred = 'Micarta negra';
                else if (mod.startsWith('177-')) inferred = 'Inyectado negro/naranja';
                else if (mod.startsWith('178-') || mod.startsWith('179-') || mod.startsWith('180-')) inferred = 'Sin cachas';
            }
            else if (mod === '207-H') inferred = 'Hoja suelta';
            else if (mod.endsWith('-H')) inferred = 'Negro o naranja';
            else if (mod.endsWith('-C')) inferred = 'Ciervo';

            if (ref.tipoArticulo === 'Cuchillo') {
                const baseMod = mod.split('-')[0];
                if (fijacionesMap[baseMod] && ref.pasador !== fijacionesMap[baseMod]) {
                    ref.pasador = fijacionesMap[baseMod];
                    changed = true;
                }

                // Acabado de hoja
                let acabado = 'Satinada';
                if (mod.endsWith('-N')) acabado = 'Pavonado negro';
                if (ref.acabadoHoja !== acabado) { ref.acabadoHoja = acabado; changed = true; }

                // Empuñadura
                let emp = 'Cachas';
                if (mod === '207-H') emp = 'Ninguna';
                else if (mod.endsWith('-H')) emp = 'Mango inyectado';
                else if (mod.endsWith('-N')) {
                    if (mod.startsWith('177-')) emp = 'Mango inyectado';
                    if (mod.startsWith('178-') || mod.startsWith('179-') || mod.startsWith('180-')) emp = 'Ninguna';
                }
                if (ref.empunadura !== emp) { ref.empunadura = emp; changed = true; }
            }

            if (inferred && ref.material !== inferred) {
                ref.material = inferred;
                changed = true;
            }
        });
        if (changed) saveInventory();
    };

    const cleanupInventory = () => {
        const toRemove = ['-MC', '-LC', '-XC', '-FC', '-MK'];
        const before = inventory.length;
        inventory = inventory.filter(ref => {
            const mod = (ref.modelo || '').trim().toUpperCase();
            return !toRemove.some(suffix => mod.endsWith(suffix));
        });
        if (inventory.length < before) saveInventory();
    };



    // --- Funciones de Navegación ---
    const showCategories = () => {
        categorySelection.classList.remove('hidden');
        inventoryHeader.classList.add('hidden');
        currentCategory = null;
        viewInventoryBtn.classList.add('active');
    };

    const showInventory = (tipo) => {
        currentCategory = tipo;
        categorySelection.classList.add('hidden');
        inventoryHeader.classList.remove('hidden');
        viewTitle.textContent = `Inventario: ${tipo}s`;
        renderInventory();
    };

    const openModal = () => {
        sidebar.classList.remove('hidden');
        form.reset();
        editingId = null;
        document.getElementById('modal-title').textContent = 'Añadir Referencia';
        submitBtn.textContent = 'Guardar Referencia';
        cuchilloFields.classList.add('hidden');
        materialGroup.classList.add('hidden');
    };

    const closeModal = () => {
        sidebar.classList.add('hidden');
    };

    // --- Gestión de Formulario ---
    tipoArticuloSelect.addEventListener('change', (e) => {
        const tipo = e.target.value;
        submitBtn.disabled = false;
        if (tipo === 'Cuchillo') {
            cuchilloFields.classList.remove('hidden');
        } else {
            cuchilloFields.classList.add('hidden');
        }
    });

    empunaduraSelect.addEventListener('change', (e) => {
        const tipo = e.target.value;
        const opciones = materialesPorEmpunadura[tipo] || [];
        materialSelect.innerHTML = '<option value="" disabled selected>Selecciona material...</option>';
        opciones.forEach(opt => {
            const option = document.createElement('option');
            option.value = opt;
            option.textContent = opt;
            materialSelect.appendChild(option);
        });
        materialGroup.classList.remove('hidden');
    });

    tipoGuardaSelect.addEventListener('change', (e) => {
        const tipo = e.target.value;
        groupStockCrucetas.style.display = (tipo === 'Cruceta') ? 'block' : 'none';
        groupStockVirolas.style.display = (tipo === 'Virola') ? 'block' : 'none';
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const tipo = tipoArticuloSelect.value;
        const newRef = {
            id: editingId || Date.now().toString(),
            tipoArticulo: tipo,
            stockUnidades: document.getElementById('stock-unidades').value,
            modelo: document.getElementById('modelo').value,
            lastUpdate: new Date().toISOString()
        };

        if (tipo === 'Cuchillo' || tipo === 'Navaja') {
            newRef.tipoGuarda = tipoGuardaSelect.value;
            newRef.pasador = document.getElementById('pasador').value;
            newRef.empunadura = empunaduraSelect.value;
            newRef.material = materialSelect.value;
            
            // Stock de componentes
            newRef.stockHojas = document.getElementById('stock-hojas').value;
            newRef.laserHoja = document.getElementById('laser-hojas').value.trim().toUpperCase();
            newRef.stockCrucetas = document.getElementById('stock-crucetas').value;
            newRef.laserCruceta = document.getElementById('laser-crucetas').value.trim().toUpperCase();
            newRef.stockVirolas = document.getElementById('stock-virolas').value;
            newRef.laserVirola = document.getElementById('laser-virolas').value.trim().toUpperCase();
            newRef.stockForros = document.getElementById('stock-forros').value;
            newRef.laserForros = document.getElementById('laser-forros').value.trim().toUpperCase();
            newRef.stockMuelle = document.getElementById('stock-muelle').value;
            newRef.laserMuelle = document.getElementById('laser-muelle').value.trim().toUpperCase();
            newRef.stockBallesta = document.getElementById('stock-ballesta').value;
            newRef.laserBallesta = document.getElementById('laser-ballesta').value.trim().toUpperCase();
            newRef.stockPortaballesta = document.getElementById('stock-portaballesta').value;
            newRef.laserPortaballesta = document.getElementById('laser-portaballesta').value.trim().toUpperCase();
            newRef.stockCachas = document.getElementById('stock-cachas').value;
            newRef.laserCachas = document.getElementById('laser-cachas').value.trim().toUpperCase();
        }

        if (editingId) {
            const index = inventory.findIndex(r => r.id === editingId);
            inventory[index] = { ...inventory[index], ...newRef };
        } else {
            newRef.entryHistory = [{ date: new Date().toISOString(), quantity: parseInt(newRef.stockUnidades) }];
            inventory.push(newRef);
        }

        saveInventory();
        closeModal();
        if (currentCategory) renderInventory();
        else showCategories();
    });

    // --- Renderizado de Inventario ---
    const renderInventory = () => {
        grid.innerHTML = '';
        const filter = searchInput.value.toLowerCase();
        
        let filtered = inventory.filter(ref => {
            const matchesCat = currentCategory ? ref.tipoArticulo === currentCategory : true;
            const matchesSearch = (ref.modelo || '').toLowerCase().includes(filter);
            return matchesCat && matchesSearch;
        });

        // Badge de alertas
        const lowStock = inventory.filter(r => parseInt(r.stockUnidades) <= 15).length;
        if (lowStock > 0) {
            alertsBadge.textContent = lowStock;
            alertsBadge.style.display = 'block';
        } else {
            alertsBadge.style.display = 'none';
        }

        filtered.forEach(ref => {
            const clone = template.content.cloneNode(true);
            
            // Llenar datos básicos
            clone.querySelector('.st-modelo').textContent = ref.modelo || 'S/N';
            clone.querySelector('.st-tipo').textContent = ref.tipoArticulo;
            clone.querySelector('.st-unidades').textContent = `${ref.stockUnidades} UDS.`;
            
            if (parseInt(ref.stockUnidades) <= 15) {
                clone.querySelector('.st-unidades').classList.add('low');
            }

            clone.querySelector('.st-pasador').textContent = ref.pasador || '-';
            clone.querySelector('.st-empunadura').textContent = ref.empunadura || '-';
            clone.querySelector('.st-material').textContent = ref.material || '-';
            clone.querySelector('.st-guarda').textContent = ref.tipoGuarda || 'Ninguna';
            
            if (ref.acabadoHoja) {
                const acabadoRow = clone.querySelector('.spec-hoja-row');
                if (acabadoRow) {
                    acabadoRow.style.display = 'flex';
                    clone.querySelector('.st-acabado').textContent = ref.acabadoHoja;
                }
            }

            clone.querySelector('.st-hojas').textContent = ref.stockHojas || '0';
            clone.querySelector('.st-crucetas').textContent = ref.stockCrucetas || '0';
            clone.querySelector('.st-virolas').textContent = ref.stockVirolas || '0';
            clone.querySelector('.st-cachas').textContent = ref.stockCachas || '0';
            
            // Mostrar/ocultar columnas de la tabla según la guarda
            if (ref.tipoGuarda === 'Cruceta') {
                clone.querySelectorAll('.col-virolas').forEach(el => el.style.display = 'none');
            } else if (ref.tipoGuarda === 'Virola') {
                clone.querySelectorAll('.col-crucetas').forEach(el => el.style.display = 'none');
            } else if (ref.tipoGuarda === 'Ninguna' || !ref.tipoGuarda) {
                clone.querySelectorAll('.col-crucetas, .col-virolas').forEach(el => el.style.display = 'none');
                clone.querySelector('.spec-guarda-row').style.display = 'none';
            }

            // Event Listeners de los Iconos
            clone.querySelector('.delete-btn').addEventListener('click', () => {
                if (confirm('¿Eliminar esta referencia?')) {
                    inventory = inventory.filter(r => r.id !== ref.id);
                    saveInventory();
                    renderInventory();
                }
            });

            clone.querySelector('.edit-btn').addEventListener('click', () => {
                editingId = ref.id;
                document.getElementById('modal-title').textContent = 'Editar Referencia';
                submitBtn.textContent = 'Actualizar Cambios';
                tipoArticuloSelect.value = ref.tipoArticulo;
                document.getElementById('stock-unidades').value = ref.stockUnidades;
                document.getElementById('modelo').value = ref.modelo || '';
                
                if (ref.tipoArticulo === 'Cuchillo' || ref.tipoArticulo === 'Navaja') {
                    cuchilloFields.classList.remove('hidden');
                    tipoGuardaSelect.value = ref.tipoGuarda || 'Ninguna';
                    document.getElementById('pasador').value = ref.pasador || 'Ninguno';
                    empunaduraSelect.value = ref.empunadura || 'Cachas';
                    empunaduraSelect.dispatchEvent(new Event('change'));
                    materialSelect.value = ref.material || '';
                    
                    // Rellenar stocks y láser
                    document.getElementById('stock-hojas').value = ref.stockHojas || 0;
                    document.getElementById('laser-hojas').value = ref.laserHoja || '';
                    document.getElementById('stock-crucetas').value = ref.stockCrucetas || 0;
                    document.getElementById('laser-crucetas').value = ref.laserCruceta || '';
                    document.getElementById('stock-virolas').value = ref.stockVirolas || 0;
                    document.getElementById('laser-virolas').value = ref.laserVirola || '';
                    document.getElementById('stock-forros').value = ref.stockForros || 0;
                    document.getElementById('laser-forros').value = ref.laserForros || '';
                    document.getElementById('stock-muelle').value = ref.stockMuelle || 0;
                    document.getElementById('laser-muelle').value = ref.laserMuelle || '';
                    document.getElementById('stock-ballesta').value = ref.stockBallesta || 0;
                    document.getElementById('laser-ballesta').value = ref.laserBallesta || '';
                    document.getElementById('stock-portaballesta').value = ref.stockPortaballesta || 0;
                    document.getElementById('laser-portaballesta').value = ref.laserPortaballesta || '';
                    document.getElementById('stock-cachas').value = ref.stockCachas || 0;
                    document.getElementById('laser-cachas').value = ref.laserCachas || '';
                    
                    tipoGuardaSelect.dispatchEvent(new Event('change'));
                }
                submitBtn.disabled = false;
                sidebar.classList.remove('hidden');
            });

            clone.querySelector('.stats-btn').addEventListener('click', () => {
                renderRefStats(ref);
            });

            clone.querySelector('.add-stock-btn').addEventListener('click', () => {
                const addStr = prompt('¿Cuántas unidades has fabricado y deseas añadir al stock?', '10');
                const add = parseInt(addStr);
                if (add && !isNaN(add)) {
                    // 1. Actualizar stock del producto terminado
                    ref.stockUnidades = (parseInt(ref.stockUnidades || 0) + add).toString();
                    if (!ref.entryHistory) ref.entryHistory = [];
                    ref.entryHistory.push({ date: new Date().toISOString(), quantity: add });
                    ref.lastUpdate = new Date().toISOString();

                    // 2. Lógica de Producción: Descontar componentes solo si tienen Referencia Láser
                    const isNavaja = ref.tipoArticulo === 'Navaja';
                    const modelo = (ref.modelo || '');
                    
                    // Definir multiplicadores (BOM)
                    const bom = [
                        { key: 'stockHojas', laser: ref.laserHoja, mult: 1 },
                        { key: 'stockCachas', laser: ref.laserCachas, mult: 2 }
                    ];

                    if (isNavaja) {
                        bom.push({ key: 'stockForros', laser: ref.laserForros, mult: 2 });
                        bom.push({ key: 'stockMuelle', laser: ref.laserMuelle, mult: 1 });
                        if (modelo.startsWith('300')) {
                            bom.push({ key: 'stockBallesta', laser: ref.laserBallesta, mult: 1 });
                            bom.push({ key: 'stockPortaballesta', laser: ref.laserPortaballesta, mult: 1 });
                        }
                    } else {
                        // Cuchillos
                        if (ref.tipoGuarda === 'Cruceta') bom.push({ key: 'stockCrucetas', laser: ref.laserCruceta, mult: 1 });
                        if (ref.tipoGuarda === 'Virola') bom.push({ key: 'stockVirolas', laser: ref.laserVirola, mult: 1 });
                    }

                    // Aplicar descuento
                    bom.forEach(item => {
                        if (item.laser && item.laser.trim() !== "") {
                            const currentStock = parseInt(ref[item.key] || 0);
                            ref[item.key] = Math.max(0, currentStock - (add * item.mult)).toString();
                        }
                    });

                    saveInventory(); 
                    renderInventory();
                    alert(`Stock actualizado. Se han descontado los componentes correspondientes de la fornitura.`);
                }
            });

            clone.querySelector('.info-btn').addEventListener('click', () => {
                alert(`Referencia: ${ref.modelo}\nÚltima actualización: ${new Date(ref.lastUpdate || ref.createdAt || Date.now()).toLocaleString()}`);
            });

            const cardElement = clone.querySelector('.knife-card');
            cardElement.addEventListener('click', (e) => {
                if (e.target.closest('.header-icons') || e.target.closest('button')) {
                    return;
                }
                cardDetailContent.innerHTML = '';
                const fullCard = cardElement.cloneNode(true);
                fullCard.classList.add('full-card-view');
                cardDetailContent.appendChild(fullCard);
                cardDetailModal.classList.remove('hidden');
            });

            grid.appendChild(clone);
        });
        
        updateCount();
    };

    // --- Estadísticas y Simulación ---
    let currentChart = null;
    let currentRefForStats = null;

    const renderRefStats = (ref, period = document.getElementById('ref-stats-period').value) => {
        currentRefForStats = ref;
        document.getElementById('ref-stats-title').textContent = `Estadísticas: ${ref.modelo}`;
        
        const now = new Date();
        const sales = (ref.salesHistory || []).filter(s => {
            const date = new Date(s.date);
            if (period === 'diario') {
                const limit = new Date(now);
                limit.setDate(now.getDate() - 7);
                return date >= limit;
            } else if (period === 'semanal') {
                const limit = new Date(now);
                limit.setDate(now.getDate() - 30);
                return date >= limit;
            } else if (period === 'mensual') {
                return date.getFullYear() === now.getFullYear();
            }
            return true;
        });

        const groupedData = {};
        
        sales.forEach(s => {
            const date = new Date(s.date);
            let sortKey = 0;
            let label = '';
            
            if (period === 'diario') {
                sortKey = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
                label = date.toLocaleDateString();
            } else if (period === 'semanal') {
                const day = date.getDay() || 7;
                const monday = new Date(date);
                monday.setDate(date.getDate() - day + 1);
                monday.setHours(0,0,0,0);
                sortKey = monday.getTime();
                label = 'Semana ' + monday.toLocaleDateString();
            } else if (period === 'mensual') {
                sortKey = new Date(date.getFullYear(), date.getMonth(), 1).getTime();
                label = date.toLocaleString('default', { month: 'short', year: 'numeric' });
            } else if (period === 'anual') {
                sortKey = new Date(date.getFullYear(), 0, 1).getTime();
                label = date.getFullYear().toString();
            }

            if (!groupedData[sortKey]) {
                groupedData[sortKey] = { label, total: 0 };
            }
            groupedData[sortKey].total += s.quantity;
        });

        const sortedKeys = Object.keys(groupedData).map(Number).sort((a, b) => a - b);
        const labels = sortedKeys.map(k => groupedData[k].label);
        const data = sortedKeys.map(k => groupedData[k].total);

        if (currentChart) {
            currentChart.destroy();
        }

        const ctx = document.getElementById('salesChart').getContext('2d');
        currentChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Unidades Vendidas',
                    data: data,
                    backgroundColor: '#217346',
                    borderColor: '#1e623c',
                    borderWidth: 1,
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { stepSize: 1 }
                    }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });

        refStatsModal.classList.remove('hidden');
    };

    document.getElementById('ref-stats-period').addEventListener('change', (e) => {
        if (currentRefForStats) {
            renderRefStats(currentRefForStats, e.target.value);
        }
    });

    const renderGlobalStats = () => {
        let totalSales = 0;
        inventory.forEach(r => {
            (r.salesHistory || []).forEach(s => totalSales += s.quantity);
        });
        globalStatsContent.innerHTML = `<h3>Balance General</h3><p>Total de ventas registradas: <strong>${totalSales} unidades</strong></p>`;
        globalStatsModal.classList.remove('hidden');
    };

    let saveInventory = () => {
        inventory.sort((a, b) => {
            const modA = a.modelo || '';
            const modB = b.modelo || '';
            return modA.localeCompare(modB, undefined, { numeric: true, sensitivity: 'base' });
        });

        // --- Sincronización de Stock Global por Referencia Láser ---
        const componentStockMap = {};
        const sortedByUpdate = [...inventory].sort((a, b) => new Date(a.lastUpdate || 0) - new Date(b.lastUpdate || 0));

        sortedByUpdate.forEach(ref => {
            const mappings = [
                { laser: ref.laserHoja, stock: ref.stockHojas },
                { laser: ref.laserCruceta, stock: ref.stockCrucetas },
                { laser: ref.laserVirola, stock: ref.stockVirolas },
                { laser: ref.laserForros, stock: ref.stockForros },
                { laser: ref.laserMuelle, stock: ref.stockMuelle },
                { laser: ref.laserBallesta, stock: ref.stockBallesta },
                { laser: ref.laserPortaballesta, stock: ref.stockPortaballesta },
                { laser: ref.laserCachas, stock: ref.stockCachas }
            ];
            mappings.forEach(m => {
                if (m.laser && m.laser.trim() !== "") {
                    componentStockMap[m.laser.trim().toUpperCase()] = m.stock || "0";
                }
            });
        });

        inventory.forEach(ref => {
            if (ref.laserHoja && componentStockMap[ref.laserHoja.toUpperCase()]) ref.stockHojas = componentStockMap[ref.laserHoja.toUpperCase()];
            if (ref.laserCruceta && componentStockMap[ref.laserCruceta.toUpperCase()]) ref.stockCrucetas = componentStockMap[ref.laserCruceta.toUpperCase()];
            if (ref.laserVirola && componentStockMap[ref.laserVirola.toUpperCase()]) ref.stockVirolas = componentStockMap[ref.laserVirola.toUpperCase()];
            if (ref.laserForros && componentStockMap[ref.laserForros.toUpperCase()]) ref.stockForros = componentStockMap[ref.laserForros.toUpperCase()];
            if (ref.laserMuelle && componentStockMap[ref.laserMuelle.toUpperCase()]) ref.stockMuelle = componentStockMap[ref.laserMuelle.toUpperCase()];
            if (ref.laserBallesta && componentStockMap[ref.laserBallesta.toUpperCase()]) ref.stockBallesta = componentStockMap[ref.laserBallesta.toUpperCase()];
            if (ref.laserPortaballesta && componentStockMap[ref.laserPortaballesta.toUpperCase()]) ref.stockPortaballesta = componentStockMap[ref.laserPortaballesta.toUpperCase()];
            if (ref.laserCachas && componentStockMap[ref.laserCachas.toUpperCase()]) ref.stockCachas = componentStockMap[ref.laserCachas.toUpperCase()];
        });

        localStorage.setItem(STORAGE_KEY, JSON.stringify(inventory));
        updateCount();
        if (typeof updateFornituraBadge === 'function') updateFornituraBadge();
    };

    const updateCount = () => {
        totalCount.textContent = `${inventory.length} referencias`;
    };

    // --- Event Listeners Globales ---
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const openModals = document.querySelectorAll('.modal-overlay:not(.hidden)');
            if (openModals.length > 0) {
                openModals.forEach(m => m.classList.add('hidden'));
            } else if (currentCategory !== null) {
                showCategories();
            } else {
                if (confirm('¿Quiere salir del programa?')) {
                    window.close();
                }
            }
        }
    });

    openSidebarBtn.addEventListener('click', openModal);
    closeSidebarBtn.addEventListener('click', closeModal);
    viewInventoryBtn.addEventListener('click', showCategories);
    closeCardDetailBtn.addEventListener('click', () => cardDetailModal.classList.add('hidden'));
    
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => showInventory(btn.dataset.tipo));
    });

    searchInput.addEventListener('input', renderInventory);
    document.getElementById('modelo').addEventListener('input', updateMaterialFromModel);

    openSalesBtn.addEventListener('click', () => {
        referenciasList.innerHTML = '';
        inventory.forEach(r => {
            const opt = document.createElement('option');
            opt.value = r.modelo;
            referenciasList.appendChild(opt);
        });
        salesModal.classList.remove('hidden');
    });

    closeSalesBtn.addEventListener('click', () => salesModal.classList.add('hidden'));

    salesForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const mod = document.getElementById('sales-modelo').value;
        const q = parseInt(document.getElementById('sales-unidades').value);
        const ref = inventory.find(r => r.modelo === mod);
        if (ref) {
            if (parseInt(ref.stockUnidades) >= q) {
                ref.stockUnidades = (parseInt(ref.stockUnidades) - q).toString();
                if (!ref.salesHistory) ref.salesHistory = [];
                ref.salesHistory.push({ date: new Date().toISOString(), quantity: q });
                saveInventory();
                salesModal.classList.add('hidden');
                if (currentCategory) renderInventory();
            } else {
                alert('No hay suficiente stock.');
            }
        } else {
            alert('Referencia no encontrada.');
        }
    });

    // --- Asistente de Fijaciones Nuevo ---
    const fijacionesBtn = document.getElementById('fijaciones-btn');
    const fijacionesModal = document.getElementById('fijaciones-modal');
    const closeFijacionesBtn = document.getElementById('close-fijaciones');
    const fijacionesRefTitle = document.getElementById('fijaciones-ref-title');
    const fijacionesProgress = document.getElementById('fijaciones-progress');
    const fijacionesNextBtn = document.getElementById('fijaciones-next-btn');
    const fijacionesPrevBtn = document.getElementById('fijaciones-prev-btn');
    const fijacionesToggles = document.querySelectorAll('.btn-toggle');

    let wizardIndex = 0;
    let wizardReferences = [];
    let wizardSelections = { guarda: null, pasador: null, empunadura: null, cacha: null };

    fijacionesBtn.addEventListener('click', () => {
        wizardReferences = inventory.filter(r => r.tipoArticulo === 'Cuchillo');
        if (wizardReferences.length === 0) {
            alert('No hay cuchillos en el inventario para configurar.');
            return;
        }
        wizardIndex = parseInt(localStorage.getItem('fijaciones_wizard_index') || '0');
        if (wizardIndex >= wizardReferences.length) {
            wizardIndex = 0; // Si el inventario cambió o se completó, empieza de cero
        }
        loadWizardReference();
        fijacionesModal.classList.remove('hidden');
    });

    closeFijacionesBtn.addEventListener('click', () => fijacionesModal.classList.add('hidden'));

    fijacionesToggles.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const group = e.target.getAttribute('data-group');
            const val = e.target.getAttribute('data-val');
            
            document.querySelectorAll(`.btn-toggle[data-group="${group}"]`).forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            wizardSelections[group] = val;
            
            if (wizardSelections.guarda && wizardSelections.pasador && wizardSelections.empunadura && wizardSelections.cacha) {
                fijacionesNextBtn.disabled = false;
            }
        });
    });

    const loadWizardReference = () => {
        if (wizardIndex >= wizardReferences.length) {
            alert('¡Asistente completado! Se han configurado todos los cuchillos.');
            fijacionesModal.classList.add('hidden');
            localStorage.setItem('fijaciones_wizard_index', '0'); // Reinicia progreso al completar
            if (typeof currentCategory !== 'undefined' && currentCategory) renderInventory();
            return;
        }

        const currentRef = wizardReferences[wizardIndex];
        fijacionesRefTitle.textContent = `Fijaciones: ${currentRef.modelo}`;
        fijacionesProgress.textContent = `Cuchillo ${wizardIndex + 1} de ${wizardReferences.length}`;
        
        wizardSelections = { guarda: null, pasador: null, empunadura: null, cacha: null };
        fijacionesNextBtn.disabled = true;
        fijacionesPrevBtn.disabled = (wizardIndex === 0);
        fijacionesToggles.forEach(b => b.classList.remove('active'));

        // Lógica Inteligente de Auto-Relleno
        let autoGuarda = currentRef.tipoGuarda;
        let autoPasador = currentRef.pasador;
        let autoEmpunadura = currentRef.empunadura;
        let autoCacha = currentRef.material;

        // Si faltan datos base, buscamos otro modelo de la misma familia (ej: todos los 106)
        if (!autoGuarda || !autoPasador || !autoEmpunadura) {
            const baseModel = (currentRef.modelo || '').split('-')[0].trim();
            const similarRef = inventory.find(r => 
                r.tipoArticulo === 'Cuchillo' &&
                (r.modelo || '').split('-')[0].trim() === baseModel && 
                (r.tipoGuarda || r.empunadura || r.pasador) &&
                r.id !== currentRef.id
            );
            
            if (similarRef) {
                if (!autoGuarda) autoGuarda = similarRef.tipoGuarda;
                if (!autoPasador) autoPasador = similarRef.pasador;
                if (!autoEmpunadura) autoEmpunadura = similarRef.empunadura;
            }
        }

        // Aplicamos clics simulados a los botones para rellenar visualmente y activar el estado
        if (autoGuarda) {
            const btn = document.querySelector(`.btn-toggle[data-group="guarda"][data-val="${autoGuarda}"]`);
            if (btn) btn.click();
        }
        if (autoPasador) {
            const btn = document.querySelector(`.btn-toggle[data-group="pasador"][data-val="${autoPasador}"]`);
            if (btn) btn.click();
        }
        if (autoEmpunadura) {
            const btn = document.querySelector(`.btn-toggle[data-group="empunadura"][data-val="${autoEmpunadura}"]`);
            if (btn) btn.click();
        }
        if (autoCacha) {
            const btn = document.querySelector(`.btn-toggle[data-group="cacha"][data-val="${autoCacha}"]`);
            if (btn) btn.click();
        }
    };

    fijacionesNextBtn.addEventListener('click', () => {
        const currentRef = wizardReferences[wizardIndex];
        currentRef.tipoGuarda = wizardSelections.guarda;
        currentRef.pasador = wizardSelections.pasador;
        currentRef.empunadura = wizardSelections.empunadura;
        currentRef.material = wizardSelections.cacha;
        
        saveInventory();
        wizardIndex++;
        localStorage.setItem('fijaciones_wizard_index', wizardIndex.toString());
        loadWizardReference();
    });

    fijacionesPrevBtn.addEventListener('click', () => {
        if (wizardIndex > 0) {
            wizardIndex--;
            localStorage.setItem('fijaciones_wizard_index', wizardIndex.toString());
            loadWizardReference();
        }
    });

    alertsBtn.addEventListener('click', () => {
        const low = inventory.filter(r => parseInt(r.stockUnidades) <= 15);
        if (low.length === 0) {
            alertsContent.innerHTML = '<p>No hay alertas de stock bajo.</p>';
        } else {
            alertsContent.innerHTML = low.map(r => {
                const prevOrder = r.ultimoPedido || 'NADA';
                let optionsHtml = '';
                if (r.tipoArticulo === 'Cuchillo') {
                    const opts = ['NADA', '30 unidades', '50 unidades', '100 unidades', 'TODO'];
                    optionsHtml = opts.map(o => `<option value="${o}" ${prevOrder === o ? 'selected' : ''}>${o}</option>`).join('');
                } else {
                    const opts = ['NADA', '50 unidades', '100 unidades', '150 unidades', '200 unidades', 'TODO'];
                    optionsHtml = opts.map(o => `<option value="${o}" ${prevOrder === o ? 'selected' : ''}>${o}</option>`).join('');
                }
                
                return `
                    <div class="alert-item order-item" data-modelo="${r.modelo}" style="display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: 0.5rem; padding-bottom: 0.5rem; border-bottom: 1px solid var(--border-light);">
                        <div style="display: flex; align-items: center; gap: 0.5rem;">
                            <span><strong>${r.modelo}</strong> (Stock: ${r.stockUnidades})</span>
                        </div>
                        <select class="order-select" style="padding: 0.25rem; border-radius: 4px; border: 1px solid var(--border-color);">
                            ${optionsHtml}
                        </select>
                    </div>
                `;
            }).join('');
        }
        alertsModal.classList.remove('hidden');
    });

    generateOrderPdfBtn.addEventListener('click', () => {
        const items = document.querySelectorAll('.order-item');
        let orderHtml = `
            <html>
            <head>
                <title>Pedido a Fábrica - CUDEMAN</title>
                <style>
                    body { font-family: 'Segoe UI', sans-serif; padding: 2rem; color: #333; }
                    h1 { color: #217346; border-bottom: 2px solid #217346; padding-bottom: 0.5rem; }
                    table { width: 100%; border-collapse: collapse; margin-top: 2rem; }
                    th, td { padding: 10px; border: 1px solid #ddd; text-align: left; }
                    th { background-color: #f4f4f4; }
                </style>
            </head>
            <body>
                <h1>Pedido a Fábrica - CUDEMAN</h1>
                <p><strong>Fecha:</strong> ${new Date().toLocaleDateString()}</p>
                <table>
                    <thead>
                        <tr>
                            <th>Modelo</th>
                            <th>Cantidad a Pedir</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        let hasItems = false;
        items.forEach(item => {
            const quantity = item.querySelector('.order-select').value;
            const modelo = item.getAttribute('data-modelo');
            const ref = inventory.find(r => r.modelo === modelo);
            
            if (ref) {
                ref.ultimoPedido = (quantity !== 'NADA') ? quantity : 'NADA';
            }

            if (quantity !== 'NADA') {
                hasItems = true;
                orderHtml += `
                    <tr>
                        <td><strong>${modelo}</strong></td>
                        <td>${quantity}</td>
                    </tr>
                `;
            }
        });
        
        saveInventory();
        
        orderHtml += `
                    </tbody>
                </table>
            </body>
            </html>
        `;
        
        if (!hasItems) {
            alert('No has seleccionado ningún artículo válido para pedir (elige una cantidad distinta a NADA).');
            return;
        }

        const printWindow = window.open('', '_blank');
        printWindow.document.write(orderHtml);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
        }, 500);
    });

    saveOrderBtn.addEventListener('click', () => {
        const items = document.querySelectorAll('.order-item');
        const orderItems = [];
        
        items.forEach(item => {
            const quantity = item.querySelector('.order-select').value;
            const modelo = item.getAttribute('data-modelo');
            
            if (quantity !== 'NADA') {
                orderItems.push({ modelo, quantity });
                const ref = inventory.find(r => r.modelo === modelo);
                if (ref) ref.ultimoPedido = quantity;
            } else {
                const ref = inventory.find(r => r.modelo === modelo);
                if (ref) ref.ultimoPedido = 'NADA';
            }
        });
        
        if (orderItems.length === 0) {
            alert('No hay referencias con cantidad distinta a NADA para guardar.');
            return;
        }
        
        const history = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
        history.push({
            date: new Date().toISOString(),
            items: orderItems
        });
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(history));
        saveInventory();
        alert('Pedido guardado correctamente en el historial.');
    });

    loadOrdersBtn.addEventListener('click', () => {
        const history = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
        if (history.length === 0) {
            ordersHistoryContent.innerHTML = '<p>No hay pedidos guardados en el historial.</p>';
        } else {
            history.sort((a, b) => new Date(b.date) - new Date(a.date));
            ordersHistoryContent.innerHTML = history.map(order => {
                const dateStr = new Date(order.date).toLocaleString();
                const itemsHtml = order.items.map(i => `<li style="margin-bottom: 0.25rem;"><strong>${i.modelo}</strong>: ${i.quantity}</li>`).join('');
                return `
                    <div style="border: 1px solid var(--border-light); padding: 1rem; border-radius: 6px; margin-bottom: 1rem; background: var(--bg-card);">
                        <h3 style="margin-bottom: 0.5rem; color: var(--accent-blue); font-size: 1.1rem;">Pedido del ${dateStr}</h3>
                        <ul style="list-style-position: inside; color: var(--text-main);">${itemsHtml}</ul>
                    </div>
                `;
            }).join('');
        }
        ordersHistoryModal.classList.remove('hidden');
    });

    closeOrdersHistoryBtn.addEventListener('click', () => ordersHistoryModal.classList.add('hidden'));

    closeAlertsBtn.addEventListener('click', () => alertsModal.classList.add('hidden'));
    globalStatsBtn.addEventListener('click', renderGlobalStats);
    closeGlobalStatsBtn.addEventListener('click', () => globalStatsModal.classList.add('hidden'));
    closeRefStatsBtn.addEventListener('click', () => refStatsModal.classList.add('hidden'));

    simulate2025Btn.addEventListener('click', () => {
        if (confirm('¿Simular stock aleatorio?')) {
            inventory.forEach(r => {
                r.stockUnidades = Math.floor(Math.random() * 100).toString();
                if (r.tipoArticulo === 'Cuchillo') {
                    r.stockHojas = Math.floor(Math.random() * 20);
                    r.stockCachas = Math.floor(Math.random() * 20);
                }
            });
            saveInventory();
            if (currentCategory) renderInventory();
        }
    });

    recoverCatalogBtn.addEventListener('click', () => {
        if (typeof CUDEMAN_CATALOG !== 'undefined') {
            CUDEMAN_CATALOG.forEach(item => {
                if (!inventory.some(r => r.modelo === item.reference)) {
                    inventory.push({
                        id: Date.now().toString() + Math.random(),
                        tipoArticulo: item.tipo,
                        modelo: item.reference,
                        stockUnidades: "0",
                        stockHojas: "0", stockCrucetas: "0", stockVirolas: "0", stockCachas: "0"
                    });
                }
            });
            saveInventory();
            alert('Catálogo recuperado.');
            if (currentCategory) renderInventory();
        }
    });

    exportDataBtn.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(inventory)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'backup_inventario.json';
        a.click();
    });

    importDataFile.addEventListener('change', (e) => {
        const reader = new FileReader();
        reader.onload = (ev) => {
            inventory = JSON.parse(ev.target.result);
            saveInventory();
            showCategories();
        };
        reader.readAsText(e.target.files[0]);
    });

    // --- Sistema de Fornitura y Alertas ---
    const updateFornituraBadge = () => {
        const uniqueAlerts = new Set();
        inventory.forEach(ref => {
            const comps = [
                { stock: ref.stockHojas, laser: ref.laserHoja },
                { stock: ref.stockCrucetas, laser: ref.laserCruceta },
                { stock: ref.stockVirolas, laser: ref.laserVirola },
                { stock: ref.stockForros, laser: ref.laserForros },
                { stock: ref.stockMuelle, laser: ref.laserMuelle },
                { stock: ref.stockBallesta, laser: ref.laserBallesta },
                { stock: ref.stockPortaballesta, laser: ref.laserPortaballesta },
                { stock: ref.stockCachas, laser: ref.laserCachas }
            ];
            comps.forEach(c => {
                if (c.laser && c.laser.trim() !== "") {
                    const cleanStock = String(c.stock || "0").trim();
                    const stockVal = cleanStock === "" ? 0 : parseInt(cleanStock);
                    if (!isNaN(stockVal) && stockVal < 100) {
                        uniqueAlerts.add(c.laser.trim().toUpperCase());
                    }
                }
            });
        });
        const count = uniqueAlerts.size;
        const badge = document.getElementById("fornitura-badge");
        if (badge) {
            badge.textContent = count;
            badge.style.display = count > 0 ? "block" : "none";
        }
    };

    const renderFornituraAlerts = () => {
        const content = document.getElementById("fornitura-content");
        if (!content) return;
        content.innerHTML = "";
        const alertMap = new Map();
        inventory.forEach(ref => {
            const comps = [
                { id: "hojas", stock: ref.stockHojas, laser: ref.laserHoja, name: "Hojas" },
                { id: "forros", stock: ref.stockForros, laser: ref.laserForros, name: "Forros" },
                { id: "muelle", stock: ref.stockMuelle, laser: ref.laserMuelle, name: "Muelle" },
                { id: "cachas", stock: ref.stockCachas, laser: ref.laserCachas, name: "Cachas" }
            ];
            comps.forEach(c => {
                if (c.laser && c.laser.trim() !== "") {
                    const stockVal = parseInt(String(c.stock || 0).trim());
                    if (stockVal < 100) {
                        const laserKey = c.laser.trim().toUpperCase();
                        if (!alertMap.has(laserKey)) alertMap.set(laserKey, { name: c.name, stock: stockVal, models: new Set() });
                        alertMap.get(laserKey).models.add(ref.modelo.split("-")[0]);
                    }
                }
            });
        });
        alertMap.forEach((data, laser) => {
            const div = document.createElement("div");
            div.className = "alert-item";
            div.style.padding = "1rem";
            div.style.borderBottom = "1px solid #333";
            div.innerHTML = `<div><strong>${laser}</strong> (${data.name}) - <span style="color:#ef4444">Stock: ${data.stock}</span></div><div style="font-size:0.8rem; color:#94a3b8">Modelos: ${Array.from(data.models).join(", ")}</div>`;
            content.appendChild(div);
        });
    };

    // --- Auditoría 408/409 ---
    const auditFamilies = () => {
        let changed = false;
        const families = { "408": ["408", "409"], "409": ["408", "409"] };
        inventory.forEach(ref => {
            const base = (ref.modelo || "").substring(0, 3);
            if (families[base]) {
                const siblings = inventory.filter(r => families[base].some(m => (r.modelo || "").startsWith(m)) && r.id !== ref.id);
                siblings.forEach(sib => {
                    if (ref.laserHoja && !sib.laserHoja) { sib.laserHoja = ref.laserHoja; changed = true; }
                });
            }
        });
        if (changed) saveInventory();
    };

    // Listeners Fornitura
    document.getElementById("fornitura-btn")?.addEventListener("click", () => {
        renderFornituraAlerts();
        document.getElementById("fornitura-modal")?.classList.remove("hidden");
    });
    document.getElementById("close-fornitura")?.addEventListener("click", () => {
        document.getElementById("fornitura-modal")?.classList.add("hidden");
    });
    document.getElementById("reset-fornitura-btn")?.addEventListener("click", () => {
        if (confirm("¿Poner el stock de TODAS las piezas con láser a 200 unidades?")) {
            inventory.forEach(ref => {
                if (ref.laserHoja) ref.stockHojas = "200";
                if (ref.laserForros) ref.stockForros = "200";
                if (ref.laserMuelle) ref.stockMuelle = "200";
                if (ref.laserCachas) ref.stockCachas = "200";
                ref.lastUpdate = new Date().toISOString();
            });
            saveInventory();
            renderInventory();
        }
    });

    // Iniciar
    cleanupInventory();
    migrateMaterials();
    showCategories();
    updateCount();
    updateFornituraBadge();
    setTimeout(auditFamilies, 1000);
});
