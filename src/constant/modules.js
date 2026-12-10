// constants/modules.js
export const MODULE_LIST = [
  // { key: "employee-evaluation-form", label: "Evaluation Form", module: "General Modules" },
  // { key: "admin-inventory", label: "Inventory", module: "Admin Modules" },
  // { key: "administartion-roles-permissions", label: "Roles & Permissions", module: "Administration Modules" },

  { key: "operations-shipment-order", label: "Shipment Order", module: "Operations Modules" },
  { key: "operations-shipment-analytics", label: "Shipment Analytics", module: "Operations Modules" },
];

export const ACTION_LIST = ["view", "create", "edit"];

export const groupedModules = MODULE_LIST.reduce((groups, module) => {
  const groupName = module.module || "General";

  if (!groups[groupName]) {
    groups[groupName] = [];
  }

  groups[groupName].push(module);

  return groups;
}, {});

export const GROUP_LABELS = {
  "Operations Modules": "Operations Modules",
};