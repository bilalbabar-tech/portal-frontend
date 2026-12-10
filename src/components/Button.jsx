const Button = ({ onClick, icon, text, className }) => {
    return (
        <button
            onClick={onClick}
            className={"bg-gradient-to-r from-[#155575] via-[#0e3d56] to-[#082a3c] hover:opacity-95 px-6 py-3 rounded-2xl flex items-center gap-2 font-bold transition-all shadow-[0_4px_20px_rgba(21,85,117,0.4)] hover:shadow-[0_6px_28px_rgba(21,85,117,0.6)] cursor-pointer" + " " + className}
        >
            {icon}
            {text}
        </button>
    )
}

export default Button