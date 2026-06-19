let chart;

async function addProduct() {

    let user =
    JSON.parse(
        localStorage.getItem("user")
    );

    const name =
    document.getElementById("name").value;

    const buyPrice =
    document.getElementById("buy").value;

    const sellPrice =
    document.getElementById("sell").value;

    const quantity =
    document.getElementById("qty").value;

    if (
        !name ||
        !buyPrice ||
        !sellPrice ||
        !quantity
    ) {
        alert("Remplis tous les champs");
        return;
    }

    await fetch("/products", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({

            name,

            buyPrice: Number(buyPrice),

            sellPrice: Number(sellPrice),

            quantity: Number(quantity),

            userId: user ? user.id : null

        })

    });

    document.getElementById("name").value = "";
    document.getElementById("buy").value = "";
    document.getElementById("sell").value = "";
    document.getElementById("qty").value = "";

    loadProducts();

}

async function loadProducts() {

    const res =
    await fetch("/products");

    const products =
    await res.json();

    let html = "";

    let totalProfit = 0;
    let totalStock = 0;

    products.forEach(p => {

        const margin =
        (p.sellPrice - p.buyPrice)
        * p.quantity;

        totalProfit += margin;
        totalStock += p.quantity;

        html += `

        <div class="product">

            <h2>${p.name}</h2>

            <p>Achat : ${p.buyPrice}€</p>

            <p>Vente : ${p.sellPrice}€</p>

            <p>Stock : ${p.quantity}</p>

            <p>Marge : ${margin}€</p>

        </div>

        `;

    });

    document.getElementById(
        "products"
    ).innerHTML = html;

    document.getElementById(
        "totalProducts"
    ).innerText =
    products.length;

    document.getElementById(
        "totalProfit"
    ).innerText =
    totalProfit + "€";

    document.getElementById(
        "totalStock"
    ).innerText =
    totalStock;

    updateChart(products);

}

function updateChart(products) {

    const ctx =
    document.getElementById(
        "salesChart"
    );

    const labels =
    products.map(
        p => p.name
    );

    const profits =
    products.map(
        p =>
        (p.sellPrice - p.buyPrice)
        * p.quantity
    );

    if (chart) {
        chart.destroy();
    }

    chart = new Chart(ctx, {

        type: "line",

        data: {

            labels,

            datasets: [{

                label: "Profits",

                data: profits,

                borderColor: "#8b5cf6",

                backgroundColor:
                "rgba(139,92,246,0.2)",

                fill: true,

                tension: 0.4

            }]

        },

        options: {

            responsive: true,

            plugins: {

                legend: {
                    labels: {
                        color: "white"
                    }
                }

            },

            scales: {

                x: {

                    ticks: {
                        color: "white"
                    }

                },

                y: {

                    ticks: {
                        color: "white"
                    }

                }

            }

        }

    });

}

loadProducts();