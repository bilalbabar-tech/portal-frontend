import * as Yup from "yup";
import { toDateInputValue, toDateTimeLocalValue } from "../../../utils/helper";
import { DECLARE_VALUE_TYPES, STATUS_OPTIONS, TEMPERATURE_OPTIONS, MODE_OF_TRANSPORT_OPTIONS, SHIPMENT_DIRECTION_OPTIONS } from ".";

const getLocalDateTime = () => {
    const date = new Date();
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
        .toISOString();
};

export const EMPTY_FORM = {
    studyName: "",
    airwayBillNumber: "",
    shipper: "",
    pickupLocation: "",
    origin: "",
    consignee: "",
    dropoffLocation: "",
    destination: "",
    pieceNo: 1,
    weight: "",
    description: "",
    temperature: "",
    // notifyUsers: "",
    shipmentDate: getLocalDateTime().slice(0, 10),
    status: "pending",
    typeOfBox: [],
    length: "",
    width: "",
    height: "",
    declareValue: "",
    declareValueType: "PKR",
    modeOfTransport: "",
    shipmentDirection: "",
    estimatedPickupTime: getLocalDateTime().slice(0, 16),
    pickupTime: getLocalDateTime().slice(0, 16),
    cutOffTime: getLocalDateTime().slice(0, 16),
    estimatedTimeDeparture: getLocalDateTime().slice(0, 16),
    departedAsPlanned: false,
    estimatedTimeArrival: getLocalDateTime().slice(0, 16),
    arrivedAsPlanned: false,
    deliverDateTime: getLocalDateTime().slice(0, 16),
    driverName: "",
    vehicleRegNo: "",
    startKM: "",
    endKM: "",
    transportEta: "",
    transportEtd: "",
};

export const validationSchema = Yup.object({
    studyName: Yup.string().trim().required("Study name is required"),
    airwayBillNumber: Yup.string().trim().required("Airway bill number is required"),
    shipper: Yup.string().trim().required("Shipper is required"),
    pickupLocation: Yup.string().trim().required("Pickup location is required"),
    origin: Yup.string().trim().required("Origin is required"),
    consignee: Yup.string().trim().required("Consignee is required"),
    dropoffLocation: Yup.string().trim().required("Dropoff location location is required"),
    destination: Yup.string().trim().required("Destination is required"),
    pieceNo: Yup.number()
        .typeError("Enter a valid piece number")
        .integer("Must be a whole number")
        .min(1, "Minimum is 1")
        .required("Piece number is required"),
    weight: Yup.number()
        .typeError("Enter a valid weight")
        .min(0, "Weight cannot be negative")
        .required("Weight is required"),
    description: Yup.string().trim().required("Description is required"),
    temperature: Yup.string().oneOf(TEMPERATURE_OPTIONS).required("Temperature is required"),
    shipmentDate: Yup.date().typeError("Enter a valid date").required("Shipment date is required"),
    status: Yup.string().oneOf(STATUS_OPTIONS).required("Status is required"),
    modeOfTransport: Yup.string()
        .oneOf(MODE_OF_TRANSPORT_OPTIONS)
        .required("Mode of transport is required"),
    shipmentDirection: Yup.string()
        .oneOf(SHIPMENT_DIRECTION_OPTIONS)
        .required("Shipment direction is required"),
    // typeOfBox: Yup.array().min(1, "Select at least one box type").required("Box type is required"),
    typeOfBox: Yup.array()
        .of(
            Yup.object({
                boxType: Yup.string().trim().required("Box type is required"),
                quantity: Yup.number()
                    .typeError("Invalid quantity")
                    .integer()
                    .min(1, "Min 1")
                    .required("Quantity is required"),
            })
        )
        .min(1, "Add at least one box type")
        .required("Box type is required"),
    length: Yup.number().typeError("Invalid").min(0).required("Length is required"),
    width: Yup.number().typeError("Invalid").min(0).required("Width is required"),
    height: Yup.number().typeError("Invalid").min(0).required("Height is required"),
    declareValue: Yup.number()
        .typeError("Enter a valid value")
        .min(0)
        .required("Declare value is required"),
    declareValueType: Yup.string().oneOf(DECLARE_VALUE_TYPES).required("Currency is required"),
    // notifyUsers: Yup.string().test(
    //     "emails",
    //     "Enter valid email addresses separated by commas",
    //     (value = "") =>
    //         value
    //             .split(",")
    //             .map((e) => e.trim())
    //             .filter(Boolean)
    //             .every((email) => Yup.string().email().isValidSync(email))
    // ),
    estimatedPickupTime: Yup.string().nullable(),
    pickupTime: Yup.string().nullable(),
    cutOffTime: Yup.string().nullable(),
    estimatedTimeDeparture: Yup.string().nullable(),
    estimatedTimeArrival: Yup.string().nullable(),
    deliverDateTime: Yup.string().nullable(),
    driverName: Yup.string().trim(),
    vehicleRegNo: Yup.string().trim(),
    startKM: Yup.number().typeError("Invalid").min(0).nullable(),
    endKM: Yup.number().typeError("Invalid").min(0).nullable(),
    transportEta: Yup.string().nullable(),
    transportEtd: Yup.string().nullable(),
});

