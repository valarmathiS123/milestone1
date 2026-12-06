// Get HTML elements

const form = document.getElementById("transactionForm");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("errorMessage");
const filterInput = document.getElementById("filter");

const themeToggle = document.getElementById("themeToggle");
const exportBtn = document.getElementById("exportBtn");


// Load transactions from localStorage

let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];


// Set today's date

dateInput.value = new Date().toISOString().split("T")[0];


// Save transactions

function saveTransactions() {

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

}


// Add transaction

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Form validation

    if (!description || !amountInput.value ||
        !type || !category || !date) {

        errorMessage.textContent =
            "Please fill in all fields.";

        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {

        errorMessage.textContent =
            "Amount must be a positive number.";

        return;
    }

    // Create transaction object

    const transaction = {

        id: Date.now() + Math.random(),
        description,
        amount,
        type,
        category,
        date

    };

    // Add transaction

    transactions.push(transaction);

    saveTransactions();

    updateDashboard();

    form.reset();

    dateInput.value = new Date().toISOString()
        .split("T")[0];

    errorMessage.textContent = "";

});


// Update dashboard

function updateDashboard() {

    let income = 0;
    let expense = 0;

    transactions.forEach(function(transaction) {

        if (transaction.type === "income") {

            income += transaction.amount;

        } else {

            expense += transaction.amount;

        }

    });

    const currentBalance = income - expense;

    totalIncome.textContent = formatCurrency(income);

    totalExpense.textContent = formatCurrency(expense);

    balance.textContent = formatCurrency(currentBalance);

    displayTransactions();

}


// Format currency

function formatCurrency(amount) {

    return new Intl.NumberFormat("en-IN", {

        style: "currency",
        currency: "INR"

    }).format(amount);

}


// Display transactions

function displayTransactions() {

    transactionList.innerHTML = "";

    const selectedFilter = filterInput.value;

    const filteredTransactions = transactions.filter(
        function(transaction) {

            return selectedFilter === "all" ||
                transaction.type === selectedFilter;

        }
    );

    // Empty state

    if (filteredTransactions.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";

        message.textContent = transactions.length === 0
            ? "No transactions yet. Add your first transaction!"
            : "No transactions found for this filter.";

        transactionList.appendChild(message);

        return;

    }

    // Display each transaction

    filteredTransactions.slice().reverse().forEach(
        function(transaction) {

            const item = document.createElement("div");

            item.className =
                `transaction-item ${transaction.type}`;

            const details = document.createElement("div");

            details.className = "transaction-details";

            const title = document.createElement("strong");

            title.textContent = transaction.description;

            const info = document.createElement("small");

            info.textContent =
                `${transaction.category} | ${transaction.date}`;

            details.appendChild(title);
            details.appendChild(info);

            const amount = document.createElement("span");

            amount.className = "transaction-amount";

            amount.textContent =
                `${transaction.type === "income" ? "+" : "-"}${formatCurrency(transaction.amount)}`;

            const deleteButton = document.createElement("button");

            deleteButton.className = "delete-btn";

            deleteButton.textContent = "Delete";

            deleteButton.setAttribute(
                "aria-label",
                `Delete ${transaction.description}`
            );

            deleteButton.addEventListener("click", function() {

                deleteTransaction(transaction.id);

            });

            item.appendChild(details);
            item.appendChild(amount);
            item.appendChild(deleteButton);

            transactionList.appendChild(item);

        }
    );

}


// Delete transaction

function deleteTransaction(id) {

    transactions = transactions.filter(
        function(transaction) {

            return transaction.id !== id;

        }
    );

    saveTransactions();

    updateDashboard();

}


// Filter transactions

filterInput.addEventListener("change", function() {

    displayTransactions();

});


// Dark and light mode

themeToggle.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    const darkMode = document.body.classList.contains("dark");

    themeToggle.textContent = darkMode
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";

});


// Export transactions as CSV

exportBtn.addEventListener("click", function() {

    if (transactions.length === 0) {

        alert("No transactions to export!");

        return;

    }

    const headers = [
        "Description",
        "Amount",
        "Type",
        "Category",
        "Date"
    ];

    const rows = transactions.map(function(t) {

        return [
            t.description,
            t.amount,
            t.type,
            t.category,
            t.date
        ];

    });

    function escapeCSV(value) {

        return `"${String(value).replace(/"/g, '""')}"`;

    }

    const csvContent = [headers, ...rows]
        .map(row => row.map(escapeCSV).join(","))
        .join("\n");

    const blob = new Blob(
        [csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "transactions.csv";

    link.click();

    URL.revokeObjectURL(url);

});


// Load dashboard when page opens

updateDashboard();