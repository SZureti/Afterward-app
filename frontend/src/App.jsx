import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { isLoggedIn } from "./api";
import Layout from "./components/Layout";
import Account from "./pages/Account";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import Login from "./pages/Login";
import MealDetail from "./pages/MealDetail";
import MealNew from "./pages/MealNew";
import Meals from "./pages/Meals";
import NotFound from "./pages/NotFound";
import Register from "./pages/Register";
import SymptomForm from "./pages/SymptomForm";
import Symptoms from "./pages/Symptoms";
import Timeline from "./pages/Timeline";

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
          <Route path="/timeline" element={<Timeline />} />
          <Route path="/account" element={<Account />} />
          <Route path="/meals" element={<Meals />} />
          <Route path="/meals/new" element={<MealNew />} />
          <Route path="/meals/:id" element={<MealDetail />} />
          <Route path="/symptoms" element={<Symptoms />} />
          <Route path="/symptoms/new" element={<SymptomForm key="new" />} />
          <Route path="/symptoms/:id" element={<SymptomForm />} />
        </Route>
      </Route>
      {/* Any other address shows the not found page */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
