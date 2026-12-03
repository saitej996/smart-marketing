
const API_URL = "http://localhost:5000/api/products";

// DISPLAY PRODUCTS
async function loadProducts() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Products loading failed");
        }

        const products = await response.json();

        const productList = document.getElementById("productList");
        productList.innerHTML = "";

        products.forEach(product => {
            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = product.product_name;

            const priceCell = document.createElement("td");
            const priceInput = document.createElement("input");
            priceInput.type = "number";
            priceInput.min = "0";
            priceInput.step = "0.01";
            priceInput.value = product.price;
            priceInput.id = `price-${product.product_id}`;
            priceCell.appendChild(priceInput);

            const quantityCell = document.createElement("td");
            const quantityInput = document.createElement("input");
            quantityInput.type = "number";
            quantityInput.min = "0";
            quantityInput.step = "0.01";
            quantityInput.value = product.quantity_kg;
            quantityInput.id = `quantity-${product.product_id}`;
            quantityCell.appendChild(quantityInput);

            const actionCell = document.createElement("td");

            const updateButton = document.createElement("button");
            updateButton.textContent = "Update";
            updateButton.onclick = () => updateProduct(product.product_id);

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.onclick = () => deleteProduct(product.product_id);

            actionCell.append(updateButton, deleteButton);

            row.append(nameCell, priceCell, quantityCell, actionCell);
            productList.appendChild(row);
        });

    } catch (error) {
        console.error(error);
        alert("Products load avvaledu. Backend check cheyyandi.");
    }
}

// ADD NEW PRODUCT
document.getElementById("productForm").addEventListener("submit",
    async function(event) {
        event.preventDefault();

        const product_name =
            document.getElementById("productName").value.trim();

        const price =
            Number(document.getElementById("productPrice").value);

        const quantity_kg =
            Number(document.getElementById("productQuantity").value);

        if (!product_name || !Number.isFinite(price) ||
            !Number.isFinite(quantity_kg) || price < 0 || quantity_kg < 0) {
            alert("Valid product details enter cheyyandi.");
            return;
        }

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    product_name,
                    price,
                    quantity_kg
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Product add failed");
            }

            alert("Product added successfully!");

            document.getElementById("productForm").reset();

            loadProducts();

        } catch (error) {
            alert(error.message);
        }
    }
);

// UPDATE PRODUCT
async function updateProduct(id) {
    const price = Number(
        document.getElementById(`price-${id}`).value
    );

    const quantity_kg = Number(
        document.getElementById(`quantity-${id}`).value
    );

    if (!Number.isFinite(price) || !Number.isFinite(quantity_kg) ||
        price < 0 || quantity_kg < 0) {
        alert("Valid price and quantity enter cheyyandi.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ price, quantity_kg })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Update failed");
        }

        alert("Product updated successfully!");
        loadProducts();

    } catch (error) {
        alert(error.message);
    }
}

// DELETE PRODUCT
async function deleteProduct(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Delete failed");
        }

        alert("Product deleted successfully!");

        loadProducts();

    } catch (error) {
        alert(error.message);
    }
}

// LOAD PRODUCTS WHEN PAGE OPENS
loadProducts();
