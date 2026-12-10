import { Flip, ToastContainer } from "react-toastify";

const ToastWrapper = () => {
  const color = "#24748F";

  return (
    <ToastContainer
      position="top-right"
      autoClose={2500}
      hideProgressBar
      newestOnTop
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      transition={Flip}
      toastClassName={() =>
        `relative flex items-center text-textColor font-outfit text-sm md:text-base 
   px-4 py-3 rounded-lg gap-x-2 shadow-lg border border-white/10`
      }
      toastStyle={{
        background: `linear-gradient(to bottom right, #111111, ${color}, ${color})`,
        backdropFilter: "blur(4px)",
        WebkitBackdropFilter: "blur(4px)",
        boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
      }}
      bodyClassName={() => "flex items-center gap-3"}
      closeButton={({ closeToast }) => (
        <button
          onClick={closeToast}
          className="text-textColor hover:opacity-60 transition duration-200 text-lg ml-auto cursor-pointer"
        >
          ✖
        </button>
      )}
    />
  );
};

export default ToastWrapper;
