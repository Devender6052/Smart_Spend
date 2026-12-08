let editingExpenseId = null;
let monthlySpendingChart = null;
let categorySpendingChart = null;
const expenseDateInput = document.getElementById("expenseDate");
const today = new Date().toISOString().split("T")[0];
expenseDateInput.max = today;
function handleUnauthorized(response) {
    if (response.status === 401) {
        localStorage.removeItem("access_token");
        alert("Session expired. Please login again.");
        return true;
    }
    return false;
}
const loginForm = document.getElementById("loginForm");
loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();
    document.getElementById("loginMessage").textContent = "";
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    const loginData = {
        email: email,
        password: password
    };

    const response = await fetch("http://127.0.0.1:8000/users/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(loginData)
    });

    const data = await response.json();

    if (response.ok) {
        localStorage.setItem("access_token", data.access_token);
        document.getElementById("loginSection").style.display = "none";
        document.getElementById("registerSection").style.display = "none";
        document.getElementById("authOverlay").style.display = "none";
        document.getElementById("loginMessage").textContent =
            "Login successful";
        loadExpenses();
        loadProfile();
    } else {
        document.getElementById("loginMessage").textContent =
            data.detail || "Login failed";
    }
});
const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", async function(event) {
    event.preventDefault();
    document.getElementById("registerMessage").textContent = "";
    const name = document.getElementById("registerName").value;
    const email = document.getElementById("registerEmail").value;
    const password = document.getElementById("registerPassword").value;

    const registerData = {
        name: name,
        email: email,
        password: password
    };

    const response = await fetch("http://127.0.0.1:8000/users/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(registerData)
    });

    const data = await response.json();

    if (response.ok) {
        document.getElementById("registerMessage").textContent =
            "Registration successful";
             registerForm.reset();
    } else {
        document.getElementById("registerMessage").textContent =
            data.detail || "Registration failed";
    }
});
const showLogin = document.getElementById("showLogin");
const showRegister = document.getElementById("showRegister");

showLogin.addEventListener("click", function(event) {
    event.preventDefault();

    document.getElementById("registerSection").style.display = "none";
    document.getElementById("loginSection").style.display = "block";
});

showRegister.addEventListener("click", function(event) {
    event.preventDefault();
    document.getElementById("loginSection").style.display = "none";
    document.getElementById("registerSection").style.display = "block";
});
const expenseForm = document.getElementById("expenseForm");

