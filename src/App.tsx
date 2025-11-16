import { Routes, Route, BrowserRouter } from "react-router-dom";
import Landing from "./screens/Landing";
import Login from "./screens/Login";
import Home from "./screens/Home";
import { AccesoDenegado } from "./screens/acceso-denegado";
import ProtectedRoute from "./components/ProtrctedRoute";
import Registro from "./screens/Registro";
import GestionUsuarios from "./screens/GestionUsuarios";
import CrearUsuario from "./screens/CrearUsuario";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/*rutas publicas */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />

        {/*rutas de admin y usuario */}
        <Route
          path="/home"
          element={
            <ProtectedRoute allowedRoles={["Administrador", "Usuario"]}>
              <Home />
            </ProtectedRoute>
          }
        />
        {/*rutas de admin */}
        <Route
          path="/GestionUsuarios"
          element={
            <ProtectedRoute allowedRoles={["Administrador",]}>
              <GestionUsuarios />
            </ProtectedRoute>
          } />

          <Route
          path="/CrearUsuario"
          element={
            <ProtectedRoute allowedRoles={["Administrador",]}>
              <CrearUsuario />
            </ProtectedRoute>
          } />

        <Route path="/acceso-denegado" element={<AccesoDenegado />} />
        {/* Aquí puedes añadir <Route path="/register" ...> si amplías registro */}
      </Routes>
    </BrowserRouter>
  );
}