import { Field, Formik, Form, FieldArray } from 'formik';
import { LoaderCircle, Package, Pencil, Plus, X, ChevronDown, Trash2 } from 'lucide-react';
import { getInitialValues, validationSchema } from '../constant/formValidation';
import { calcVolumetricWeight } from '../../../utils/helper';
import FormField from '../../../components/FormField';
import SelectField from '../../../components/SelectField';
import { useState } from 'react';
import { BOX_TYPE_OPTIONS, DECLARE_VALUE_TYPES, STATUS_OPTIONS, TEMPERATURE_OPTIONS, MODE_OF_TRANSPORT_OPTIONS, SHIPMENT_DIRECTION_OPTIONS } from '../constant';

function DateTimeField({ label, name, formik, required }) {
    const value = formik.values[name] || "";
    const invalid = formik.touched[name] && formik.errors[name];
    const [datePart = "", timePart = ""] = value.split("T");

    const update = (nextDate, nextTime) => {
        const d = nextDate ?? datePart;
        const t = nextTime ?? timePart;

        if (!d && !t) {
            formik.setFieldValue(name, "");
        } else if (d && t) {
            formik.setFieldValue(name, `${d}T${t}`);
        } else if (d) {
            formik.setFieldValue(name, `${d}T12:00`);
        } else {
            formik.setFieldValue(name, "");
        }
        formik.setFieldTouched(name, true, false);
    };

    return (
        <div className="block min-w-0">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
                {label}
                {required && <span className="ml-1 text-rose-500">*</span>}
            </span>
            <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative min-w-0 flex-1">
                    {!datePart && (
                        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400 min-[500px]:hidden">
                            dd/mm/yyyy
                        </span>
                    )}
                    <input
                        type="date"
                        value={datePart}
                        onChange={(e) => update(e.target.value, timePart)}
                        className={`${inputClass} sm:flex-1 ${invalid ? "border-rose-400" : ""}`}
                    />
                </div>
                <div className="relative">
                    {!timePart && (
                        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400 min-[500px]:hidden">
                            --:--
                        </span>
                    )}
                    <input
                        type="time"
                        value={timePart}
                        onChange={(e) => update(datePart, e.target.value)}
                        className={`${inputClass} sm:w-36 ${invalid ? "border-rose-400" : ""}`}
                    />
                </div>
            </div>
            {invalid && <span className="mt-1 block text-xs text-rose-600">{formik.errors[name]}</span>}
        </div>
    );
}

function MultiSelectBox({ label, name, formik, options, required }) {
    const [open, setOpen] = useState(false);
    const selected = formik.values[name] || [];
    const invalid = formik.touched[name] && formik.errors[name];

    const toggle = (value) => {
        const next = selected.includes(value)
            ? selected.filter((v) => v !== value)
            : [...selected, value];
        formik.setFieldValue(name, next);
        formik.setFieldTouched(name, true, false);
    };

    return (
        <div className="relative block min-w-0">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
                {label}
                {required && <span className="ml-1 text-rose-500">*</span>}
            </span>
            <button
                type="button"
                onClick={() => setOpen((p) => !p)}
                className={`${inputClass} flex items-center justify-between text-left ${invalid ? "border-rose-400" : ""
                    }`}
            >
                <span className={selected.length ? "truncate text-slate-800" : "text-slate-400"}>
                    {selected.length ? selected.join(", ") : "Select box types"}
                </span>
                <ChevronDown size={16} className="shrink-0 text-slate-400" />
            </button>

            {open && (
                <>
                    <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
                    <div className="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                        {options.map((opt) => (
                            <label
                                key={opt}
                                className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50"
                            >
                                <input
                                    type="checkbox"
                                    checked={selected.includes(opt)}
                                    onChange={() => toggle(opt)}
                                    className="h-4 w-4 rounded border-slate-300"
                                />
                                {opt}
                            </label>
                        ))}
                    </div>
                </>
            )}
            {invalid && <span className="mt-1 block text-xs text-rose-600">{formik.errors[name]}</span>}
        </div>
    );
}