expenseForm.addEventListener("submit", async function(event) {
    event.preventDefault();
    document.getElementById("expenseMessage").textContent = "";
    const description = document.getElementById("description").value;
    const amount = document.getElementById("amount").value;
    const categoryId = document.getElementById("category").value;
    const expenseDate = document.getElementById("expenseDate").value;
    const expenseData = {
        category_id: Number(categoryId),
        amount: Number(amount),
        description: description,
        expense_date: expenseDate
    };

    console.log(expenseData);

    const token = localStorage.getItem("access_token");

    let url = "http://127.0.0.1:8000/expenses/";
    let method = "POST";

    if (editingExpenseId !== null) {
        url = `http://127.0.0.1:8000/expenses/${editingExpenseId}`;
        method = "PUT";
    }

    const response = await fetch(url, {
        method: method,
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(expenseData)
    });
    if (handleUnauthorized(response)) {
    return;
    }
    const data = await response.json();

    console.log(data);

    if (response.ok) {
        document.getElementById("expenseMessage").textContent ="Expense saved successfully";
        expenseForm.reset();
        editingExpenseId = null;
        document.getElementById("expenseSubmitButton").textContent = "Add Expense";
        document.getElementById("cancelEditButton").style.display = "none";
        loadExpenses();
    } else {
        if (Array.isArray(data.detail)) {
            document.getElementById("expenseMessage").textContent =
            data.detail[0].msg;
        } else {
            document.getElementById("expenseMessage").textContent =
                data.detail || "Something went wrong";
        }
    }
});
function renderMonthlySpendingChart(expenses) {
    const categories = {
        1: "Food",
        2: "Travel",
        3: "Shopping",
        4: "Bills",
        5: "Entertainment",
        6: "Education",
        7: "Health",
        8: "Other"
    };
    const monthlyTotals = Array(12).fill(0);
    const currentYear = new Date().getFullYear();
    expenses.forEach(function(expense) {
        const expenseDate = new Date(expense.expense_date);
        if (expenseDate.getFullYear() === currentYear) {
            const month = expenseDate.getMonth();
            monthlyTotals[month] += expense.amount;
        }
    });
    const monthNames = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec"
    ];

    const ctx = document
        .getElementById("monthlySpendingChart")
        .getContext("2d");
    if (monthlySpendingChart) {
        monthlySpendingChart.destroy();
    }
    monthlySpendingChart = new Chart(ctx, {
        type: "bar",

        data: {
            labels: monthNames,
            datasets: [{
                label: "Monthly Spending",
                data: monthlyTotals,
                backgroundColor: "#222",
                borderRadius: 6,
                borderSkipped: false,
                barThickness: 28
                }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return "₹" + context.raw; 
                        }
                    }} },
            onClick: function(event, elements) {
                if (elements.length === 0) {
                        return;
                    }
                const clickedIndex = elements[0].index;
                const monthNames = [
                        "January",
                        "February",
                        "March",
                        "April",
                        "May",
                        "June",
                        "July",
                        "August",
                        "September",
                        "October",
                        "November",
                        "December"
                    ];
                const selectedMonth = monthNames[clickedIndex];
                document.getElementById("categoryAnalytics").style.display = "block";
                document.getElementById("selectedMonthTitle").textContent = selectedMonth + " Spending";
                console.log("Selected month:", selectedMonth);
                const currentYear = new Date().getFullYear();

                const selectedExpenses = expenses.filter(function(expense) {
                    const expenseDate = new Date(expense.expense_date);
                    return (
                        expenseDate.getMonth() === clickedIndex &&
                        expenseDate.getFullYear() === currentYear
                    );
                });
                const categoryTotals = {};
                selectedExpenses.forEach(function(expense) {
                    const categoryName = categories[expense.category_id];
                    if (!categoryTotals[categoryName]) {
                        categoryTotals[categoryName] = 0;
                    }
                    categoryTotals[categoryName] += expense.amount;
                });
                console.log("Category totals:", categoryTotals);
                let highestCategory = "";
                let highestAmount = 0;
                Object.keys(categoryTotals).forEach(function(categoryName) {
                    if (categoryTotals[categoryName] > highestAmount) {
                        highestAmount = categoryTotals[categoryName];
                        highestCategory = categoryName;
                    }
                });
                const totalTransactions = selectedExpenses.length;
                let selectedMonthTotal = 0;
                selectedExpenses.forEach(function(expense) {
                    selectedMonthTotal += expense.amount;
                });

                const averageExpense =
                    totalTransactions > 0
                        ? selectedMonthTotal / totalTransactions
                        : 0;
                const categoryAmountsContainer =document.getElementById("categoryAmounts");
                categoryAmountsContainer.innerHTML = "";
                Object.keys(categoryTotals).forEach(function(categoryName) {

                    const categoryAmount = categoryTotals[categoryName];

                    const categoryRow = document.createElement("div");

                    categoryRow.className = "category-amount-row";

                    categoryRow.innerHTML = `
                        <span>${categoryName}</span>
                        <strong>₹${categoryAmount}</strong>
                    `;
                    categoryAmountsContainer.appendChild(categoryRow);
                });
                const totalRow = document.createElement("div");
                totalRow.className = "category-total-row";

                totalRow.innerHTML = `
                    <span>Total Spending</span>
                    <strong>₹${selectedMonthTotal}</strong>
                `;
                categoryAmountsContainer.appendChild(totalRow);
                document.getElementById("highestCategory").textContent =
                    highestCategory || "-";
                document.getElementById("selectedMonthCount").textContent =
                    totalTransactions;
                document.getElementById("averageExpense").textContent =
                    `₹${averageExpense.toFixed(2)}`;
                const categoryNames = Object.keys(categoryTotals);
                const categoryAmounts = Object.values(categoryTotals);
                const categoryCtx = document
                    .getElementById("categorySpendingChart")
                    .getContext("2d");
                if (categorySpendingChart) {
                    categorySpendingChart.destroy();
                }
                categorySpendingChart = new Chart(categoryCtx, {
                    type: "pie",
                    data: {
                        labels: categoryNames,
                        datasets: [
                        {
                            data: categoryAmounts,
                            backgroundColor: [
                                "#222222",
                                "#444444",
                                "#666666",
                                "#888888",
                                "#aaaaaa",
                                "#cccccc",
                                "#dddddd",
                                "#eeeeee"
                            ],
                            borderColor: "#ffffff",
                            borderWidth: 2
                        }
                    ]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                position: "bottom",
                                    labels: {
                                    color: "#444",
                                    padding: 15
                                }
                            }
                        }
                    }
                });
                console.log("Selected month expenses:", selectedExpenses);
            },
                    scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: "#666"
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        color: "#eeeeee"
                    },
                    ticks: {
                        color: "#666",
                        callback: function(value) {
                            return "₹" + value;
                        }
                    }
                }
            }
        }
    });
}
function renderExpenses(expenses) {

    const categories = {
        1: "Food",
        2: "Travel",
        3: "Shopping",
        4: "Bills",
        5: "Entertainment",
        6: "Education",
        7: "Health",
        8: "Other"
    };

   const tableBody = document.getElementById("expenseTableBody"); 
 
    tableBody.innerHTML = ""; 

    const expenseTable =
        document.getElementById("expenseTable");

    const emptyExpenseState = 
        document.getElementById("emptyExpenseState"); 
    
    if (expenses.length === 0) { 
    
        expenseTable.style.display = "none"; 
        emptyExpenseState.style.display = "block"; 
    
    } else { 
    
        expenseTable.style.display = ""; 
        emptyExpenseState.style.display = "none"; 
    }

    const sortedExpenses = [...expenses].sort(function(a, b) {
        const dateDifference =
            new Date(b.expense_date) - new Date(a.expense_date);

        if (dateDifference !== 0) {
            return dateDifference;
        }

        return b.id - a.id;
    });

    const visibleExpenses = showAllExpenses
        ? sortedExpenses
        : sortedExpenses.slice(0, 10);

    visibleExpenses.forEach(function(expense) {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${new Date(expense.expense_date).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
            })}</td>
            <td>${expense.description}</td>
            <td>${categories[expense.category_id]}</td>
            <td>₹${Number(expense.amount).toLocaleString("en-IN", {
                minimumFractionDigits: 2, maximumFractionDigits: 2
            })}</td>
            <td>
                <button onclick="editExpense(${expense.id})">Edit</button>
                <button onclick="deleteExpense(${expense.id})">Delete</button>
            </td>
        `;

        tableBody.appendChild(row);
    });
    const oldViewAllButton =
        document.getElementById("viewAllExpensesButton");

    if (oldViewAllButton) {
        oldViewAllButton.remove();
    }

    if (expenses.length > 10) {

        const viewAllButton = document.createElement("button");

        viewAllButton.id = "viewAllExpensesButton";
        viewAllButton.textContent =
            showAllExpenses
                ? "Show Recent Expenses"
                : "View All Expenses";

        viewAllButton.addEventListener("click", function() {
            showAllExpenses = !showAllExpenses;
            renderExpenses(expenses);
        });

        expenseTable.parentElement.appendChild(viewAllButton);
    }
}
let allExpenses = [];
let showAllExpenses = false;
async function loadExpenses() {
    const token = localStorage.getItem("access_token");
    const response = await fetch(
        "http://127.0.0.1:8000/expenses/",
        {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        }
    );
    if (handleUnauthorized(response)) {
        return;
    }

    const expenses = await response.json();
    allExpenses = expenses;
    console.log(expenses);

    renderMonthlySpendingChart(expenses);

    const categories = {
        1: "Food",
        2: "Travel",
        3: "Shopping",
        4: "Bills",
        5: "Entertainment",
        6: "Education",
        7: "Health",
        8: "Other"
    };

    let total = 0;
    let count = expenses.length;

    let currentMonth = new Date().getMonth();
    let currentYear = new Date().getFullYear();

    let monthlyTotal = 0;

    expenses.forEach(function(expense) {

        total += expense.amount;

        const expenseDate = new Date(expense.expense_date);

        if (
            expenseDate.getMonth() === currentMonth &&
            expenseDate.getFullYear() === currentYear
        ) {
            monthlyTotal += expense.amount;
        }
    });

    document.getElementById("totalExpenses").textContent =
        `₹${total}`;

    document.getElementById("monthlyExpenses").textContent =
        `₹${monthlyTotal}`;

    document.getElementById("expenseCount").textContent =
        count;

    renderExpenses(expenses);
}
async function loadProfile() {

    const token = localStorage.getItem("access_token");

    const response = await fetch(
        "http://127.0.0.1:8000/users/me",
        {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        }
    );

    if (handleUnauthorized(response)) {
        return;
    }

    const user = await response.json();

    document.getElementById("profileName").textContent =
        user.name;

    document.getElementById("profileEmail").textContent =
        user.email;
}
function applyExpenseFilters() {
    const searchText =
        document.getElementById("expenseSearch").value
        .toLowerCase();
    const selectedCategory =
        document.getElementById("categoryFilter").value;
    const filteredExpenses = allExpenses.filter(function(expense) {
        const matchesSearch =
            expense.description
                .toLowerCase()
                .includes(searchText);
        const matchesCategory =
            selectedCategory === "all" ||
            expense.category_id === Number(selectedCategory);
        return matchesSearch && matchesCategory;
    });
    renderExpenses(filteredExpenses);
}
document.getElementById("expenseSearch").addEventListener(
    "input",
    applyExpenseFilters
);
document.getElementById("categoryFilter").addEventListener(
    "change",
    applyExpenseFilters
);

async function deleteExpense(expenseId) {
    if (!confirm("Are you sure you want to delete this expense?")) {
    return;
    }
    const token = localStorage.getItem("access_token");

    const response = await fetch(
        `http://127.0.0.1:8000/expenses/${expenseId}`,
        {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        }
    );
    if (handleUnauthorized(response)) {
    return;
    }
    const data = await response.json();

    if (response.ok) {
    console.log("Expense deleted successfully");

    loadExpenses();
    } else {
        console.log(data.detail || "Expense could not be deleted");
    }
}

