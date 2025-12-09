import NavBarAdmin from "./navBarAdmin";
import NavBarUser from "./navUser";
import NavBarResponsable from "./NavBarResponsable";

const NavBar = () => {
  const roleName = localStorage.getItem("roleName");

  // CAMBIO: Permitir que "Responsable" también vea el panel de admin
  if (roleName === "Administrador") {
    return <NavBarAdmin />;
  }

  if (roleName === "Responsable") {
    return <NavBarResponsable />;
  }

  return <NavBarUser />;
};

export default NavBar;