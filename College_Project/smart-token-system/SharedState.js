/* SharedState.js */
const CONFIG = {
    WALLET_KEY: 'nexus_wallet_balance',
    ORDERS_KEY: 'nexus_orders',
    STATUS_KEY: 'nexus_system_status',
    MENU_KEY: 'nexus_menu_items',
    REVIEWS_KEY: 'nexus_reviews',
    PROFILE_KEY: 'nexus_user_profile'
};

const INITIAL_BALANCE = 500.00; // Starting simulated balance

class SharedState {
    constructor() {
        this.init();
    }

    init() {
        if (!localStorage.getItem(CONFIG.WALLET_KEY)) {
            localStorage.setItem(CONFIG.WALLET_KEY, INITIAL_BALANCE.toFixed(2));
        }
        if (!localStorage.getItem(CONFIG.ORDERS_KEY)) {
            localStorage.setItem(CONFIG.ORDERS_KEY, JSON.stringify([]));
        }
        if (!localStorage.getItem(CONFIG.REVIEWS_KEY)) {
            localStorage.setItem(CONFIG.REVIEWS_KEY, JSON.stringify([]));
        }
        if (!localStorage.getItem(CONFIG.MENU_KEY)) {
            // Import default menu items (simulated import since we are inside class)
            const defaultMenu = [
                { id: 1, name: "Avocado Toast", price: 120, offerPrice: 99, category: "breakfast", image: "https://images.unsplash.com/photo-1588137372308-15f75323a51d?w=500&q=80", prepTime: "10 min" },
                { id: 2, name: "Berry Smoothie Bowl", price: 150, category: "breakfast", image: "https://images.unsplash.com/photo-1577805947697-89e18249d767?w=500&q=80", prepTime: "8 min" },
                { id: 3, name: "Grilled Chicken Salad", price: 180, offerPrice: 159, category: "lunch", image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80", prepTime: "15 min" },
                { id: 4, name: "Truffle Fries", price: 90, category: "lunch", image: "https://images.unsplash.com/photo-1573080496987-a2267dcbaa42?w=500&q=80", prepTime: "12 min" },
                { id: 5, name: "Iced Matcha Latte", price: 110, offerPrice: 85, category: "drinks", image: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=500&q=80", prepTime: "5 min" },
                { id: 6, name: "Espresso Tonic", price: 80, category: "drinks", image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500&q=80", prepTime: "3 min" }
            ];
            localStorage.setItem(CONFIG.MENU_KEY, JSON.stringify(defaultMenu));
        }
    }

    // Wallet Operations
    getWalletBalance() {
        return parseFloat(localStorage.getItem(CONFIG.WALLET_KEY) || 0);
    }

    getTransactions() {
        try {
            return JSON.parse(localStorage.getItem('nexus_wallet_transactions') || '[]');
        } catch (e) {
            console.error('Error parsing transactions', e);
            return [];
        }
    }

    addTransaction(type, amount, desc) {
        const transactions = this.getTransactions();
        transactions.unshift({
            id: Date.now(),
            type, // 'credit' or 'debit'
            amount: parseFloat(amount),
            desc,
            date: new Date().toISOString()
        });
        // Keep last 50
        if (transactions.length > 50) transactions.pop();
        localStorage.setItem('nexus_wallet_transactions', JSON.stringify(transactions));
        globalThis.dispatchEvent(new Event('wallet-updated'));
    }

    deductBalance(amount, desc = 'Payment') {
        const current = this.getWalletBalance();
        if (current >= amount) {
            localStorage.setItem(CONFIG.WALLET_KEY, (current - amount).toFixed(2));
            this.addTransaction('debit', amount, desc);
            return true;
        }
        return false;
    }

    addBalance(amount, desc = 'Added Funds') {
        const current = this.getWalletBalance();
        const newBalance = current + parseFloat(amount);
        localStorage.setItem(CONFIG.WALLET_KEY, newBalance.toFixed(2));
        this.addTransaction('credit', amount, desc);
        return true;
    }

    // Menu Operations
    getMenu() {
        try {
            return JSON.parse(localStorage.getItem(CONFIG.MENU_KEY) || '[]');
        } catch (e) {
            console.error('Error parsing menu', e);
            return [];
        }
    }

    addMenuItem(item) {
        const menu = this.getMenu();
        item.id = Date.now(); // Simple ID generation
        menu.push(item);
        localStorage.setItem(CONFIG.MENU_KEY, JSON.stringify(menu));
        globalThis.dispatchEvent(new Event('menu-updated'));
    }

    updateMenuItem(updatedItem) {
        const menu = this.getMenu();
        const index = menu.findIndex(i => String(i.id) === String(updatedItem.id));
        if (index > -1) {
            menu[index] = { ...menu[index], ...updatedItem };
            localStorage.setItem(CONFIG.MENU_KEY, JSON.stringify(menu));
            globalThis.dispatchEvent(new Event('menu-updated'));
            return true;
        }
        return false;
    }

    deleteMenuItem(id) {
        let menu = this.getMenu();
        menu = menu.filter(i => String(i.id) !== String(id));
        localStorage.setItem(CONFIG.MENU_KEY, JSON.stringify(menu));
        globalThis.dispatchEvent(new Event('menu-updated'));
    }

    // Review Operations
    getReviews(itemId) {
        try {
            const allReviews = JSON.parse(localStorage.getItem(CONFIG.REVIEWS_KEY) || '[]');
            if (itemId) {
                return allReviews.filter(r => String(r.itemId) === String(itemId));
            }
            return allReviews;
        } catch (e) {
            console.error('Error parsing reviews', e);
            return [];
        }
    }

    addReview(review) {
        const reviews = this.getReviews();
        review.id = Date.now();
        review.timestamp = new Date().toISOString();
        reviews.push(review);
        localStorage.setItem(CONFIG.REVIEWS_KEY, JSON.stringify(reviews));
        globalThis.dispatchEvent(new Event('review-updated'));
        return true;
    }

    getItemRating(itemId) {
        const reviews = this.getReviews(itemId);
        if (reviews.length === 0) return null;
        const sum = reviews.reduce((a, b) => a + b.rating, 0);
        return (sum / reviews.length).toFixed(1);
    }

    // Order Operations
    getOrders() {
        try {
            return JSON.parse(localStorage.getItem(CONFIG.ORDERS_KEY) || '[]');
        } catch (e) {
            console.error('Error parsing orders', e);
            return [];
        }
    }

    placeOrder(cartItems, total) {
        if (this.deductBalance(total)) {
            const newOrder = {
                id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
                tokenId: this.generateToken(),
                items: cartItems,
                total: total,
                status: 'Processing',
                timestamp: new Date().toISOString()
            };
            const orders = this.getOrders();
            orders.unshift(newOrder); // Add to top
            localStorage.setItem(CONFIG.ORDERS_KEY, JSON.stringify(orders));

            // Dispatch event for real-time updates
            globalThis.dispatchEvent(new Event('order-updated'));
            return newOrder;
        }
        throw new Error("Insufficient Funds");
    }

    updateOrderStatus(orderId, newStatus) {
        const orders = this.getOrders();
        const orderIndex = orders.findIndex(o => o.id === orderId);
        if (orderIndex > -1) {
            orders[orderIndex].status = newStatus;
            localStorage.setItem(CONFIG.ORDERS_KEY, JSON.stringify(orders));
            globalThis.dispatchEvent(new Event('order-updated'));
            return true;
        }
        return false;
    }

    cancelOrder(orderId) {
        const orders = this.getOrders();
        const orderIndex = orders.findIndex(o => o.id === orderId);
        if (orderIndex > -1) {
            const order = orders[orderIndex];
            // Refund
            this.addBalance(order.total, `Refund: Order #${order.tokenId}`);

            // Remove order
            orders.splice(orderIndex, 1);
            localStorage.setItem(CONFIG.ORDERS_KEY, JSON.stringify(orders));

            globalThis.dispatchEvent(new Event('order-updated'));
            return true;
        }
        return false;
    }

    // User Profile Operations
    getUserProfile() {
        const defaultProfile = {
            name: 'Student',
            email: 'student@college.edu',
            phone: ''
        };
        try {
            return JSON.parse(localStorage.getItem(CONFIG.PROFILE_KEY)) || defaultProfile;
        } catch (e) {
            return defaultProfile;
        }
    }

    updateUserProfile(profile) {
        localStorage.setItem(CONFIG.PROFILE_KEY, JSON.stringify(profile));
        globalThis.dispatchEvent(new Event('user-updated'));
        return true;
    }

    // Coupon Operations
    validateCoupon(code) {
        const coupons = {
            'WELCOME10': { type: 'percent', value: 10, minOrder: 100 },
            'NEXUS50': { type: 'flat', value: 50, minOrder: 300 },
            'FREEMEAL': { type: 'flat', value: 100, minOrder: 500 }
        };

        const coupon = coupons[code.toUpperCase()];
        if (coupon) {
            return { valid: true, ...coupon };
        }
        return { valid: false, message: 'Invalid coupon code' };
    }

    // Utilities
    generateToken() {
        // 4-digit token based on time (simple simulation)
        // const now = Date.now().toString();
        // return now.substr(now.length - 4);
        return Math.floor(1000 + Math.random() * 9000).toString();
    }

    listenForUpdates(callback) {
        globalThis.addEventListener('storage', (e) => {
            if (e.key === CONFIG.ORDERS_KEY ||
                e.key === CONFIG.WALLET_KEY ||
                e.key === CONFIG.MENU_KEY ||
                e.key === CONFIG.REVIEWS_KEY ||
                e.key === CONFIG.PROFILE_KEY) {
                callback(e.key);
            }
        });
        // Also listen for local custom events (for same-tab updates)
        globalThis.addEventListener('order-updated', () => callback(CONFIG.ORDERS_KEY));
        globalThis.addEventListener('menu-updated', () => callback(CONFIG.MENU_KEY));
        globalThis.addEventListener('review-updated', () => callback(CONFIG.REVIEWS_KEY));
        globalThis.addEventListener('user-updated', () => callback(CONFIG.PROFILE_KEY));
        globalThis.addEventListener('wallet-updated', () => callback(CONFIG.WALLET_KEY)); // Added wallet listener
    }
}

const state = new SharedState();
export default state;