async function editExpense(expenseId) {
    const token = localStorage.getItem("access_token");

    const response = await fetch(
        `http://127.0.0.1:8000/expenses/${expenseId}`,
        {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        }
    );
    if (handleUnauthorized(response)) {
    return;
    }
    const expense = await response.json();

    if (response.ok) {
      editingExpenseId = expenseId;
    document.getElementById("description").value = expense.description;
    document.getElementById("amount").value = expense.amount;
    document.getElementById("category").value = expense.category_id;
    document.getElementById("expenseDate").value = expense.expense_date;
    document.getElementById("expenseSubmitButton").textContent = "Update Expense";
    document.getElementById("cancelEditButton").style.display = "block";
    document.getElementById("expenseForm").scrollIntoView({
    behavior: "smooth",block: "center"
    });
    } else {
        console.log(expense);
    }
}
document.getElementById("cancelEditButton").addEventListener("click", function() {
    expenseForm.reset();

    editingExpenseId = null;

    document.getElementById("expenseSubmitButton").textContent = "Add Expense";
    document.getElementById("cancelEditButton").style.display = "none";

    document.getElementById("cancelEditButton").style.display = "none";

    document.getElementById("expenseMessage").textContent = "";
});

const token = localStorage.getItem("access_token");

if (token) {
    document.getElementById("loginSection").style.display = "none";
    document.getElementById("registerSection").style.display = "none";
    document.getElementById("authOverlay").style.display = "none";
    loadExpenses();
    loadProfile();
}