export const getInitialValues = (editingOrder) => {
    if (!editingOrder) return EMPTY_FORM;

    const dim = editingOrder.dimension || {};
    const transport = editingOrder.transportDetail || {};

    // typeOfBox: support old string[] + new { boxType, quantity }[]
    let typeOfBox = [];
    if (Array.isArray(editingOrder.typeOfBox)) {
        typeOfBox = editingOrder.typeOfBox.map((item) => {
            if (typeof item === "string") {
                return { boxType: item, quantity: 1 };
            }
            return {
                boxType: item.boxType || "",
                quantity: item.quantity ?? 1,
            };
        });
    }

    return {
        studyName: editingOrder.studyName || "",
        airwayBillNumber: editingOrder.airwayBillNumber || "",
        shipper: editingOrder.shipper || "",
        pickupLocation: editingOrder.pickupLocation || "",
        origin: editingOrder.origin || "",
        consignee: editingOrder.consignee || "",
        dropoffLocation: editingOrder.dropoffLocation || "",
        destination: editingOrder.destination || "",
        pieceNo: editingOrder.pieceNo ?? 1,
        weight: editingOrder.weight ?? "",
        description: editingOrder.description || "",
        temperature: editingOrder.temperature || "",
        // notifyUsers: Array.isArray(editingOrder.notifyUsers)
        //     ? editingOrder.notifyUsers.join(", ")
        //     : "",
        shipmentDate: toDateInputValue(editingOrder.shipmentDate),
        status: editingOrder.status || "pending",
        // typeOfBox: Array.isArray(editingOrder.typeOfBox) ? editingOrder.typeOfBox : [],
        modeOfTransport: editingOrder.modeOfTransport || "",
        shipmentDirection: editingOrder.shipmentDirection || "",
        typeOfBox,
        length: dim.length ?? editingOrder.length ?? "",
        width: dim.width ?? editingOrder.width ?? "",
        height: dim.height ?? editingOrder.height ?? "",
        declareValue: editingOrder.declareValue ?? "",
        declareValueType: editingOrder.declareValueType || "PKR",
        estimatedPickupTime: toDateTimeLocalValue(editingOrder.estimatedPickupTime),
        pickupTime: toDateTimeLocalValue(editingOrder.pickupTime),
        cutOffTime: toDateTimeLocalValue(editingOrder.cutOffTime ?? editingOrder.cuttOffTime),
        estimatedTimeDeparture: toDateTimeLocalValue(editingOrder.estimatedTimeDeparture),
        departedAsPlanned: Boolean(editingOrder.departedAsPlanned),
        estimatedTimeArrival: toDateTimeLocalValue(editingOrder.estimatedTimeArrival),
        arrivedAsPlanned: Boolean(editingOrder.arrivedAsPlanned),
        deliverDateTime: toDateTimeLocalValue(editingOrder.deliverDateTime),
        driverName: transport.driverName || editingOrder.driverName || "",
        vehicleRegNo: transport.vehicleRegNo || editingOrder.vehicleRegNo || "",
        startKM: transport.startKM ?? editingOrder.startKM ?? "",
        endKM: transport.endKM ?? editingOrder.endKM ?? "",
        transportEta: toDateTimeLocalValue(
            transport.estimatedTimeArrival || editingOrder.transportEta
        ),
        transportEtd: toDateTimeLocalValue(
            transport.estimatedTimeDeparture || editingOrder.transportEtd
        ),
    };
};