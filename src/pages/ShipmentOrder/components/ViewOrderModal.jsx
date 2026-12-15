import { Package, Pencil, X } from "lucide-react";
import { formatDate, formatDateTime } from "../../../utils/helper";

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
  "on-hold": "bg-yellow-50 text-yellow-800 ring-yellow-200",
  cancelled: "bg-rose-50 text-rose-700 ring-rose-200",
  exception: "bg-red-50 text-red-700 ring-red-200",
};

function SectionTitle({ title, subtitle }) {
  return (
    <div className="mb-4 mt-6 border-t border-slate-100 pt-5 first:mt-0 first:border-t-0 first:pt-0">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-900">
        {title}
      </h3>
      {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
    </div>
  );
}

function DetailItem({ label, value }) {
  const display =
    value === null || value === undefined || value === "" ? "—" : String(value);

  return (
    <div className="min-w-0 rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-3">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-900">{display}</p>
    </div>
  );
}

function formatStatus(status) {
  if (!status) return "pending";
  return String(status).replace(/-/g, " ");
}

function formatTypeOfBox(typeOfBox) {
  if (!Array.isArray(typeOfBox) || !typeOfBox.length) return "—";

  return typeOfBox
    .map((item) => {
      if (typeof item === "string") return item;
      const type = item?.boxType || "—";
      const qty = item?.quantity ?? 1;
      return `${type} × ${qty}`;
    })
    .join(", ");
}

function yesNo(value) {
  if (value === true) return "Yes";
  if (value === false) return "No";
  return "—";
}

const ViewOrderModal = ({ viewOrder, setViewOrder, openEditModal }) => {
  if (!viewOrder) return null;

  const status = (viewOrder.status || "pending").toLowerCase();
  const statusClass =
    statusStyles[status] || "bg-slate-100 text-slate-600 ring-slate-200";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-[2px] sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setViewOrder(null);
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        className="flex max-h-[80vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
          <div className="min-w-0 pr-3">
            <div className="mb-2 inline-flex rounded-xl bg-slate-100 p-2 text-slate-700">
              <Package size={20} />
            </div>
            <h2 className="truncate text-xl font-semibold text-slate-900">
              {viewOrder.studyName || "Shipment Details"}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="text-sm text-slate-500">
                AWB:{" "}
                <span className="font-medium text-slate-700">
                  {viewOrder.airwayBillNumber || "—"}
                </span>
              </span>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset ${statusClass}`}
              >
                {formatStatus(status)}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const order = viewOrder;
                setViewOrder(null);
                openEditModal(order);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Pencil size={14} />
              Edit
            </button>
            <button
              type="button"
              onClick={() => setViewOrder(null)}
              className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-5 py-5 sm:px-7 sidebar-scroll">
          {/* Shipment information */}
          <SectionTitle title="Shipment information" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Study Name" value={viewOrder.studyName} />
            <DetailItem label="Airway Bill Number" value={viewOrder.airwayBillNumber} />
            <DetailItem label="Shipper" value={viewOrder.shipper} />
            <DetailItem label="Pickup Location" value={viewOrder.pickupLocation} />
            <DetailItem label="Origin" value={viewOrder.origin} />
            <DetailItem label="Consignee" value={viewOrder.consignee} />
            <DetailItem label="Dropoff Location" value={viewOrder.dropoffLocation} />
            <DetailItem label="Destination" value={viewOrder.destination} />
            <DetailItem label="Weight (kg)" value={viewOrder.weight} />
            <DetailItem label="Temperature" value={viewOrder.temperature} />
            <DetailItem
              label="Shipment Date"
              value={formatDate(viewOrder.shipmentDate)}
            />
            <DetailItem label="Status" value={formatStatus(viewOrder.status)} />
            <DetailItem
              label="Mode of Transport"
              value={viewOrder.modeOfTransport}
            />
            <DetailItem
              label="Shipment Direction"
              value={viewOrder.shipmentDirection}
            />
            <DetailItem
              label="Notify Users"
              value={
                Array.isArray(viewOrder.notifyUsers)
                  ? viewOrder.notifyUsers.join(", ")
                  : viewOrder.notifyUsers
              }
            />
            <div className="sm:col-span-2 lg:col-span-3">
              <DetailItem label="Description" value={viewOrder.description} />
            </div>
          </div>

          {/* Box & Dimensions */}
          <SectionTitle title="Box & Dimensions" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2 lg:col-span-3">
              <DetailItem
                label="Type of Box"
                value={formatTypeOfBox(viewOrder.typeOfBox)}
              />
            </div>
            <DetailItem label="No. of Pieces" value={viewOrder.pieceNo} />
            <DetailItem
              label="Length (cm)"
              value={viewOrder.dimension?.length ?? viewOrder.length}
            />
            <DetailItem
              label="Width (cm)"
              value={viewOrder.dimension?.width ?? viewOrder.width}
            />
            <DetailItem
              label="Height (cm)"
              value={viewOrder.dimension?.height ?? viewOrder.height}
            />
            <DetailItem
              label="Volumetric Weight (kg)"
              value={viewOrder.dimension?.volumetricWeight}
            />
            <DetailItem
              label="Declare Value"
              value={
                viewOrder.declareValue != null
                  ? `${viewOrder.declareValue} ${viewOrder.declareValueType || ""}`.trim()
                  : null
              }
            />
          </div>

          {/* Timeline */}
          <SectionTitle title="Timeline" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem
              label="Estimated Pickup Time"
              value={formatDateTime(viewOrder.estimatedPickupTime)}
            />
            <DetailItem
              label="Pickup Time"
              value={formatDateTime(viewOrder.pickupTime)}
            />
            <DetailItem
              label="Cut-off Time"
              value={formatDateTime(viewOrder.cutOffTime ?? viewOrder.cuttOffTime)}
            />
            <DetailItem
              label="Estimated Time of Departure"
              value={formatDateTime(viewOrder.estimatedTimeDeparture)}
            />
            <DetailItem
              label="Estimated Time of Arrival"
              value={formatDateTime(viewOrder.estimatedTimeArrival)}
            />
            <DetailItem
              label="Delivery Date & Time"
              value={formatDateTime(viewOrder.deliverDateTime)}
            />
            <DetailItem
              label="Departed as Planned"
              value={yesNo(viewOrder.departedAsPlanned)}
            />
            <DetailItem
              label="Arrived as Planned"
              value={yesNo(viewOrder.arrivedAsPlanned)}
            />
          </div>

          {/* Transport */}
          <SectionTitle title="Transport Detail" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem
              label="Driver Name"
              value={viewOrder.transportDetail?.driverName || viewOrder.driverName}
            />
            <DetailItem
              label="Vehicle Reg. No"
              value={
                viewOrder.transportDetail?.vehicleRegNo || viewOrder.vehicleRegNo
              }
            />
            <DetailItem
              label="Start KM"
              value={viewOrder.transportDetail?.startKM ?? viewOrder.startKM}
            />
            <DetailItem
              label="End KM"
              value={viewOrder.transportDetail?.endKM ?? viewOrder.endKM}
            />
            <DetailItem
              label="Transport ETD"
              value={formatDateTime(
                viewOrder.transportDetail?.estimatedTimeDeparture ||
                  viewOrder.transportEtd
              )}
            />
            <DetailItem
              label="Transport ETA"
              value={formatDateTime(
                viewOrder.transportDetail?.estimatedTimeArrival ||
                  viewOrder.transportEta
              )}
            />
          </div>

          {/* Record info */}
          <SectionTitle title="Record info" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Created By" value={viewOrder.createdBy?.name} />
            <DetailItem label="Created Email" value={viewOrder.createdBy?.email} />
            <DetailItem
              label="Created At"
              value={formatDateTime(viewOrder.createdAt)}
            />
            <DetailItem
              label="Updated At"
              value={formatDateTime(viewOrder.updatedAt)}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-7">
          <button
            type="button"
            onClick={() => setViewOrder(null)}
            className="h-11 cursor-pointer rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
        </div>
      </section>
    </div>
  );
};

export default ViewOrderModal;