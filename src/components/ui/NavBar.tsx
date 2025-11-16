import NavBarAdmin from "./navBarAdmin";
import NavBarUser from "./navUser";

const NavBar = () => {
  const roleName = localStorage.getItem("roleName");

  if (roleName === "Administrador") {
    return <NavBarAdmin />;
  }

  return <NavBarUser />;
};

export default NavBar;
