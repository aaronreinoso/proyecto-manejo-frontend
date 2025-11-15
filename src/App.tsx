import { Routes, Route, BrowserRouter } from "react-router-dom";
import Landing from "./screens/Landing";
import Login from "./screens/Login";
import Home from "./screens/Home";
import {AccesoDenegado} from "./screens/acceso-denegado";
import ProtectedRoute from "./components/ProtrctedRoute";
import Registro from "./screens/Registro";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
         <Route path="/registro" element={<Registro />} />
        <Route
          path="/home"
          element={
            <ProtectedRoute allowedRoles={["Administrador", "Usuario"]}>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route path="/acceso-denegado" element={<AccesoDenegado />} />
        {/* Aquí puedes añadir <Route path="/register" ...> si amplías registro */}
      </Routes>
    </BrowserRouter>
  );
}