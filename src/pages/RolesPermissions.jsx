import React, { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Plus, Save, Edit2, Trash2, Loader2, ShieldCheck, TrendingUp } from "lucide-react";
import apis from "../apis";
import { ACTION_LIST, groupedModules, GROUP_LABELS } from "../constant/modules.js";
import { toast } from "react-toastify";
import ModalWrapper from "../components/ModalWrapper.jsx";
import { useGetProfile } from "../hooks/useGetProfile.js";
import { useSelector } from "react-redux";

const emptyRole = { id: null, name: "", permissions: {} };

export default function RolesPermissions() {
  const [activeTab, setActiveTab] = useState("roles"); // "roles" | "employee-access"
  console.log("groupedModules", groupedModules)

  return (
    <div className="space-y-6 text-slate-800">
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
          <TrendingUp size={16} /> Administartion <span className="text-slate-300">/</span>{" "}
          <span className="text-slate-700">Roles-Permissions</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          Roles & Permissions
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Access Control, Defines who can view, edit, delete, or add data and resources.
        </p>
      </div>

      <div className="inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1.5">
        <button
          onClick={() => setActiveTab("roles")}
          className={`cursor-pointer px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${activeTab === "roles"
            ? "bg-slate-900 text-white shadow-lg shadow-slate-900/10"
            : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            }`}
        >
          Roles
        </button>

        <button
          onClick={() => setActiveTab("employee-access")}
          className={`cursor-pointer px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${activeTab === "employee-access"
            ? "bg-slate-900 text-white shadow-lg shadow-slate-900/10"
            : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            }`}
        >
          Employee Access
        </button>
      </div>

      {activeTab === "roles" ? <RolesTab /> : <EmployeeAccessTab />}
    </div>
  );
}

/* ============================================================
   TAB 1 — ROLES: list, create, edit, delete
   ============================================================ */