function TypeOfBoxField({ formik }) {
    const items = formik.values.typeOfBox || [];
    const error = formik.touched.typeOfBox && formik.errors.typeOfBox;
    const errorText = typeof error === "string" ? error : null;

    return (
        <div className="sm:col-span-2 lg:col-span-3">
            <div className="mb-1.5 flex items-center justify-between">
                <span className="block text-sm font-medium text-slate-700">
                    Type of Box <span className="ml-1 text-rose-500">*</span>
                </span>
                <button
                    type="button"
                    onClick={() =>
                        formik.setFieldValue("typeOfBox", [
                            ...items,
                            { boxType: "", quantity: 1 },
                        ])
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                    <Plus size={14} /> Add box
                </button>
            </div>

            <div className="space-y-2">
                {items.length === 0 && (
                    <p className="rounded-xl border border-dashed border-slate-200 px-3 py-3 text-sm text-slate-400">
                        No box types added yet.
                    </p>
                )}

                {items.map((row, index) => {
                    const rowError = formik.errors.typeOfBox?.[index];
                    const rowTouched = formik.touched.typeOfBox?.[index];

                    return (
                        <div
                            key={index}
                            className="flex flex-col gap-2 rounded-xl border border-slate-200 p-3 sm:flex-row sm:items-start"
                        >
                            <label className="min-w-0 flex-1">
                                <span className="mb-1 block text-xs font-medium text-slate-500">Box type</span>
                                <select
                                    value={row.boxType}
                                    onChange={(e) => {
                                        const next = [...items];
                                        next[index] = { ...next[index], boxType: e.target.value };
                                        formik.setFieldValue("typeOfBox", next);
                                    }}
                                    onBlur={() => formik.setFieldTouched(`typeOfBox.${index}.boxType`, true)}
                                    className={`${inputClass} ${rowTouched?.boxType && rowError?.boxType ? "border-rose-400" : ""
                                        }`}
                                >
                                    <option value="">Select box type</option>
                                    {BOX_TYPE_OPTIONS.map((opt) => (
                                        <option key={opt} value={opt}>
                                            {opt}
                                        </option>
                                    ))}
                                </select>
                                {rowTouched?.boxType && rowError?.boxType && (
                                    <span className="mt-1 block text-xs text-rose-600">{rowError.boxType}</span>
                                )}
                            </label>

                            <label className="w-full sm:w-28">
                                <span className="mb-1 block text-xs font-medium text-slate-500">Quantity</span>
                                <input
                                    type="number"
                                    min={1}
                                    value={row.quantity}
                                    onChange={(e) => {
                                        const next = [...items];
                                        next[index] = {
                                            ...next[index],
                                            quantity: e.target.value === "" ? "" : Number(e.target.value),
                                        };
                                        formik.setFieldValue("typeOfBox", next);
                                    }}
                                    onBlur={() => formik.setFieldTouched(`typeOfBox.${index}.quantity`, true)}
                                    className={`${inputClass} ${rowTouched?.quantity && rowError?.quantity ? "border-rose-400" : ""
                                        }`}
                                />
                                {rowTouched?.quantity && rowError?.quantity && (
                                    <span className="mt-1 block text-xs text-rose-600">{rowError.quantity}</span>
                                )}
                            </label>

                            <button
                                type="button"
                                onClick={() => {
                                    const next = items.filter((_, i) => i !== index);
                                    formik.setFieldValue("typeOfBox", next);
                                }}
                                className="mt-0 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-rose-50 hover:text-rose-600 sm:mt-6"
                                aria-label="Remove box type"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    );
                })}
            </div>

            {errorText && <span className="mt-1 block text-xs text-rose-600">{errorText}</span>}
        </div>
    );
}

function SectionTitle({ title, subtitle }) {
    return (
        <div className="mb-4 mt-6 border-t border-slate-100 pt-5 first:mt-0 first:border-t-0 first:pt-0">
            <h3 className="text-lg underline font-semibold text-slate-900">{title}</h3>
            {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
    );
}

const inputClass =
    "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-slate-400 focus:ring-4 focus:ring-slate-100 disabled:bg-slate-50 disabled:text-slate-500";


const CreateAndEditOrderModal = ({ closeModal, editingOrder, submitting, handleSubmit }) => {
    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-[2px] sm:p-6"
        // onMouseDown={(e) => {
        //     if (e.target === e.currentTarget && !submitting) closeModal();
        // }}
        >
            <section
                role="dialog"
                aria-modal="true"
                className="flex max-h-[90vh] w-full max-w-7xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
                    <div>
                        <div className='flex gap-2.5 items-center'>
                            <div className="mb-2 inline-flex rounded-xl bg-slate-100 p-2 text-slate-700">
                            <Package size={20} />
                        </div>
                            <h2 className="text-xl font-semibold text-slate-900">
                                {editingOrder ? "Edit Shipment Order" : "Add Shipment Order"}
                            </h2>
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                            {editingOrder
                                ? "Update shipment details below."
                                : "Enter shipment details to create a new order."}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={closeModal}
                        disabled={submitting}
                        className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>
                </div>

                <Formik
                    initialValues={getInitialValues(editingOrder)}
                    validationSchema={validationSchema}
                    onSubmit={handleSubmit}
                    enableReinitialize
                >
                    {(formik) => {
                        const volumetric = calcVolumetricWeight(
                            formik.values.length,
                            formik.values.width,
                            formik.values.height,
                            formik.values.pieceNo
                        );

                        return (
                            <Form className="flex min-h-0 flex-1 flex-col">
                                <div className="overflow-y-auto px-5 py-5 sm:px-7 sidebar-scroll">
                                    <SectionTitle
                                        title="Shipment information"
                                        subtitle="Fields marked with * are required."
                                    />
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        <FormField label="Study Name" name="studyName" formik={formik} required />
                                        <FormField
                                            label="Airway Bill Number"
                                            name="airwayBillNumber"
                                            formik={formik}
                                            required
                                            disabled={!!editingOrder}
                                            maxLength={50}
                                            onChange={(e) => {
                                                const rawValue = e.target.value.replace(/-/g, "");
                                                const formattedValue =
                                                    rawValue.length > 3
                                                        ? `${rawValue.slice(0, 3)}-${rawValue.slice(3)}`
                                                        : rawValue;
                                                formik.setFieldValue("airwayBillNumber", formattedValue);
                                            }}
                                        />
                                        <FormField label="Shipper" name="shipper" formik={formik} required />
                                        <FormField
                                            label="Pickup Location"
                                            name="pickupLocation"
                                            formik={formik}
                                            required
                                        />
                                        <FormField label="Origin" name="origin" formik={formik} required />
                                        <FormField label="Consignee" name="consignee" formik={formik} required />
                                        <FormField
                                            label="Dropoff Location"
                                            name="dropoffLocation"
                                            formik={formik}
                                            required
                                        />
                                        <FormField
                                            label="Destination"
                                            name="destination"
                                            formik={formik}
                                            required
                                        />
                                        <SelectField
                                            label="Mode of Transport"
                                            name="modeOfTransport"
                                            formik={formik}
                                            options={MODE_OF_TRANSPORT_OPTIONS}
                                            required
                                        />
                                        <SelectField
                                            label="Shipment Direction"
                                            name="shipmentDirection"
                                            formik={formik}
                                            options={SHIPMENT_DIRECTION_OPTIONS}
                                            required
                                        />
                                        <FormField
                                            label="Weight (kg)"
                                            name="weight"
                                            formik={formik}
                                            type="number"
                                            min="0"
                                            step="any"
                                            required
                                        />
                                        <SelectField
                                            label="Temperature"
                                            name="temperature"
                                            formik={formik}
                                            options={TEMPERATURE_OPTIONS}
                                            required
                                        />
                                        <FormField
                                            label="Shipment Date"
                                            name="shipmentDate"
                                            formik={formik}
                                            type="date"
                                            required
                                        />
                                        <SelectField
                                            label="Status"
                                            name="status"
                                            formik={formik}
                                            options={STATUS_OPTIONS}
                                            required
                                        />
                                        {/* <FormField
                                            label="Notify Users (emails)"
                                            name="notifyUsers"
                                            formik={formik}
                                            placeholder="email1@example.com, email2@example.com"
                                        /> */}
                                    </div>

                                    <label className="mt-4 block">
                                        <span className="mb-1.5 block text-sm font-medium text-slate-700">
                                            Description <span className="ml-1 text-rose-500">*</span>
                                        </span>
                                        <Field
                                            as="textarea"
                                            name="description"
                                            rows={3}
                                            placeholder="Shipment description or handling instructions"
                                            className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
                                        />
                                        {formik.touched.description && formik.errors.description && (
                                            <span className="mt-1 block text-xs text-rose-600">
                                                {formik.errors.description}
                                            </span>
                                        )}
                                    </label>

                                    <SectionTitle
                                        title="Box & Dimensions"
                                        subtitle="L × W × H in cm. Volumetric = (L × W × H × pieces) / 6000"
                                    />
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        {/* <MultiSelectBox
                                            label="Type of Box"
                                            name="typeOfBox"
                                            formik={formik}
                                            options={BOX_TYPE_OPTIONS}
                                            required
                                        /> */}
                                        <TypeOfBoxField formik={formik} />
                                        <FormField
                                            label="No. of Pieces"
                                            name="pieceNo"
                                            formik={formik}
                                            type="number"
                                            min="1"
                                            required
                                        />
                                        <FormField
                                            label="Length (cm)"
                                            name="length"
                                            formik={formik}
                                            type="number"
                                            min="0"
                                            step="any"
                                            required
                                        />
                                        <FormField
                                            label="Width (cm)"
                                            name="width"
                                            formik={formik}
                                            type="number"
                                            min="0"
                                            step="any"
                                            required
                                        />
                                        <FormField
                                            label="Height (cm)"
                                            name="height"
                                            formik={formik}
                                            type="number"
                                            min="0"
                                            step="any"
                                            required
                                        />
                                        <div className="block min-w-0">
                                            <span className="mb-1.5 block text-sm font-medium text-slate-700">
                                                Volumetric Weight (kg)
                                            </span>
                                            <div
                                                className={`${inputClass} flex items-center bg-slate-50 text-slate-600`}
                                            >
                                                {volumetric || "—"}
                                            </div>
                                        </div>
                                        <FormField
                                            label="Declare Value"
                                            name="declareValue"
                                            formik={formik}
                                            type="number"
                                            min="0"
                                            step="any"
                                            required
                                        />
                                        <SelectField
                                            label="Declare Value Currency"
                                            name="declareValueType"
                                            formik={formik}
                                            options={DECLARE_VALUE_TYPES}
                                            required
                                        />
                                    </div>

                                    <SectionTitle title="Timeline" />
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        <DateTimeField
                                            label="Estimated Pickup Time"
                                            name="estimatedPickupTime"
                                            formik={formik}
                                        />
                                        <DateTimeField label="Pickup Time" name="pickupTime" formik={formik} />
                                        <DateTimeField label="Cut-off Time" name="cutOffTime" formik={formik} />
                                        <DateTimeField
                                            label="Estimated Time of Departure"
                                            name="estimatedTimeDeparture"
                                            formik={formik}
                                        />
                                        <DateTimeField
                                            label="Estimated Time of Arrival"
                                            name="estimatedTimeArrival"
                                            formik={formik}
                                        />
                                        <DateTimeField
                                            label="Delivery Date & Time"
                                            name="deliverDateTime"
                                            formik={formik}
                                        />

                                        {editingOrder && (
                                            <>
                                                <label className="flex items-center gap-3 sm:pt-8">
                                                    <Field
                                                        type="checkbox"
                                                        name="departedAsPlanned"
                                                        className="h-4 w-4 rounded border-slate-300"
                                                    />
                                                    <span className="text-sm font-medium text-slate-700">
                                                        Departed as planned
                                                    </span>
                                                </label>
                                                <label className="flex items-center gap-3 sm:pt-8">
                                                    <Field
                                                        type="checkbox"
                                                        name="arrivedAsPlanned"
                                                        className="h-4 w-4 rounded border-slate-300"
                                                    />
                                                    <span className="text-sm font-medium text-slate-700">
                                                        Arrived as planned
                                                    </span>
                                                </label>
                                            </>
                                        )}
                                    </div>

                                    <SectionTitle title="Transport Detail" />
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        <FormField label="Driver Name" name="driverName" formik={formik} />
                                        <FormField label="Vehicle Reg. No" name="vehicleRegNo" formik={formik} />
                                        <FormField
                                            label="Start KM"
                                            name="startKM"
                                            formik={formik}
                                            type="number"
                                            min="0"
                                            step="any"
                                        />
                                        <FormField
                                            label="End KM"
                                            name="endKM"
                                            formik={formik}
                                            type="number"
                                            min="0"
                                            step="any"
                                        />
                                        <DateTimeField
                                            label="Transport ETD"
                                            name="transportEtd"
                                            formik={formik}
                                        />
                                        <DateTimeField
                                            label="Transport ETA"
                                            name="transportEta"
                                            formik={formik}
                                        />
                                    </div>
                                </div>

                                <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        disabled={submitting}
                                        className="h-11 cursor-pointer rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
                                    >
                                        {submitting ? (
                                            <LoaderCircle size={17} className="animate-spin" />
                                        ) : editingOrder ? (
                                            <Pencil size={17} />
                                        ) : (
                                            <Plus size={17} />
                                        )}
                                        {submitting
                                            ? editingOrder
                                                ? "Updating..."
                                                : "Creating..."
                                            : editingOrder
                                                ? "Update Shipment Order"
                                                : "Create Shipment Order"}
                                    </button>
                                </div>
                            </Form>
                        );
                    }}
                </Formik>
            </section>
        </div>
    )
}

export default CreateAndEditOrderModal