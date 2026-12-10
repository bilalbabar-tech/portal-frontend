import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from 'react-redux';
import { store } from './redux/store';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from './App.jsx';
import './index.css';
import ToastWrapper from "./components/ToastWrapper";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 0,
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={queryClient}>
    <Provider store={store}>
        <BrowserRouter>
          <App />
          <ToastWrapper />
        </BrowserRouter>
    </Provider>
  </QueryClientProvider>
);