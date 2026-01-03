import { NavLink } from "react-router-dom";
import { PropsWithChildren } from "react";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? "active" : undefined;

function Layout({ children }: PropsWithChildren) {
  return (
    <>
      <nav>
        <NavLink to="/" className={navLinkClass}>
          Home
        </NavLink>
        <NavLink to="/posts/hello-world" className={navLinkClass}>
          Sample Post
        </NavLink>
        <NavLink to="/admin" className={navLinkClass}>
          Admin
        </NavLink>
      </nav>
      <main>{children}</main>
    </>
  );
}

export default Layout;
