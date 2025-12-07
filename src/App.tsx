import { Routes, Route, BrowserRouter } from "react-router-dom";
import Landing from "./screens/Landing";
import Login from "./screens/Login";
import Home from "./screens/Home";
import { AccesoDenegado } from "./screens/acceso-denegado";
import ProtectedRoute from "./components/ProtrctedRoute";
import Registro from "./screens/Registro";
import GestionUsuarios from "./screens/GestionUsuarios";
import CrearUsuario from "./screens/CrearUsuario";

// 📌 IMPORTS NUEVOS PARA EL MÓDULO DE EVENTOS
import GestionEventos from "./screens/Eventos/GestionEventos";
import CrearEvento from "./screens/Eventos/CrearEvento";
import EventoDetalle from "./screens/Eventos/EventoDetalle";
import ConfigurarEvento from "./screens/Eventos/ConfigurarEvento";
import Perfil from "./screens/Perfil";
import VerEventoPublico from "./screens/Eventos/VerEventoPublico";
import Nosotros from "./screens/Nosotros";
import EventosUsuario from "./screens/EventosUsuario";
import AulaVirtual from "./screens/Aulavirtual/Aulavirtual";
import Sugerencias from "./screens/Sugerencias";

// 📌 IMPORTS PARA CONFIGURACIÓN DEL SITIO
import ConfiguracionSitio from "./screens/ConfiguracionSitio";

export default function App() {
  return (
    <BrowserRouter>
        <Routes>
          {/* rutas públicas */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/ver-evento/:id" element={<VerEventoPublico />} />

          <Route
            path="/AulaVirtual/:idEvento/:idInscripcion?"
            element={
              <ProtectedRoute
                allowedRoles={["Administrador", "Usuario", "Docente"]}
              >
                <AulaVirtual />
              </ProtectedRoute>
            }
          />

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
          <Route
            path="/Evento/:id"
            element={
              <ProtectedRoute allowedRoles={["Administrador"]}>
                <EventoDetalle />
              </ProtectedRoute>
            }
          />

          <Route
            path="/Evento/:id/configurar"
            element={
              <ProtectedRoute allowedRoles={["Administrador"]}>
                <ConfigurarEvento />
              </ProtectedRoute>
            }
          />

          {/* 📌 NUEVA RUTA: CONFIGURACIÓN DEL SITIO (Solo Admin) */}
          <Route
            path="/configuracion-sitio"
            element={
              <ProtectedRoute allowedRoles={["Administrador"]}>
                <ConfiguracionSitio />
              </ProtectedRoute>
            }
          />

          <Route
            path="/EventosUsuario"
            element={
              <ProtectedRoute allowedRoles={["Usuario"]}>
                <EventosUsuario />
              </ProtectedRoute>
            }
          />
        <Route
          path="/Sugerencias"
          element={
            <ProtectedRoute allowedRoles={["Administrador", "Usuario", "Desarrollador"]}>
              <Sugerencias />
            </ProtectedRoute>
          }
        />


        {/* ruta de acceso denegado */}

          {/* ruta de acceso denegado */}
          <Route path="/acceso-denegado" element={<AccesoDenegado />} />
        </Routes>
      </BrowserRouter>
  );
}