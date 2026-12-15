const createShipmentOrderApi = (api) => {
    const getShipmentOrders = async (query) => api.get(`/api/shipment-order?page=${query.page || 1}&limit=${query.limit || 10}&pickupTime=${query.pickupTime}&shipmentDirection=${query.shipmentDirection}`);
    const createShipmentOrder = async (body) => api.post(`/api/shipment-order`, body);
    const updateShipmentOrder = async (id, payload) => api.put(`/api/shipment-order/${id}`, payload);
    const getAnalyticsOverview = async (params) => api.get(`/api/shipment-order/analytics/overview`, { params });

    return {
        getShipmentOrders,
        createShipmentOrder,
        updateShipmentOrder,
        getAnalyticsOverview,
    };
};

export default createShipmentOrderApi;
