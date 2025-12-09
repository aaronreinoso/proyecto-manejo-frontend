import NavBarAdmin from "./navBarAdmin";
import NavBarUser from "./navUser";

const NavBar = () => {
  const roleName = localStorage.getItem("roleName");

  // CAMBIO: Permitir que "Responsable" también vea el panel de admin
  if (roleName === "Administrador" || roleName === "Responsable") {
    return <NavBarAdmin />;
  }

  return <NavBarUser />;
};

export default NavBar;