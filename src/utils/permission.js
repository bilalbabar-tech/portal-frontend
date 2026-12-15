export const hasModuleAccess = (permissions, user, module, action = "view") => {
    if (!permissions || !module) return false;

    // Role permissions
    const roleActions = permissions[module] || [];

    // Additional granted permissions
    const additionalGrants = user?.additionalPermissions?.grant || [];

    const additionalActions = additionalGrants
        .filter((grant) => grant.module === module)
        .flatMap((grant) => grant.actions || []);

    // Combine both permissions
    const allowedActions = [
        ...roleActions,
        ...additionalActions
    ];

    return allowedActions.includes(action);
};