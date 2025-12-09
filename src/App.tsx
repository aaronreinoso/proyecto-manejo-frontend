import { Routes, Route, BrowserRouter } from "react-router-dom";
import Landing from "./screens/Landing";
import Login from "./screens/Login";
import Home from "./screens/Home";
import { AccesoDenegado } from "./screens/acceso-denegado";
import ProtectedRoute from "./components/ProtrctedRoute";
import Registro from "./screens/Registro";
import GestionUsuarios from "./screens/GestionUsuarios";
import CrearUsuario from "./screens/CrearUsuario";
import SubirComprobante from "./screens/Eventos/SubirComprobante";
import GestionPagosEvento from "./screens/Eventos/GestionPagosEvento";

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
import Cursos from "./screens/CursosH";
import InscripcionEvento from "./screens/Eventos/InscripcionEvento";
import ConfiguracionSitio from "./screens/ConfiguracionSitio";
import SubirDocumentosGenerales from '../components/perfil/SubirDocumentosGenerales';
import ValidarDocumentosResponsable from '../components/responsable/ValidarDocumentosResponsable';
import InscripcionConRequisitos from '../components/inscripcion/InscripcionConRequisitos';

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
        <Route path="/cursos" element={<Cursos />} />


        <Route path="/inscripcion-evento/:id" element={
          <ProtectedRoute allowedRoles={["Usuario","Responsable"]}>
            <InscripcionEvento />
          </ProtectedRoute>
        } />



        <Route
          path="/eventos/:id/pagos"
          element={
            <ProtectedRoute allowedRoles={["Administrador", "Responsable"]}>
              <GestionPagosEvento />
            </ProtectedRoute>
          }
        />

        <Route
          path="/subir-comprobante/:idInscripcion"
          element={
            <ProtectedRoute allowedRoles={["Usuario", "Responsable"]}>
              <SubirComprobante />
            </ProtectedRoute>
          }
        />

        <Route
          path="/AulaVirtual/:idEvento/:idInscripcion?"
          element={
            <ProtectedRoute
              allowedRoles={["Administrador", "Usuario", "Docente", "Responsable"]}
            >
              <AulaVirtual />
            </ProtectedRoute>
          }
        />



        {/* rutas de admin y usuario */}
        <Route
          path="/home"
          element={
            <ProtectedRoute allowedRoles={["Administrador", "Usuario", "Responsable"]}>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/Perfil"
          element={
            <ProtectedRoute allowedRoles={["Administrador", "Usuario","Responsable"]}>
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
            <ProtectedRoute allowedRoles={["Administrador", "Responsable"]}>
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
            <ProtectedRoute allowedRoles={["Administrador", "Responsable"]}>
              <EventoDetalle />
            </ProtectedRoute>
          }
        />

        <Route
          path="/Evento/:id/configurar"
          element={
            <ProtectedRoute allowedRoles={["Administrador", "Responsable"]}>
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
          path="/perfil/documentos" 
            element={
              <ProtectedRoute allowedRoles={["Administrador", "Usuario","Responsable", "Desarrollador"]}>
                <SubirDocumentosGenerales />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/inscripcion/:eventoId" 
            element={
              <ProtectedRoute allowedRoles={["Usuario","Responsable"]}>
                <InscripcionConRequisitos />
              </ProtectedRoute>  
          } 
        />

      <Route 
        path="/responsable/validar-documentos" 
          element={
            <ProtectedRoute allowedRoles={["Responsable"]}>
              <ValidarDocumentosResponsable />
            </ProtectedRoute>
          }
      />

        <Route
          path="/EventosUsuario"
          element={
            <ProtectedRoute allowedRoles={["Usuario","Responsable"]}>
              <EventosUsuario />
            </ProtectedRoute>
          }
        />
        <Route
          path="/Sugerencias"
          element={
            <ProtectedRoute allowedRoles={["Administrador", "Usuario", "Desarrollador","Responsable"]}>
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