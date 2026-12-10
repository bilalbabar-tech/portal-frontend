const createUserPermissionApi = (api) => {
    const getUserOverrides = async (userId) => api.get(`/api/user-permissions/${userId}/overrides`);
    const updateUserOverrides = async ({ userId, grant, revoke }) =>
        api.put(`/api/user-permissions/${userId}/overrides`, { grant, revoke });
    const updateUserRole = async ({ userId, roleId }) =>
        api.put(`/api/user-permissions/${userId}/role`, { roleId });

    return { getUserOverrides, updateUserOverrides, updateUserRole };
};

export default createUserPermissionApi;