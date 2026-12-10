import { X } from "lucide-react";

const ModalWrapper = ({ children, setIsModalOpen, title, size = "max-w-2xl" }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-4"
      data-aos="zoom-out-up"
      data-aos-offset="200"
      data-aos-delay="50"
      data-aos-duration="300"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setIsModalOpen(false);
      }}
    >
      <div className={`relative flex max-h-[90vh] w-full ${size} flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-2xl`}>
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
            {title}
          </h2>

          <button
            type="button"
            onClick={() => setIsModalOpen(false)}
            aria-label="Close modal"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-4 focus:ring-slate-100"
          >
            <X size={19} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
};

export default ModalWrapper;
