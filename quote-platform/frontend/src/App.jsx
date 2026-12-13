import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ClientLayout from "./pages/client/ClientLayout";
import RequestQuote from "./pages/client/RequestQuote";
import FindQuotes from "./pages/client/FindQuotes";
import Login from "./pages/admin/Login";
import AdminLayout from "./pages/admin/AdminLayout";
import Builder from "./pages/admin/Builder";
import Quotes from "./pages/admin/Quotes";
import Requests from "./pages/admin/Requests";
import Settings from "./pages/admin/Settings";
import MarketingLeads from "./pages/admin/MarketingLeads";

const basename = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function App() {
  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route element={<ClientLayout />}>
          <Route path="/" element={<RequestQuote />} />
          <Route path="/my-quotes" element={<FindQuotes />} />
        </Route>
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="builder" replace />} />
          <Route path="builder/:id?" element={<Builder />} />
          <Route path="quotes" element={<Quotes />} />
          <Route path="requests" element={<Requests />} />
          <Route path="marketing-leads" element={<MarketingLeads />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
