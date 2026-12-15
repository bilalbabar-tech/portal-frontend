import { ShieldX, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function AccessDenied() {
    const navigate = useNavigate();

    return (
        <div className="min-h-[80vh] flex items-center justify-center p-6 rounded-2xl border border-[#244663] bg-[#061426]/60">
            <div className="max-w-md w-full text-center">

                <div className="w-16 h-16 mx-auto mb-6 rounded-2xl
                    bg-rose-400/10 border border-rose-400/20
                    flex items-center justify-center">

                    <ShieldX size={35} className="text-rose-400" />
                </div>

                <h1 className="text-3xl font-bold text-white mb-3">
                    Access Denied
                </h1>

                <p className="text-slate-400 leading-relaxed mb-7">
                    You don't have permission to access this page.
                    Please contact your administrator if you believe
                    this is a mistake.
                </p>

                <div className="mb-3 flex flex-wrap justify-center gap-3 border-white/10 p-4 sm:px-6">
                    <button
                        type="button"
                        onClick={() => navigate('/employee/dashboard')}
                        className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-blue-400/30 bg-gradient-to-r from-[#155575] via-[#0E3D56] to-[#082A3C] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-cyan-950/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <ArrowLeft size={18} />
                        Go Back
                    </button>
                </div>

            </div>
        </div>
    );
}