function RolesTab() {
  const [roles, setRoles] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentRole, setCurrentRole] = useState(emptyRole);
  const [formError, setFormError] = useState("");
  const { getProfile } = useGetProfile();
  const { user } = useSelector(
    (state) => state.auth
  );

  const { mutate: mutateFetchRoles, isPending: isLoadingRoles } = useMutation({
    mutationFn: (value) => apis.getAllRoles(value),
    onError: (error) => {
      console.error("error--fetch-roles", error);
    },
    onSuccess: ({ data }) => {
      setRoles(data.data || []);
    },
  });

  const { mutate: mutateCreateRole, isPending: isCreating } = useMutation({
    mutationFn: (payload) => apis.createRole(payload),
    onError: (error) => {
      setFormError(error?.response?.data?.message || "Role create nahi ho saka.");
      toast.error("Role creation has been failed.");
    },
    onSuccess: ({ data }) => {
      mutateFetchRoles("logistics-portal");
      closeModal();
      toast.success(data?.message)
    },
  });

  const { mutate: mutateUpdateRole, isPending: isUpdating } = useMutation({
    mutationFn: (payload) => apis.updateRole(payload),
    onError: (error) => setFormError(error?.response?.data?.message || "Role update nahi ho saka."),
    onSuccess: ({ data }) => {
      if (user.role._id == currentRole.id) {
        getProfile()
      }
      mutateFetchRoles("logistics-portal");
      closeModal();
      toast.success(data?.message);
    },
  });

  const { mutate: mutateDeleteRole } = useMutation({
    mutationFn: (roleId) => apis.deleteRole(roleId),
    onError: (error) => console.error("error--delete-role", error),
    onSuccess: ({ data }) => {
      mutateFetchRoles("logistics-portal");
      toast.success(data?.message);
    }
  });

  useEffect(() => {
    mutateFetchRoles("logistics-portal");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isSaving = isCreating || isUpdating;

  function openCreateModal() {
    setCurrentRole(emptyRole);
    setFormError("");
    setIsEditMode(false);
    setIsModalOpen(true);
  }

  function openEditModal(role) {
    // permissions array -> object map mein convert karein (checkbox render ke liye asaan)
    const permissionsObject = {};
    role.permissions.forEach((p) => {
      permissionsObject[p.module] = p.actions;
    });

    setCurrentRole({ id: role._id, name: role.name, permissions: permissionsObject });
    setFormError("");
    setIsEditMode(true);
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setCurrentRole(emptyRole);
    setFormError("");
  }

  function toggleAction(moduleKey, action) {
    setCurrentRole((prev) => {
      const currentActions = prev.permissions[moduleKey] || [];
      const hasAction = currentActions.includes(action);

      const updatedActions = hasAction
        ? currentActions.filter((a) => a !== action)
        : [...currentActions, action];

      return {
        ...prev,
        permissions: { ...prev.permissions, [moduleKey]: updatedActions },
      };
    });
  }

  function saveRole() {
    if (!currentRole.name.trim()) {
      setFormError("Role ka naam required hai.");
      return;
    }

    // object -> array of {module, actions} — backend ka expected format
    const permissionsArray = Object.entries(currentRole.permissions)
      .filter(([, actions]) => actions.length > 0)
      .map(([module, actions]) => ({ module, actions }));

    const payload = { name: currentRole.name.trim(), permissions: permissionsArray };

    if (isEditMode) {
      mutateUpdateRole({ roleId: currentRole.id, ...payload });
    } else {
      mutateCreateRole(payload);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          onClick={openCreateModal}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-700"
        >
          <Plus size={18} />
          Add New Role
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {isLoadingRoles ? (
          <div className="col-span-full py-14 text-center text-slate-500">
            <Loader2 className="mx-auto animate-spin text-slate-700" size={26} />
            <p className="mt-3 text-sm">Loading...</p>
          </div>
        ) : roles.length === 0 ? (
          <div className="col-span-full py-14 text-center text-slate-500">
            No any roles.
          </div>
        ) : (
          roles.map((role) => (
            <div
              key={role._id}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm transition-all duration-300 hover:border-slate-300 hover:shadow-slate-900/5"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
                    <ShieldCheck size={20} className="text-slate-700" />
                  </div>

                  <div>
                    <p className="font-semibold text-slate-900">{role.name}</p>

                    {role.isSystemRole && (
                      <span className="text-xs text-slate-500">System Role</span>
                    )}
                  </div>
                </div>

                {!role.isSystemRole && (
                  <div className="flex gap-1">
                    <button
                      onClick={() => openEditModal(role)}
                      className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                    >
                      <Edit2 size={16} />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {role.permissions.slice(0, 4).map((p) => (
                  <span
                    key={p.module}
                    className="px-3 py-1 bg-slate-50 border border-slate-100 rounded-full text-xs text-slate-700"
                  >
                    {p.module}
                  </span>
                ))}

                {role.permissions.length > 4 && (
                  <span className="px-3 py-1 bg-slate-50 border border-slate-100 rounded-full text-xs text-slate-500">
                    +{role.permissions.length - 4} more
                  </span>
                )}

                {role.permissions.length === 0 && (
                  <span className="text-xs text-slate-500">
                    There is no any permissions set.
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {
        isModalOpen && (
          <ModalWrapper
            size="max-w-5xl"
            setIsModalOpen={closeModal}
            title={
              isEditMode
                ? "Edit Role"
                : "Add New Role"
            }
          >
            <div className="p-6 space-y-6 overflow-y-auto">
              <div>
                <label className="block text-sm text-slate-500 mb-2">Role Name</label>
                <input
                  type="text"
                  value={currentRole.name}
                  onChange={(e) => setCurrentRole({ ...currentRole, name: e.target.value })}
                  placeholder="e.g. Sales Manager"
                  disabled={isEditMode && roles.find((r) => r._id === currentRole.id)?.isSystemRole}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-slate-400 focus:ring-4 focus:ring-slate-100 disabled:bg-slate-50 disabled:text-slate-500"
                />
              </div>

              <div>
                <p className="text-sm text-slate-500 mb-3">Module-wise Permissions</p>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full min-w-[620px] text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="text-left px-4 py-3 font-medium text-slate-500">Module</th>
                        {ACTION_LIST.map((action) => (
                          <th key={action} className="px-3 py-3 text-center font-medium text-slate-500 capitalize">
                            {action}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(groupedModules).map(([groupName, modules]) => (
                        <React.Fragment key={groupName}>
                          {/* Group Subheading */}
                          <tr className="border-y border-slate-200 bg-slate-50">
                            <td
                              colSpan={ACTION_LIST.length + 1}
                              className="px-4 py-3 font-semibold text-slate-700 text-sm"
                            >
                              {GROUP_LABELS[groupName] || groupName}
                            </td>
                          </tr>

                          {/* Modules inside group */}
                          {modules.map((module) => {
                            console.log("module", module)
                            return (
                              <tr
                                key={module.key}
                                className="border-b border-slate-100 hover:bg-slate-50 transition-colors duration-200"
                              >
                                <td className="px-4 py-3 text-slate-700">
                                  {module.label}
                                </td>

                                {ACTION_LIST.map((action) => {
                                  const checked = (
                                    currentRole.permissions[module.key] || []
                                  ).includes(action);

                                  return (
                                    <td
                                      key={action}
                                      className="px-3 py-3 text-center"
                                    >
                                      <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => toggleAction(module.key, action)}
                                        className="w-4 h-4 cursor-pointer accent-slate-900"
                                      />
                                    </td>
                                  );
                                })}
                              </tr>
                            )
                          })}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {formError && <p className="text-sm text-rose-600">{formError}</p>}
            </div>
            <div className="flex shrink-0 gap-3 border-t border-slate-100 bg-white px-5 py-4 sm:px-6">
              <button onClick={closeModal} className="h-11 flex-1 cursor-pointer rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50">
                Cancel
              </button>
              <button
                onClick={saveRole}
                disabled={isSaving}
                className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                {isEditMode ? "Update Role" : "Add Role"}
              </button>
            </div>
          </ModalWrapper>
        )
      }
    </div>
  );
}

/* ============================================================
   TAB 2 — EMPLOYEE ACCESS: kisi ek employee ka role assign
   karna + individual grant/revoke overrides dena
   ============================================================ */
function EmployeeAccessTab() {
  const [employees, setEmployees] = useState([]);
  const [roles, setRoles] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [overrides, setOverrides] = useState({ grant: {}, revoke: {} });
  const { getProfile } = useGetProfile();

  const { mutate: mutateFetchEmployees, isPending: isLoadingEmployees } = useMutation({
    mutationFn: (query) => apis.fetchEmpRolePermissions(query),
    onError: (error) => {
      console.error("error--fetch-employees", error);
    },
    onSuccess: ({ data }) => {
      setEmployees(data.data || []);
    },
  });

  const { mutate: mutateFetchRoles } = useMutation({
    mutationFn: () => apis.getAllRoles(),
    onError: (error) => console.error("error--fetch-roles", error),
    onSuccess: ({ data }) => setRoles(data.data || []),
  });

  const { mutate: mutateFetchOverrides, isPending: isLoadingOverrides } = useMutation({
    mutationFn: (userId) => apis.getUserOverrides(userId),
    onError: (error) => console.error("error--fetch-overrides", error),
    onSuccess: ({ data }) => {
      const grantObject = {};
      const revokeObject = {};
      (data.data.grant || []).forEach((p) => (grantObject[p.module] = p.actions));
      (data.data.revoke || []).forEach((p) => (revokeObject[p.module] = p.actions));
      setOverrides({ grant: grantObject, revoke: revokeObject });
    },
  });

  const { mutate: mutateUpdateRole, isPending: isSavingRole } = useMutation({
    mutationFn: (payload) => apis.updateUserRole(payload),
    onError: (error) => console.error("error--update-user-role", error),
    onSuccess: () => {
      getProfile();
      toast.success("Role assigned successfully")
    }
  });

  const { mutate: mutateUpdateOverrides, isPending: isSavingOverrides } = useMutation({
    mutationFn: (payload) => apis.updateUserOverrides(payload),
    onError: (error) => console.error("error--update-overrides", error),
    onSuccess: () => {
      getProfile();
      toast.success("Permission overrides saved successfully.");
    }
  });

  useEffect(() => {
    mutateFetchEmployees({ page: 1, limit: 100 });
    mutateFetchRoles("logistics-portal");
  }, []);

  function selectEmployee(employeeId) {
    setSelectedEmployeeId(employeeId);
    const employee = employees.find((e) => e.id === employeeId || e._id === employeeId);
    setSelectedRoleId(employee?.role?._id || employee?.role || "");
    setOverrides({ grant: {}, revoke: {} });

    if (employeeId) {
      mutateFetchOverrides(employeeId);
    }
  }

  function toggleOverrideAction(type, moduleKey, action) {
    setOverrides((prev) => {
      const currentActions = prev[type][moduleKey] || [];
      const hasAction = currentActions.includes(action);
      const updatedActions = hasAction
        ? currentActions.filter((a) => a !== action)
        : [...currentActions, action];

      return {
        ...prev,
        [type]: { ...prev[type], [moduleKey]: updatedActions },
      };
    });
  }

  function saveRoleAssignment() {
    if (!selectedEmployeeId || !selectedRoleId) return;
    mutateUpdateRole({ userId: selectedEmployeeId, roleId: selectedRoleId });
  }

  function saveOverrides() {
    if (!selectedEmployeeId) return;

    const grantArray = Object.entries(overrides.grant)
      .filter(([, actions]) => actions.length > 0)
      .map(([module, actions]) => ({ module, actions }));

    const revokeArray = Object.entries(overrides.revoke)
      .filter(([, actions]) => actions.length > 0)
      .map(([module, actions]) => ({ module, actions }));

    mutateUpdateOverrides({ userId: selectedEmployeeId, grant: grantArray, revoke: revokeArray });
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-slate-500 mb-2">
              Select an Employee
            </label>

            <select
              value={selectedEmployeeId}
              onChange={(e) => selectEmployee(e.target.value)}
              className="h-11 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
            >
              <option value="">Select Employee</option>
              {employees.map((emp) => (
                <option key={emp.id || emp._id} value={emp.id || emp._id}>
                  {emp.name || `${emp.firstName} ${emp.lastName}`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-slate-500 mb-2">
              Base Role
            </label>

            <div className="flex gap-2">
              <select
                value={selectedRoleId}
                onChange={(e) => setSelectedRoleId(e.target.value)}
                disabled={!selectedEmployeeId}
                className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100 disabled:bg-slate-50 disabled:text-slate-500"
              >
                <option value="">Select Role</option>
                {roles.map((role) => (
                  <option key={role._id} value={role._id}>
                    {role.name}
                  </option>
                ))}
              </select>

              <button
                onClick={saveRoleAssignment}
                disabled={!selectedEmployeeId || !selectedRoleId || isSavingRole}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSavingRole && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                Assign
              </button>
            </div>
          </div>
        </div>
      </div>

      {selectedEmployeeId && selectedRoleId && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm">
          <div>
            <h3 className="font-semibold text-slate-900">
              Individual Overrides (Exceptions)
            </h3>

            <p className="text-md text-slate-500 mt-1">
              Grant additional permissions or remove specific access for this employee beyond the default permissions assigned to their role.
            </p>
          </div>

          {isLoadingOverrides ? (
            <div className="py-10 text-center text-slate-500">
              <Loader2
                className="mx-auto animate-spin text-slate-700"
                size={24}
              />
            </div>
          ) : (
            <>
              <div className="max-h-64 overflow-y-auto custom-sidebar-scroll">
                <OverrideTable
                  title="Grant Additional Access"
                  accent="text-emerald-700"
                  overrides={overrides.grant}
                  onToggle={(moduleKey, action) =>
                    toggleOverrideAction("grant", moduleKey, action)
                  }
                />
              </div>

              <button
                onClick={saveOverrides}
                disabled={isSavingOverrides}
                className="mt-5 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSavingOverrides ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <Save size={20} />
                )}

                Additional Access
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// Chhota reusable table — grant aur revoke dono ke liye same UI
function OverrideTable({ title, accent, overrides, onToggle }) {
  return (
    <div>
      <p className={`text-sm font-medium mb-3 ${accent}`}>{title}</p>
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="text-left px-4 py-3 font-medium text-slate-500">Modules</th>
              {ACTION_LIST.map((action) => (
                <th key={action} className="px-3 py-3 text-center font-medium text-slate-500 capitalize">
                  {action}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {Object.entries(groupedModules).map(([groupName, modules]) => (
              <React.Fragment key={groupName}>
                {/* Group Subheading */}
                <tr className="bg-slate-100">
                  <td
                    colSpan={ACTION_LIST.length + 1}
                    className="px-4 py-3 text-sm font-semibold text-slate-700"
                  >
                    {GROUP_LABELS[groupName] || groupName}
                  </td>
                </tr>

                {/* Group Modules */}
                {modules.map((module) => (
                  <tr key={module.key} className="hover:bg-slate-50">
                    <td className="px-4 py-3">{module.label}</td>

                    {ACTION_LIST.map((action) => {
                      const checked = (overrides[module.key] || []).includes(action);

                      return (
                        <td key={action} className="px-3 py-3 text-center">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => onToggle(module.key, action)}
                            className="h-4 w-4 cursor-pointer accent-slate-900"
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}