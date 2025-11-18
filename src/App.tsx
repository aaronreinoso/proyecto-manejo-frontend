import { Routes, Route, BrowserRouter } from "react-router-dom";
import Landing from "./screens/Landing";
import Login from "./screens/Login";
import Home from "./screens/Home";
import { AccesoDenegado } from "./screens/acceso-denegado";
import ProtectedRoute from "./components/ProtrctedRoute";
import Registro from "./screens/Registro";
import GestionUsuarios from "./screens/GestionUsuarios";
import CrearUsuario from "./screens/CrearUsuario";

import GestionEventos from "./screens/Eventos/GestionEventos";
import CrearEvento from "./screens/Eventos/CrearEvento";
import EventoDetalle from "./screens/Eventos/EventoDetalle";
import ConfigurarEvento from "./screens/Eventos/ConfigurarEvento";
import Perfil from "./screens/Perfil";
import VerEventoPublico from "./screens/Eventos/VerEventoPublico";
import Nosotros from "./screens/Nosotros";
import EventosUsuario from "./screens/EventosUsuario";
import Cursos from "./screens/Cursos";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* rutas públicas */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/cursos" element={<Cursos />} />
        <Route path="/ver-evento/:id" element={<VerEventoPublico />} />
        
        {/* rutas de admin y usuario */}
        <Route
          path="/home"
          element={
            <ProtectedRoute allowedRoles={["Administrador", "Usuario"]}>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/Perfil"
          element={
            <ProtectedRoute allowedRoles={["Administrador", "Usuario"]}>
              <Perfil />
            </ProtectedRoute>
          }
        />

        {/* rutas de admin */}
        <Route
          path="/GestionUsuarios"
          element={
            <ProtectedRoute allowedRoles={["Administrador"]}>
              <GestionUsuarios />
            </ProtectedRoute>
          }
        />

        <Route
          path="/CrearUsuario"
          element={
            <ProtectedRoute allowedRoles={["Administrador"]}>
              <CrearUsuario />
            </ProtectedRoute>
          }
        />
        <Route
          path="/GestionEventos"
          element={
            <ProtectedRoute allowedRoles={["Administrador"]}>
              <GestionEventos />
            </ProtectedRoute>
          }
        />
        <Route
          path="/CrearEvento"
          element={
            <ProtectedRoute allowedRoles={["Administrador"]}>
              <CrearEvento />
            </ProtectedRoute>
          }
        />

        {/* MODIFICACIÓN IMPORTANTE:
          Permitimos a 'Usuario' entrar aquí para que los Encargados puedan gestionar SUS eventos.
          La vista EventoDetalle se encargará de mostrar/ocultar el botón "Configurar".
        */}
        <Route
          path="/Evento/:id"
          element={
            <ProtectedRoute allowedRoles={["Administrador", "Usuario"]}>
              <EventoDetalle />
            </ProtectedRoute>
          }
        />

        <Route
          path="/Evento/:id/configurar"
          element={
            <ProtectedRoute allowedRoles={["Administrador", "Usuario"]}>
              <ConfigurarEvento />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/EventosUsuario"
          element={
            <ProtectedRoute allowedRoles={["Usuario"]}>
              <EventosUsuario/>
            </ProtectedRoute>
          }
        />

        <Route path="/acceso-denegado" element={<AccesoDenegado />} />
      </Routes>
    </BrowserRouter>
  );
}