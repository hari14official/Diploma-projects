
// Mock State
const reviews = [
    { id: 'rev1', itemId: 'item1', orderId: 'ord1', rating: 5, text: 'Exact Match Review', userName: 'User1' },
    { id: 'rev2', itemId: 'item2', rating: 4, text: 'Legacy Review', userName: 'User2' } // No orderId
];

const orders = [
    { id: 'ord1', tokenId: '1111', items: [{ id: 'item1', name: 'Burger', qty: 1, price: 100 }], total: 100, status: 'Completed', timestamp: 1700000000000 },
    { id: 'ord2', tokenId: '2222', items: [{ id: 'item2', name: 'Pizza', qty: 1, price: 200 }], total: 200, status: 'Completed', timestamp: 1600000000000 },
    { id: 'ord3', tokenId: '3333', items: [{ id: 'item3', name: 'Soda', qty: 1, price: 50 }], total: 50, status: 'Completed', timestamp: 1500000000000 }
];

// Mock basic shared state functions needed
const state = {
    getReviews: (itemId) => {
        if (itemId) return reviews.filter(r => r.itemId === itemId);
        return reviews;
    }
};

console.log("Starting Verification...\n");

orders.forEach(order => {
    console.log(`Processing Order #${order.id}...`);

    // Logic extracted from admin-history.html (UPDATED)
    const itemsHtml = order.items.map(item => {
        const reviews = state.getReviews(item.id);

        // Logic Start
        // improved matching: prefer same orderId, but allow fallback for legacy reviews (no orderId) if they match itemId
        let specificReview = reviews.find(r => String(r.orderId) === String(order.id));

        // Fallback for legacy data: if no review with orderId found, look for one without ANY orderId
        if (!specificReview) {
            specificReview = reviews.find(r => !r.orderId && String(r.itemId) === String(item.id));
        }
        // Logic End

        if (specificReview) {
            console.log(`  [PASS] Found review for item ${item.id}: "${specificReview.text}"`);
            return `Review: ${specificReview.text}`;
        } else {
            console.log(`  [FAIL] No review found for item ${item.id}`); // Changed to FAIL for visibility if expected
            return 'No Review';
        }
    }).join('\n');
});

console.log("\nVerification Complete.");
