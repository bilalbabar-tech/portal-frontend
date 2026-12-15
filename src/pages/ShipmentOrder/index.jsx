import { useCallback, useEffect, useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  Plus,
  Package,
  LoaderCircle,
  RefreshCw,
  ClipboardList,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Pencil,
  CircleCheck,
  Printer,
} from "lucide-react";
import { useSelector } from "react-redux";
import apis from "../../apis";
import { PAGE_SIZE, STATUS_OPTIONS } from "./constant";
import { calcVolumetricWeight, formatDate } from "../../utils/helper";
import ViewOrderModal from "./components/ViewOrderModal";
import CreateAndEditOrderModal from "./components/CreateAndEditOrderModal";
import StatsCard from "../../components/StatsCard";
import AirwayBillPrint from "./components/AirwayBillPrint";

const inputClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-slate-400 focus:ring-4 focus:ring-slate-100 disabled:bg-slate-50 disabled:text-slate-500";

const statusStyles = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  draft: "bg-slate-100 text-slate-600 ring-slate-200",
  booked: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  "pickup-scheduled": "bg-sky-50 text-sky-700 ring-sky-200",
  "picked-up": "bg-cyan-50 text-cyan-700 ring-cyan-200",
  "in-progress": "bg-blue-50 text-blue-700 ring-blue-200",
  "in-transit": "bg-violet-50 text-violet-700 ring-violet-200",
  "at-destination": "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200",
  "out-for-delivery": "bg-orange-50 text-orange-700 ring-orange-200",
  delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  "on-hold": "bg-yellow-50 text-yellow-700 ring-yellow-200",
  cancelled: "bg-rose-50 text-rose-700 ring-rose-200",
  exception: "bg-red-50 text-red-700 ring-red-200",
};

const getOrdersFromResponse = (response) => {
  const payload = response?.data?.data ?? response?.data ?? {};
  return {
    rows: Array.isArray(payload.data) ? payload.data : [],
    pagination: payload.pagination ?? null,
  };
};

