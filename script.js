class MoneyApp {
    constructor() {
        this.currentDate = new Date();
        this.isLoggedIn = this.checkLoginStatus();
        this.init();
    }

    init() {
        if (this.isLoggedIn) {
            this.showAppPage();
            this.transactions = this.loadTransactions();
            this.updateCurrentMonth();
            this.setupAppEventListeners();
            this.updateSummary();
            this.renderTransactions();
            this.renderExpenseChart();
        } else {
            this.showLoginPage();
            this.setupLoginEventListeners();
        }
    }

    checkLoginStatus() {
        return localStorage.getItem('isLoggedIn') === 'true';
    }

    setLoginStatus(status) {
        localStorage.setItem('isLoggedIn', status.toString());
    }

    showLoginPage() {
        document.getElementById('loginPage').style.display = 'flex';
        document.getElementById('appPage').style.display = 'none';
    }

    showAppPage() {
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('appPage').style.display = 'block';
    }

    setupLoginEventListeners() {
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });
    }

    setupAppEventListeners() {
        // 退出登录
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.handleLogout();
        });

        // 月份切换
        document.getElementById('prevMonth').addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() - 1);
            this.updateCurrentMonth();
            this.updateSummary();
            this.renderTransactions();
            this.renderExpenseChart();
        });

        document.getElementById('nextMonth').addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() + 1);
            this.updateCurrentMonth();
            this.updateSummary();
            this.renderTransactions();
            this.renderExpenseChart();
        });

        // 表单提交
        document.getElementById('transactionForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTransaction();
        });

        // 标签切换
        document.querySelectorAll('.tab').forEach(tab => {
            tab.addEventListener('click', () => {
                this.switchTab(tab.dataset.tab);
            });
        });

        // 设置默认日期为今天
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('transactionDate').value = today;
    }

    handleLogin() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const errorElement = document.getElementById('loginError');

        // 验证账号密码
        if (username === '18124031949' && password === 'fwt54321') {
            this.setLoginStatus(true);
            this.isLoggedIn = true;
            this.showAppPage();
            this.transactions = this.loadTransactions();
            this.updateCurrentMonth();
            this.setupAppEventListeners();
            this.updateSummary();
            this.renderTransactions();
            this.renderExpenseChart();
        } else {
            errorElement.textContent = '账号或密码错误';
        }
    }

    handleLogout() {
        this.setLoginStatus(false);
        this.isLoggedIn = false;
        this.showLoginPage();
        this.setupLoginEventListeners();
    }

    loadTransactions() {
        const stored = localStorage.getItem('transactions');
        return stored ? JSON.parse(stored) : [];
    }

    saveTransactions() {
        localStorage.setItem('transactions', JSON.stringify(this.transactions));
    }

    updateCurrentMonth() {
        const options = { year: 'numeric', month: 'long' };
        document.getElementById('currentMonth').textContent = this.currentDate.toLocaleDateString('zh-CN', options);
    }

    addTransaction() {
        const type = document.getElementById('transactionType').value;
        const category = document.getElementById('transactionCategory').value;
        const amount = parseFloat(document.getElementById('transactionAmount').value);
        const date = document.getElementById('transactionDate').value;
        const description = document.getElementById('transactionDescription').value;

        const transaction = {
            id: Date.now().toString(),
            type,
            category,
            amount,
            date,
            description
        };

        this.transactions.push(transaction);
        this.saveTransactions();
        this.updateSummary();
        this.renderTransactions();
        this.renderExpenseChart();

        // 重置表单
        document.getElementById('transactionForm').reset();
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('transactionDate').value = today;
    }

    deleteTransaction(id) {
        this.transactions = this.transactions.filter(t => t.id !== id);
        this.saveTransactions();
        this.updateSummary();
        this.renderTransactions();
        this.renderExpenseChart();
    }

    getCurrentMonthTransactions() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth() + 1;
        return this.transactions.filter(t => {
            const transactionDate = new Date(t.date);
            return transactionDate.getFullYear() === year && transactionDate.getMonth() + 1 === month;
        });
    }

    updateSummary() {
        const transactions = this.getCurrentMonthTransactions();
        const income = transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
        const expense = transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);
        const balance = income - expense;

        document.getElementById('monthlyIncome').textContent = `¥${income.toFixed(2)}`;
        document.getElementById('monthlyExpense').textContent = `¥${expense.toFixed(2)}`;
        document.getElementById('monthlyBalance').textContent = `¥${balance.toFixed(2)}`;
    }

    renderTransactions() {
        const transactions = this.getCurrentMonthTransactions();
        const allTransactions = document.getElementById('allTransactions');
        const incomeTransactions = document.getElementById('incomeTransactions');
        const expenseTransactions = document.getElementById('expenseTransactions');

        // 清空列表
        allTransactions.innerHTML = '';
        incomeTransactions.innerHTML = '';
        expenseTransactions.innerHTML = '';

        if (transactions.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.textContent = '本月暂无交易记录';
            emptyMessage.style.padding = '20px';
            emptyMessage.style.textAlign = 'center';
            emptyMessage.style.color = '#999';
            allTransactions.appendChild(emptyMessage);
            incomeTransactions.appendChild(emptyMessage.cloneNode(true));
            expenseTransactions.appendChild(emptyMessage.cloneNode(true));
            return;
        }

        // 按日期降序排序
        const sortedTransactions = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));

        sortedTransactions.forEach(transaction => {
            const li = this.createTransactionItem(transaction);
            allTransactions.appendChild(li);

            if (transaction.type === 'income') {
                incomeTransactions.appendChild(li.cloneNode(true));
            } else {
                expenseTransactions.appendChild(li.cloneNode(true));
            }
        });

        // 为新添加的删除按钮添加事件监听器
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.deleteTransaction(btn.dataset.id);
            });
        });
    }

    createTransactionItem(transaction) {
        const li = document.createElement('li');
        li.className = `transaction-item ${transaction.type}`;

        const date = new Date(transaction.date).toLocaleDateString('zh-CN');

        li.innerHTML = `
            <div class="info">
                <div class="category">${transaction.category}</div>
                ${transaction.description ? `<div class="description">${transaction.description}</div>` : ''}
                <div class="date">${date}</div>
            </div>
            <div class="amount">¥${transaction.amount.toFixed(2)}</div>
            <button class="delete-btn" data-id="${transaction.id}">删除</button>
        `;

        return li;
    }

    switchTab(tabName) {
        // 切换标签状态
        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // 切换内容
        document.querySelectorAll('.tab-content').forEach(content => {
            content.style.display = 'none';
        });
        document.getElementById(`${tabName}Tab`).style.display = 'block';
    }

    renderExpenseChart() {
        const transactions = this.getCurrentMonthTransactions();
        const expenses = transactions.filter(t => t.type === 'expense');

        // 按分类汇总
        const categoryExpenses = expenses.reduce((acc, t) => {
            if (!acc[t.category]) {
                acc[t.category] = 0;
            }
            acc[t.category] += t.amount;
            return acc;
        }, {});

        const chartContainer = document.getElementById('expenseChart');
        chartContainer.innerHTML = '';

        if (Object.keys(categoryExpenses).length === 0) {
            const emptyMessage = document.createElement('div');
            emptyMessage.textContent = '本月暂无支出记录';
            emptyMessage.style.padding = '40px';
            emptyMessage.style.textAlign = 'center';
            emptyMessage.style.color = '#999';
            chartContainer.appendChild(emptyMessage);
            return;
        }

        const chartBar = document.createElement('div');
        chartBar.className = 'chart-bar';

        const maxAmount = Math.max(...Object.values(categoryExpenses));

        Object.entries(categoryExpenses).forEach(([category, amount]) => {
            const barItem = document.createElement('div');
            barItem.className = 'chart-bar-item';

            const barFill = document.createElement('div');
            barFill.className = 'chart-bar-fill';
            barFill.style.height = `${(amount / maxAmount) * 200}px`;

            const barValue = document.createElement('div');
            barValue.className = 'chart-bar-value';
            barValue.textContent = `¥${amount.toFixed(0)}`;

            const barLabel = document.createElement('div');
            barLabel.className = 'chart-bar-label';
            barLabel.textContent = category;

            barFill.appendChild(barValue);
            barItem.appendChild(barFill);
            barItem.appendChild(barLabel);
            chartBar.appendChild(barItem);
        });

        chartContainer.appendChild(chartBar);
    }
}

// 初始化应用
new MoneyApp();