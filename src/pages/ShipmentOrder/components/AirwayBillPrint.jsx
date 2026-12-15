import "./airwaybill.css";
import bnslogo from "../../../assets/bns-logo-slanted-band.png";

const COMPANY = {
    brand: "COLD STAR GLOBAL",
    legalName: "BNS LOGISTICS (PVT) LTD",
    address: (
        <>
            Office # 311, 3rd Floor, The Forum, Block-9 Clifton,
            <br />
            Karachi – Pakistan.
        </>
    ),
    logo: bnslogo,
};

const DISCLAIMER =
    "By tendering this shipment to BNS LOGISTICS (PVT) LTD, shipper agrees to the conditions described therein. BNS LOGISTICS has limited liability and if found liable, our liability for loss, damage, or delay of this shipment is limited to the greater of 19 Special Drawing Rights per kilogram of this shipment or a maximum of US$100 equivalent in PKR. This shipment may also be subject to the liability limitations established by the Montreal Convention and other international conventions. Liability may be increased if shipper states in this waybill a declared value for carriage higher than the liability limitation that would otherwise apply and pays the surcharge quoted by BNS LOGISTICS. Under no circumstances shall BNS LOGISTICS be liable for special, punitive, consequential, indicate, or incidental damage or losses.";

function Cell({ label, children, className = "" }) {
    return (
        <div className={`wb-cell ${className}`}>
            {label && <div className="wb-label">{label}</div>}
            {children !== undefined && children !== null && children !== "" && (
                <div className="wb-value">{children}</div>
            )}
        </div>
    );
}

/**
 * ShipmentOrder (MongoDB) -> waybill ke fields.
 * Mapping badalni ho to sirf yahan badlo.
 */
function mapShipment(s = {}) {
    const boxes = (s.typeOfBox || [])
        .map((b) => `${b.quantity} x ${b.boxType}`)
        .join(", ");

    const declared =
        s.declareValue > 0
            ? `${s.declareValueType || ""} ${Number(s.declareValue).toLocaleString()}`.trim()
            : "No Value Declared";

    return {
        waybillNo: s.airwayBillNumber,
        accountNo: "", // schema mein nahi hai
        billingReference: s.studyName,
        receivedBy: s.createdBy?.name,
        pieces: boxes || (s.pieceNo ? String(s.pieceNo) : ""),

        shipperName: s.shipper,
        shipperAddress: s.pickupLocation,
        consigneeName: s.consignee,
        consigneeAddress: s.dropoffLocation,

        contents: s.description ? `Said to Contain: ${s.description}` : "",
        tempRange: s.temperature,
        specialHandling: s.temperature
            ? `KEEP IN COLD STORAGE AT ${s.temperature}`
            : "",
        declaredValue: declared,
        dangerousGoods: "NO", // schema mein nahi hai

        origin: s.origin,
        destination: s.destination,
    };
}

export default function AirwayBillPrint({ shipment }) {
    const d = mapShipment(shipment);
    return (
        <div className="waybill-sheet">
            {/* Header */}
            <div className="wb-header">
                <div className="wb-header-center">
                    <img src={COMPANY.logo} alt="BNS" className="wb-logo" />
                    <div className="wb-brand">{COMPANY.brand}</div>
                    <div className="wb-legal">{COMPANY.legalName}</div>
                    <div className="wb-addr">{COMPANY.address}</div>
                </div>
                <div className="wb-header-right">
                    <div className="wb-type">
                        NON-
                        <br />
                        NEGOTIABLE
                        <br />
                        WAYBILL
                    </div>
                    <div className="wb-no">{d.waybillNo}</div>
                </div>
            </div>

            <div className="wb-table">
                {/* Row 1 */}
                <div className="wb-row wb-r1">
                    <Cell label="ACCOUNT #." className="block"></Cell>
                    <Cell label="BILLING REFERENCE:" className="block"></Cell>
                    <Cell label="REC'D BY CS (NAME)" className="block">{d.receivedBy}</Cell>
                    <Cell label="# OF PCS." className="block">{d.pieces}</Cell>
                </div>

                {/* From / To */}
                <div className="wb-row wb-half">
                    <Cell label="FROM (SHIPPER)" className="wb-center-label wb-thin" />
                    <Cell label="TO (CONSIGNEE)" className="wb-center-label wb-thin" />
                </div>
                <div className="wb-row wb-half wb-tall">
                    <Cell>
                        <div className="wb-multiline block fs9">
                            {d.shipperName}
                            {"\n"}
                            {d.shipperAddress}
                        </div>
                    </Cell>
                    <Cell>
                        <div className="wb-multiline block fs9">
                            {d.consigneeName}
                            {"\n"}
                            {d.consigneeAddress}
                        </div>
                    </Cell>
                </div>

                {/* Contents / Special handling */}
                <div className="wb-row wb-half ">
                    <Cell label="CONTENTS:" className="block h15mm">
                        <div className="">
                            {d.contents}
                        </div>
                    </Cell>
                    <Cell label="SPECIAL HANDLING:" className="block h15mm">{d.specialHandling}</Cell>
                </div>

                {/* Temp / Declared / Dangerous */}
                <div className="wb-row wb-r3 block">
                    <Cell label="TEMP. RANGE:" className="">{d.tempRange}</Cell>
                    <Cell>
                        <div className="wb-label">DECLARED VALUE</div>
                        <div>
                            <span className="wb-label">FOR CARRIAGE: </span>
                            <span className="wb-value">{d.declaredValue || "No Value Declared"}</span>
                        </div>
                    </Cell>
                    <Cell label="DOES THIS SHIPMENT CONTAIN DANGEROUS GOODS:">
                        {d.dangerousGoods}
                    </Cell>
                </div>

                {/* Disclaimer */}
                <div className="wb-disclaimer">{DISCLAIMER}</div>

                {/* Bottom section */}
                <div className="wb-row wb-half">
                    <Cell label="ORIGIN:" className="wb-inline">{d.origin}</Cell>
                    <Cell label="DESTINATION:" className="wb-inline">{d.destination}</Cell>
                </div>
                <div className="wb-row wb-half wb-sign-sm">
                    <Cell label="NAME OF SHIPPER:" className="wb-inline" />
                    <Cell label="NAME OF CONSIGNEE:" className="wb-inline" />
                </div>
                <div className="wb-row wb-half wb-sign">
                    <Cell label="SIGNATURE OF SHIPPER:" className="wb-inline" />
                    <Cell label="SIGNATURE OF CONSIGNEE:" className="wb-inline" />
                </div>
                <div className="wb-row wb-half wb-sign-sm">
                    <Cell label="DATE:" className="wb-inline" />
                    <Cell label="DATE:" className="wb-inline" />
                </div>
                <div className="wb-row wb-half wb-sign-sm">
                    <Cell label="TIME:" className="wb-inline" />
                    <Cell label="TIME:" className="wb-inline" />
                </div>
            </div>
        </div>
    );
}