export default function index() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [viewOrder, setViewOrder] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [shipmentDirection, setShipmentDirection] = useState("import");
  const [printOrder, setPrintOrder] = useState(null);

  const { user } = useSelector((state) => state.auth);

  const { mutate: fetchOrders, isPending: loading } = useMutation({
    mutationFn: ({ page = 1, limit = PAGE_SIZE, date = "", direction = shipmentDirection } = {}) =>
      apis.getShipmentOrders({
        page,
        limit,
        shipmentDirection: direction,
        ...(date && { pickupTime: date }),
      }),
    onSuccess: (response, variables) => {
      const { rows, pagination } = getOrdersFromResponse(response);
      setOrders(rows);
      setPagination(pagination);
      setPage(pagination?.currentPage ?? variables?.page ?? 1);
    },
    onError: () => toast.error("Unable to load shipment orders."),
  });

  const { mutate: createOrder, isPending: creating } = useMutation({
    mutationFn: (payload) => apis.createShipmentOrder(payload),
    onSuccess: () => {
      toast.success("Shipment order created successfully.");
      closeModal();
      fetchOrders({ page: 1, date: selectedDate });
    },
    onError: (err) => {
      toast.error(err || "Unable to create shipment order.");
    },
  });

  const { mutate: updateOrder, isPending: updating } = useMutation({
    mutationFn: ({ id, payload }) => apis.updateShipmentOrder(id, payload),
    onSuccess: () => {
      toast.success("Shipment order updated successfully.");
      closeModal();
      fetchOrders({ page, date: selectedDate });
    },
    onError: () => toast.error("Unable to update shipment order."),
  });

  const { mutate: updateStatus, isPending: statusUpdating } = useMutation({
    mutationFn: ({ id, status }) => apis.updateShipmentOrder(id, { status }),
    onSuccess: () => {
      toast.success("Status updated successfully.");
      fetchOrders({ page, date: selectedDate });
    },
    onError: () => toast.error("Unable to update status."),
  });

  const submitting = creating || updating || statusUpdating;

  useEffect(() => {
    fetchOrders({ page: 1, date: selectedDate, direction: shipmentDirection });
  }, [shipmentDirection, selectedDate]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return orders;

    return orders.filter((order) =>
      [
        order.studyName,
        order.airwayBillNumber,
        order.shipper,
        order.consignee,
        order.origin,
        order.destination,
        order.status,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    );
  }, [orders, search]);

  const openCreateModal = () => {
    setEditingOrder(null);
    setModalOpen(true);
  };

  const openEditModal = (order) => {
    setEditingOrder(order);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingOrder(null);
  };

  const handleDirectionChange = (direction) => {
    if (direction === shipmentDirection) return;
    setShipmentDirection(direction);
    setPage(1);
  };

  const buildPayload = (values) => {
    const volumetricWeight = calcVolumetricWeight(
      values.length,
      values.width,
      values.height,
      values.pieceNo
    );

    const payload = {
      studyName: values.studyName,
      airwayBillNumber: values.airwayBillNumber,
      shipper: values.shipper,
      pickupLocation: values.pickupLocation,
      origin: values.origin,
      consignee: values.consignee,
      dropoffLocation: values.dropoffLocation,
      destination: values.destination,
      pieceNo: Number(values.pieceNo),
      weight: Number(values.weight),
      description: values.description,
      temperature: values.temperature,
      shipmentDate: values.shipmentDate || null,
      status: values.status,
      modeOfTransport: values.modeOfTransport,
      shipmentDirection: values.shipmentDirection,
      // typeOfBox: values.typeOfBox,
      typeOfBox: (values.typeOfBox || []).map((item) => ({
        boxType: item.boxType,
        quantity: Number(item.quantity),
      })),
      dimension: {
        length: Number(values.length),
        width: Number(values.width),
        height: Number(values.height),
        volumetricWeight,
      },
      declareValue: Number(values.declareValue),
      declareValueType: values.declareValueType,
      estimatedPickupTime: values.estimatedPickupTime || null,
      pickupTime: values.pickupTime || null,
      cutOffTime: values.cutOffTime || null,
      estimatedTimeDeparture: values.estimatedTimeDeparture || null,
      estimatedTimeArrival: values.estimatedTimeArrival || null,
      deliverDateTime: values.deliverDateTime || null,
      // notifyUsers: values.notifyUsers
      //   .split(",")
      //   .map((e) => e.trim())
      //   .filter(Boolean),
      transportDetail: {
        driverName: values.driverName || "",
        vehicleRegNo: values.vehicleRegNo || "",
        startKM: values.startKM !== "" ? Number(values.startKM) : null,
        endKM: values.endKM !== "" ? Number(values.endKM) : null,
        estimatedTimeArrival: values.transportEta || null,
        estimatedTimeDeparture: values.transportEtd || null,
      },
    };

    if (editingOrder) {
      payload.departedAsPlanned = Boolean(values.departedAsPlanned);
      payload.arrivedAsPlanned = Boolean(values.arrivedAsPlanned);
    }

    return payload;
  };

  const handleSubmit = useCallback(
    (values, { resetForm }) => {
      const payload = buildPayload(values);

      if (editingOrder) {
        updateOrder(
          { id: editingOrder._id, payload },
          { onSuccess: () => resetForm() }
        );
      } else {
        createOrder(
          {
            ...payload,
            createdBy: {
              name: user?.employeeId?.name,
              email: user?.employeeId?.email,
              employeeId: user?.employeeId?._id,
            },
          },
          { onSuccess: () => resetForm() }
        );
      }
    },
    [editingOrder, createOrder, updateOrder, user]
  );

  const handleStatusChange = (orderId, newStatus) => {
    updateStatus({ id: orderId, status: newStatus });
  };

  const totalPages = pagination?.totalPages ?? 1;
  const totalOrders = pagination?.totalDocs ?? orders.length;

  useEffect(() => {
    if (!printOrder) return;
    const clear = () => setPrintOrder(null);
    window.addEventListener("afterprint", clear);
    const t = setTimeout(() => window.print(), 300);
    return () => {
      clearTimeout(t);
      window.removeEventListener("afterprint", clear);
    };
  }, [printOrder]);

  return (
    <div className="min-h-full space-y-6 text-slate-800">
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
            <Package size={16} /> Operations <span className="text-slate-300">/</span>{" "}
            <span className="text-slate-700">Shipment Orders</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Shipment Orders
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Create, edit and manage shipment order details.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-700"
        >
          <Plus size={18} /> Add Shipment Order
        </button>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 min-[425px]:grid-cols-2 min-[1024px]:grid-cols-4">
        <StatsCard
          title="Total Orders"
          value={totalOrders}
          icon={<Package size={18} />}
          color="#6366f1"
        />
        <StatsCard
          title="Pending Orders"
          value={orders.filter((o) => (o.status || "pending").toLowerCase() === "pending").length}
          icon={<LoaderCircle size={18} />}
          color="#f43f5e"
        />
        <StatsCard
          title="In Progress"
          value={orders.filter((o) => (o.status || "").toLowerCase() === "in-progress").length}
          icon={<ClipboardList size={18} />}
          color="#3b82f6"
        />
        <StatsCard
          title="Completed Orders"
          value={orders.filter((o) => (o.status || "").toLowerCase() === "completed").length}
          icon={<CircleCheck size={18} />}
          color="#10b981"
        />
      </div>

      {/* Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Header + filters */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:px-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">All shipment orders</h2>
              <p className="mt-1 text-xs text-slate-500">
                Filter by import/export and shipment date. Click a row for details.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Date */}
              <div className="relative inline-flex h-11 w-14 items-center justify-center rounded-xl border border-slate-200">
                <CalendarDays size={20} className="pointer-events-none text-slate-700" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  aria-label="Select date"
                  className="absolute inset-0 h-full w-full opacity-0 pr-4.5"
                />
              </div>

              {selectedDate && (
                <button
                  type="button"
                  onClick={() => setSelectedDate("")}
                  className="h-11 cursor-pointer rounded-xl border border-slate-200 px-3 text-sm text-slate-600 hover:bg-slate-50"
                >
                  Clear date
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  fetchOrders({
                    page,
                    date: selectedDate,
                    direction: shipmentDirection,
                  })
                }
                disabled={loading}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              </button>
            </div>
          </div>

          {/* Import / Export tabs — ek hamesha active */}
          <div className="inline-flex justify-center w-full gap-2">
            {[
              { value: "import", label: "Import" },
              { value: "export", label: "Export" },
              { value: "domestic", label: "Domestic" },
            ].map((tab) => {
              const active = shipmentDirection === tab.value;
              return (
                <div className="border border-slate-200 bg-slate-50 rounded-xl">
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => handleDirectionChange(tab.value)}
                    className={`flex-1 cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold transition-colors sm:flex-none ${active
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                      }`}
                  >
                    {tab.label}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px] text-left">
            <thead className="bg-slate-50/80">
              <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {[
                  "#",
                  "Shipment",
                  "AWB Number",
                  "Shipper / Consignee",
                  "Route",
                  "Mode",
                  "Pieces / Weight",
                  "Shipment Date",
                  "Status",
                  "Actions",
                ].map((heading) => (
                  <th key={heading} className="px-5 py-3.5 text-center">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={10} className="px-5 py-16 text-center">
                    <LoaderCircle size={24} className="mx-auto animate-spin text-slate-400" />
                    <p className="mt-3 text-sm text-slate-500">Loading shipment orders...</p>
                  </td>
                </tr>
              ) : !filteredOrders.length ? (
                <tr>
                  <td colSpan={10} className="px-5 py-16 text-center">
                    <Package size={24} className="mx-auto text-slate-400" />
                    <p className="mt-3 text-sm font-medium">
                      {search || selectedDate
                        ? "No matching shipment orders"
                        : `No ${shipmentDirection} shipment orders yet`}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order, i) => {
                  const status = (order.status || "pending").toLowerCase();
                  const rowNumber =
                    ((pagination?.currentPage ?? page) - 1) * PAGE_SIZE + i + 1;

                  return (
                    <tr
                      key={order._id}
                      onClick={() => setViewOrder(order)}
                      className="cursor-pointer text-center hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4 text-sm text-slate-500">{rowNumber}</td>
                      <td className="px-5 py-4">
                        <p className="max-w-48 truncate text-sm font-semibold text-slate-900">
                          {order.studyName || "Untitled"}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-sm font-medium">
                        {order.airwayBillNumber || "—"}
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium">{order.shipper || "—"}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          To: {order.consignee || "—"}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm">{order.origin || "—"}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          To: {order.destination || "—"}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700">
                          {order.modeOfTransport || "—"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm">
                        <div>{order.pieceNo ?? "—"} pcs</div>
                        <div className="mt-1 text-xs text-slate-500">
                          {order.weight ?? "—"} kg
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {formatDate(order.shipmentDate || order.createdAt)}
                      </td>
                      <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={status}
                          disabled={statusUpdating}
                          onChange={(e) => handleStatusChange(order._id, e.target.value)}
                          className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold capitalize outline-none ring-1 ring-inset ${statusStyles[status] ||
                            "bg-slate-100 text-slate-600 ring-slate-200"
                            }`}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt.replace(/-/g, " ")}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => openEditModal(order)}
                          className="mx-0.5 my-1 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {setPrintOrder(order); toast.info("Opening print preview...");}}
                          className="mx-0.5 my-1 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Printer size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>
            Showing {filteredOrders.length} of {totalOrders} orders
            {pagination?.currentDataRange ? ` · ${pagination.currentDataRange}` : ""}
            {" · "}
            <span className="font-medium capitalize text-slate-700">{shipmentDirection}</span>
          </span>
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <span>
              Page {pagination?.currentPage ?? page} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() =>
                fetchOrders({
                  page: Math.max(1, page - 1),
                  date: selectedDate,
                  direction: shipmentDirection,
                })
              }
              disabled={loading || !pagination?.hasPrevPage}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() =>
                fetchOrders({
                  page: Math.min(totalPages, page + 1),
                  date: selectedDate,
                  direction: shipmentDirection,
                })
              }
              disabled={loading || !pagination?.hasNextPage}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* View Details Modal */}
      {viewOrder && (
        <ViewOrderModal viewOrder={viewOrder} setViewOrder={setViewOrder} openEditModal={openEditModal} />
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <CreateAndEditOrderModal closeModal={closeModal} editingOrder={editingOrder} submitting={submitting} handleSubmit={handleSubmit} />
      )}

      {printOrder && (
        <div className="print-only text-center">
          <AirwayBillPrint shipment={printOrder} />
        </div>
      )}

    </div>
  );
}