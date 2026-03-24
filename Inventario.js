// variables
const nameInput = document.getElementById("name");
const priceInput = document.getElementById("price");
const stockInput = document.getElementById("stock");
const btnAdd = document.getElementById("btnAdd");
const btnReset = document.getElementById("btnReset");
const productTableBody = document.querySelector("#productTable tbody");
const totalProductsEl = document.getElementById("totalProducts");
const totalValueEl = document.getElementById("totalValue");
const searchInput = document.getElementById("search");
const formMessage = document.getElementById("form-message");

// array productos
let products = [];
let productId = 0;

// guardar en localstorage (convierte el array a texto formato json para guardarlo)
function saveToStorage() {
    localStorage.setItem("products", JSON.stringify(products));
}

// cargar datos guardados
function loadFromStorage() {
    const data = localStorage.getItem("products");
    if (!data) return; // sin datos, no hace nada

    products = JSON.parse(data); //si hay datos

    products.forEach(product => createProductRow(product)); //los convierte en array y crea una fila para cada uno
    updateSummary(); //actualiza totales

    productId = products.length;
}

// cada vez que se edita borra agrega recalcula todo
function updateSummary() { 
    totalProductsEl.textContent = products.length; 
    const totalValue = products.reduce((acc, p) => acc + p.price * p.stock, 0);
    totalValueEl.textContent = totalValue.toFixed(2);
    btnReset.disabled = products.length === 0; // activa o desactiva reset
}

// Modo oscuro
const btnDarkMode = document.getElementById("btnDarkMode");

btnDarkMode.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");

    // activado o no
    const pressed = document.body.classList.contains("dark-mode");
    btnDarkMode.setAttribute("aria-pressed", pressed);
});

// crear fila en la tabla
function createProductRow(product) {

    const tr = document.createElement("tr"); //crear filas(en memoria)
    tr.dataset.id = product.id;

    const tdName = document.createElement("td");//crear columnas
    tdName.innerHTML = `<span>${product.name}</span> <span class="edit-icon">✏️</span>`; //dos span uno nombre y otro el lapiz
    tdName.querySelector(".edit-icon").addEventListener("click", () => makeEditable(tdName, "name", product));//cuando click llama a editar

    const tdPrice = document.createElement("td");
    tdPrice.innerHTML = `<span>€${product.price.toFixed(2)}</span> <span class="edit-icon">✏️</span>`; //toFixed siempre dos decimales
    tdPrice.querySelector(".edit-icon").addEventListener("click", () => makeEditable(tdPrice, "price", product));

    const tdStock = document.createElement("td"); //color rojo cuando quede poco stock
    const colorStock = product.stock <= 3 ? "var(--danger)" : "inherit";
    tdStock.innerHTML = `<span style="color:${colorStock}">${product.stock}</span> <span class="edit-icon">✏️</span>`;
    tdStock.querySelector(".edit-icon").addEventListener("click", () => makeEditable(tdStock, "stock", product));

    const tdActions = document.createElement("td");//boton borrar
    const deleteBtn = document.createElement("button");

    deleteBtn.textContent = "Borrar"; //textro borrar para el boton
    deleteBtn.className = "delete"; //clase delete para el css lo ponga en rojo
    deleteBtn.addEventListener("click", () => deleteProduct(product.id)); //borrar onclick

    tdActions.appendChild(deleteBtn); //poner el boton en la celda

    tr.appendChild(tdName); //construir fila completa
    tr.appendChild(tdPrice);
    tr.appendChild(tdStock);
    tr.appendChild(tdActions);

    productTableBody.appendChild(tr); //se añade a la tabla 
}

// editar en la tabla
function makeEditable(td, field, product) {

    const span = td.querySelector("span:first-child"); //texto en la celda
    const currentValue = span.textContent.replace("€", "");

    const input = document.createElement("input"); //nuevo input
    input.type = (field === "name") ? "text" : "number";//texto o numeros segun que edites
    input.value = currentValue;
    input.style.width = "70px";

    td.innerHTML = "";//borrar lo que habia
    td.appendChild(input);//meter el nuevo
    input.focus();//cursor dentro del input automatico

    input.addEventListener("blur", () => saveEdit(td, field, product, input));//click fuera se guarda

    input.addEventListener("keydown", (e) => { //y con enter
        if (e.key === "Enter") saveEdit(td, field, product, input);
    });
}

// guardar cambios
function saveEdit(td, field, product, input) {

    let value = input.value.trim();

    if (field !== "name") value = parseFloat(value);// si no es nombre convierte en numero

    if ((field === "price" && (isNaN(value) || value <= 0)) ||//precio no es cero
        (field === "stock" && (isNaN(value) || value < 0)) ||//stock no es menos que cero
        (field === "name" && value === "")) { // si dejas vacío nombre

        alert("Valor no válido, no se guardó.");

        td.innerHTML = `<span>${product[field]}</span> <span class="edit-icon">✏️</span>`;
        td.querySelector(".edit-icon").addEventListener("click", () => makeEditable(td, field, product));

        return;
    }

    product[field] = value;

    if (field === "price") {

        td.innerHTML = `<span>€${product.price.toFixed(2)}</span> <span class="edit-icon">✏️</span>`;

    } else if (field === "stock") {

        const colorStock = product.stock <= 3 ? "var(--danger)" : "inherit"; //color rojo al editar y bajar el stock a 3 o menos

        td.innerHTML = `<span style="color:${colorStock}">${product.stock}</span> <span class="edit-icon">✏️</span>`;

    } else {

        td.innerHTML = `<span>${product[field]}</span> <span class="edit-icon">✏️</span>`;

    }

    td.querySelector(".edit-icon").addEventListener("click", () => makeEditable(td, field, product));

    updateSummary(); //actualizar 
    saveToStorage();//guardar
}

// borrar producto
function deleteProduct(id) {

    products = products.filter(p => p.id !== id);

    productTableBody.innerHTML = "";
    products.forEach(createProductRow);

    updateSummary();
    saveToStorage();
}

// agregar producto
btnAdd.addEventListener("click", () => {

    const name = nameInput.value.trim();
    const price = parseFloat(priceInput.value);
    const stock = parseInt(stockInput.value);

    if (!name) { //control de entradas
        formMessage.textContent = "el nombre es obligatorio.";
        return;
    }

    if (isNaN(price) || price <= 0) {
        formMessage.textContent = "precio debe ser mayor que 0.";
        return;
    }

    if (isNaN(stock) || stock < 0) {
        formMessage.textContent = "stock debe ser 0 o mayor.";
        return;
    }

    formMessage.textContent = "";

    const product = { id: ++productId, name, price, stock };

    products.push(product);

    createProductRow(product);
    updateSummary();
    saveToStorage();

    nameInput.value = ""; //limpiar inputs
    priceInput.value = "";
    stockInput.value = "";
});

// reset inventario
btnReset.addEventListener("click", () => {

    if (!confirm("¿seguro que quieres borrar todo el inventario?")) return;

    products = []; //borra array y tabla
    productTableBody.innerHTML = "";

    updateSummary(); //actualiza
    localStorage.removeItem("products"); //borra del navegador también
});

// buscador
searchInput.addEventListener("input", () => {
    const nombreABuscar = searchInput.value.toLowerCase();

    productTableBody.innerHTML = "";

    products
        .filter(p => p.name.toLowerCase().includes(nombreABuscar))
        .forEach(createProductRow);
});

// iniciar app
loadFromStorage(); //si hay productos aparecen, si no, empieza vacío