document.addEventListener("DOMContentLoaded", function() {
    const profileLogoutButton = document.getElementById("profileLogoutButton");
    const profileLink = document.querySelector('a[href="#profileSection"]');
    const profilePanel = document.getElementById("profilePanel");
    const closeProfile = document.getElementById("closeProfile");
    const profileOverlay = document.getElementById("profileOverlay");
    const closeCategoryAnalytics = document.getElementById("closeCategoryAnalytics");
    const monthlyExpenseCard = document.getElementById("monthlyExpenseCard");
    // =========================
    // CLOSE CATEGORY ANALYTICS
    // =========================

    if (closeCategoryAnalytics) {
        closeCategoryAnalytics.addEventListener("click", function() {
            document.getElementById("categoryAnalytics").style.display =
                "none";
        });
    }
    // =========================
    // OPEN PROFILE
    // =========================

    if (profileLink) {
        profileLink.addEventListener("click", function(event) {
            event.preventDefault();
            profilePanel.classList.add("active");
            profileOverlay.classList.add("active");
        });
    }
    // =========================
    // CLOSE PROFILE
    // =========================

    if (closeProfile) {

        closeProfile.addEventListener("click", function() {

            profilePanel.classList.remove("active");
            profileOverlay.classList.remove("active");

        });

    }
    // =========================
    // CLOSE PROFILE BY OVERLAY
    // =========================
    if (profileOverlay) {
        profileOverlay.addEventListener("click", function() {
            profilePanel.classList.remove("active");
            profileOverlay.classList.remove("active");
        });
    }
    // =========================
    // LOGOUT FUNCTION
    // =========================
    function performLogout() {
        localStorage.removeItem("access_token");
        allExpenses = [];
        if (monthlySpendingChart) {
            monthlySpendingChart.destroy();
            monthlySpendingChart = null;
        }
        if (categorySpendingChart) {
            categorySpendingChart.destroy();
            categorySpendingChart = null;
        }
        document.getElementById("monthlyAnalytics").style.display = "none";
        document.getElementById("categoryAnalytics").style.display = "none";
        document.getElementById("expenseTableBody").innerHTML = "";
        document.getElementById("totalExpenses").textContent = "₹0";
        document.getElementById("monthlyExpenses").textContent = "₹0";
        document.getElementById("expenseCount").textContent = "0";
        document.getElementById("loginSection").style.display = "none";
        document.getElementById("registerSection").style.display = "block";
        document.getElementById("authOverlay").style.display = "flex";

        expenseForm.reset();
        loginForm.reset();
        registerForm.reset();
        editingExpenseId = null;

        document.getElementById("expenseSubmitButton").textContent =
            "Add Expense";
        document.getElementById("cancelEditButton").style.display = "none";
        document.getElementById("expenseMessage").textContent = "";
        document.getElementById("loginMessage").textContent = "";
        document.getElementById("registerMessage").textContent = "";
        profilePanel.classList.remove("active");
        profileOverlay.classList.remove("active");
    }
    // =========================
    // PROFILE LOGOUT
    // =========================
    if (profileLogoutButton) {
        profileLogoutButton.addEventListener("click", function(event) {
            event.preventDefault();
            performLogout();
        });
    }
    // =========================
    // MONTHLY EXPENSE CARD
    // =========================
    if (monthlyExpenseCard) {
        monthlyExpenseCard.addEventListener("click", function() {
            document.getElementById("monthlyAnalytics").style.display =
                "block";
            document.getElementById("monthlyAnalytics").scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });
    }
});