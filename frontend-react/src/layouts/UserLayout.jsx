import { Outlet } from "react-router-dom";
import { Wireframe } from "../components/user/navbar/Navbar";

const UserLayout = ({ children }) => {
  return (
    <>
      <Wireframe />
      {children || <Outlet />}
    </>
  );
};

export default UserLayout;