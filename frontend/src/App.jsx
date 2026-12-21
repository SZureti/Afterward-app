import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { isLoggedIn } from "./api";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import SymptomForm from "./pages/SymptomForm";
import Symptoms from "./pages/Symptoms";

// Pages that need an account
function Private() {
  return isLoggedIn() ? <Outlet /> : <Navigate to="/login" replace />;
}

// Login and register are only for visitors
function Guest() {
  return isLoggedIn() ? <Navigate to="/dashboard" replace /> : <Outlet />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route element={<Guest />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>
      <Route element={<Private />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/symptoms" element={<Symptoms />} />
          <Route path="/symptoms/new" element={<SymptomForm key="new" />} />
          <Route path="/symptoms/:id" element={<SymptomForm />} />
        </Route>
      </Route>
      {/* Any other address goes home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
