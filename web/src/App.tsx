import { Outlet, Route, Routes } from "react-router-dom";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { RequireAuth } from "./components/RequireAuth";
import { Home } from "./pages/Home";
import { Products } from "./pages/Products";
import { ProductDetail } from "./pages/ProductDetail";
import { Favorites } from "./pages/Favorites";
import { About } from "./pages/About";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { ForgotPassword } from "./pages/ForgotPassword";
import { ResetPassword } from "./pages/ResetPassword";
import { NotFound } from "./pages/NotFound";
import { AdminLayout } from "./pages/admin/AdminLayout";
import { Dashboard } from "./pages/admin/Dashboard";
import { AdminProducts } from "./pages/admin/AdminProducts";
import { AdminUsers } from "./pages/admin/AdminUsers";

function SiteLayout() {
  return (
    <div className="site">
      <Header />
      <main className="site__main"><Outlet /></main>
      <Footer />
    </div>
  );
}

export function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="produtos" element={<Products />} />
        <Route path="produto/:slug" element={<ProductDetail />} />
        <Route path="favoritos" element={<Favorites />} />
        <Route path="sobre" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="login" element={<Login />} />
      <Route path="cadastro" element={<Register />} />
      <Route path="esqueci-senha" element={<ForgotPassword />} />
      <Route path="redefinir-senha" element={<ResetPassword />} />
      <Route path="admin" element={<RequireAuth><AdminLayout /></RequireAuth>}>
        <Route index element={<Dashboard />} />
        <Route path="produtos" element={<AdminProducts />} />
        <Route path="usuarios" element={<AdminUsers />} />
      </Route>
    </Routes>
  );
}
