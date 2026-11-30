// calculate item count
export const getCartItemCount = (cart) => {
    return cart.reduce(
        (total, item) => total + item.quantity,
        0
    );
};

// calculate cart total
export const getCartTotal = (items) => {
    const totalCents = items.reduce(
        (total, item) => 
            total + Math.round(item.price * 100) * item.quantity,
        0
    );
    return totalCents / 100;
};

// take a shapshot of cart
export const createCartSnapshot = (items) => {
    return items.map(item => ({
        reservationId: String(item.reservationId),
        productId: item.id,
        quantity: item.quantity,
        price: item.price,
        name: item.name,
        expiresAt: new Date(item.expiresAt).toISOString()
    }));
};