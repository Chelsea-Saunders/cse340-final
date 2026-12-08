// valid db order statu options
export const ORDER_STATUSES = Object.freeze([
    'pending',
    'processing',
    'shipped',
    'delivered',
    'cancelled'
]);

// order status display
export const ORDER_STATUS_LABELS = Object.freeze({
    pending: 'Order Placed',
    processing: 'Preparing for Shipment',
    shipped: 'Shipped',
    delivered: 'Order Completed',
    cancelled: 'Order Cancelled'
});

// allowed transaction statuses
export const ORDER_STATUS_TRANSITIONS = Object.freeze({
    pending: Object.freeze(['processing', 'cancelled']),
    processing: Object.freeze(['shipped', 'cancelled']),
    shipped: Object.freeze(['delivered']),
    delivered: Object.freeze([]),
    cancelled: Object.freeze([])
});

// staff action button labels
export const ORDER_STATUS_ACTIONS = Object.freeze({
    processing: 'Prepare Order',
    shipped: 'Mark as shipped',
    delivered: 'Mark as completed',
    cancelled: 'Cancel Order'
});

// validate order status
export const isValidOrderStatus = (status) => {
    return ORDER_STATUSES.includes(status);
};

// get allowed statuses
export const getAllowedOrderStatuses = (currentStatus) => {
    if (!isValidOrderStatus(currentStatus)) {
        return [];
    }

    return ORDER_STATUS_TRANSITIONS[currentStatus];
};

// validate a status transition
export const canTransitionOrderStatus = (
    currentStatus,
    newStatus
) => {
    return getAllowedOrderStatuses(currentStatus)
        .includes(newStatus);
};