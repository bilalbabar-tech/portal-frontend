const createEmployeeApi = (api) => {
  const fetchEmployees = async (query) => api.get(`/api/employee?page=${query.page || 1}&limit=${query.limit || 10}`);
  const fetchEmpRolePermissions = async () => api.get(`/api/employee/fetch-emp-role-permissions`);

  return {
    fetchEmployees,
    fetchEmpRolePermissions
  };
};

export default createEmployeeApi;
