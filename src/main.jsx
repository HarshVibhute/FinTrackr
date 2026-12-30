import React from "react";
import ReactDOM from "react-dom/client";
import { ConfigProvider } from "antd";
import { ToastContainer } from "react-toastify";
import App from "./App.jsx";
import "antd/dist/reset.css";
import "react-toastify/dist/ReactToastify.css";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#6759e8",
          borderRadius: 12,
          fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        }
      }}
    >
      <App />
      <ToastContainer position="top-right" autoClose={2600} />
    </ConfigProvider>
  </React.StrictMode>
);