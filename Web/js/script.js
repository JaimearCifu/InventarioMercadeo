// 1. BASE DE DATOS SIMULADA (Arreglos)

// Inventario inicial de materiales individuales
let inventory = [
    { id: 'm1', name: 'Casco FORSA Amarillo', stock: 50, minStock: 10, cost: 15 },
    { id: 'm2', name: 'Camiseta FORSA Azul', stock: 100, minStock: 20, cost: 12 },
    { id: 'm3', name: 'Manual de Identidad Impreso', stock: 30, minStock: 5, cost: 8 },
    { id: 'm4', name: 'Libreta FORSA', stock: 200, minStock: 50, cost: 5 },
    { id: 'm5', name: 'Esfero FORSA', stock: 500, minStock: 100, cost: 1 }
];

// Definición de Combos (Kits)
const combos = [
    { 
        id: 'c1', 
        name: 'Kit de Obra Básico', 
        materials: [
            { id: 'm1', qty: 1 }, // 1 Casco
            { id: 'm2', qty: 2 }  // 2 Camisetas
        ] 
    },
    { 
        id: 'c2', 
        name: 'Kit Ejecutivo Mercadeo', 
        materials: [
            { id: 'm3', qty: 1 }, // 1 Manual
            { id: 'm4', qty: 1 }, // 1 Libreta
            { id: 'm5', qty: 3 }  // 3 Esferos
        ] 
    }
];

// Historial de despachos
let dispatchHistory = [];


// 2. FUNCIONES DE INTERFAZ (DOM)

// Llenar selectores (dropdowns) en los formularios
function populateSelects() {
    const inSelect = document.getElementById('in-item');
    const outSelect = document.getElementById('out-item');
    
    inSelect.innerHTML = '';
    outSelect.innerHTML = '';

    // Llenar ingresos (solo se ingresa material individual)
    inventory.forEach(item => {
        let option = document.createElement('option');
        option.value = item.id;
        option.textContent = item.name;
        inSelect.appendChild(option);
    });

    // Llenar despachos (se pueden enviar materiales o combos)
    let optgroupMat = document.createElement('optgroup');
    optgroupMat.label = "Materiales Individuales";
    inventory.forEach(item => {
        let option = document.createElement('option');
        option.value = item.id;
        option.textContent = item.name;
        optgroupMat.appendChild(option);
    });
    outSelect.appendChild(optgroupMat);

    let optgroupCombo = document.createElement('optgroup');
    optgroupCombo.label = "Kits / Combos";
    combos.forEach(combo => {
        let option = document.createElement('option');
        option.value = combo.id;
        option.textContent = combo.name;
        optgroupCombo.appendChild(option);
    });
    outSelect.appendChild(optgroupCombo);
}

// Renderizar la tabla de inventario actual
function renderInventoryTable() {
    const tbody = document.getElementById('inventory-body');
    tbody.innerHTML = '';

    inventory.forEach(item => {
        let status = item.stock <= item.minStock ? '<span class="status-low">Bajo Stock</span>' : '<span class="status-ok">Óptimo</span>';
        
        let row = `
            <tr>
                <td><strong>${item.name}</strong></td>
                <td>Unidad</td>
                <td>${item.stock}</td>
                <td>${item.minStock}</td>
                <td>${status}</td>
                <td>$${item.cost} USD</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });

    // También mostramos qué compone cada combo de manera informativa
    combos.forEach(combo => {
        let maxPosible = calculateMaxCombo(combo);
        let row = `
            <tr>
                <td><strong>${combo.name}</strong></td>
                <td>Combo / Kit</td>
                <td>${maxPosible} (Armables)</td>
                <td>N/A</td>
                <td>-</td>
                <td>N/A</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// Renderizar historial de envíos
function renderHistoryTable() {
    const tbody = document.getElementById('history-body');
    tbody.innerHTML = '';

    dispatchHistory.forEach(record => {
        let row = `
            <tr>
                <td>${record.date}</td>
                <td>${record.itemName}</td>
                <td>${record.qty}</td>
                <td>${record.rep}</td>
                <td>${record.country}</td>
                <td>$${record.totalCost} USD</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}


// 3. LÓGICA DE NEGOCIO

// Calcula cuántos combos se pueden armar con el stock actual
function calculateMaxCombo(combo) {
    let max = Infinity;
    combo.materials.forEach(req => {
        let item = inventory.find(i => i.id === req.id);
        let possible = Math.floor(item.stock / req.qty);
        if (possible < max) max = possible;
    });
    return max;
}

// Manejar ingreso de nuevo material
document.getElementById('form-in').addEventListener('submit', function(e) {
    e.preventDefault();
    const itemId = document.getElementById('in-item').value;
    const qty = parseInt(document.getElementById('in-qty').value);

    let item = inventory.find(i => i.id === itemId);
    item.stock += qty;

    alert(`Se agregaron ${qty} unidades de ${item.name} al stock.`);
    this.reset();
    renderInventoryTable();
});

// Manejar despacho de material o combo
document.getElementById('form-out').addEventListener('submit', function(e) {
    e.preventDefault();
    const itemId = document.getElementById('out-item').value;
    const qty = parseInt(document.getElementById('out-qty').value);
    const rep = document.getElementById('out-rep').value;
    const country = document.getElementById('out-country').value;

    let totalCost = 0;
    let itemName = "";
    let canDispatch = true;

    // Verificar si es un material individual
    let item = inventory.find(i => i.id === itemId);
    if (item) {
        if (item.stock < qty) {
            alert("No hay stock suficiente para este despacho.");
            return;
        }
        item.stock -= qty;
        totalCost = item.cost * qty;
        itemName = item.name;
    } 
    // Si no es un item, es un combo
    else {
        let combo = combos.find(c => c.id === itemId);
        let maxPosible = calculateMaxCombo(combo);
        
        if (maxPosible < qty) {
            alert("No hay materiales suficientes para armar esta cantidad de kits.");
            return;
        }

        // Descontar componentes y calcular costo
        combo.materials.forEach(req => {
            let invItem = inventory.find(i => i.id === req.id);
            invItem.stock -= (req.qty * qty);
            totalCost += (invItem.cost * req.qty * qty);
        });
        itemName = combo.name;
    }

    // Registrar en el historial
    let dateObj = new Date();
    dispatchHistory.push({
        date: dateObj.toLocaleDateString(),
        itemName: itemName,
        qty: qty,
        rep: rep,
        country: country,
        totalCost: totalCost
    });

    alert(`Despacho registrado a nombre de ${rep} (${country}).`);
    this.reset();
    renderInventoryTable();
    renderHistoryTable();
});

// Inicialización de la App
window.onload = function() {
    populateSelects();
    renderInventoryTable();
    renderHistoryTable();
};