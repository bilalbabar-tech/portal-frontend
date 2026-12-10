import { Field } from 'formik';

const SelectField = ({ label, name, formik, options, required, ...props }) => {
    const invalid = formik.touched[name] && formik.errors[name];
    const inputClass =
        "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-slate-400 focus:ring-4 focus:ring-slate-100 disabled:bg-slate-50 disabled:text-slate-500";

    return (
        <label className="block min-w-0">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
                {label}
                {required && <span className="ml-1 text-rose-500">*</span>}
            </span>
            <Field
                as="select"
                name={name}
                className={`${inputClass} ${invalid ? "border-rose-400 focus:border-rose-400 focus:ring-rose-50" : ""}`}
                {...props}
            >
                <option value="">Select {label.toLowerCase()}</option>
                {options.map((opt) => (
                    <option key={opt} value={opt}>
                        {opt.charAt(0).toUpperCase() + opt.slice(1)}
                    </option>
                ))}
            </Field>
            {invalid && <span className="mt-1 block text-xs text-rose-600">{formik.errors[name]}</span>}
        </label>
    );
}

export default SelectField