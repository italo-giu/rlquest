import { NavLink, Outlet } from "react-router-dom";
import "./Layout.css";

function Layout() {
    return (
        <div className="app-shell">

            <aside className="sidebar">
                <div className="brand">
                    <span className="brand-mark">RF</span>

                    <div>
                        <strong>RL Forge</strong>
                        <span>Training Lab</span>
                    </div>
                </div>

                <nav className="navigation">
                    <NavLink to="/">
                        Dashboard
                    </NavLink>

                    <NavLink to="/environments">
                        Environments
                    </NavLink>

                    <NavLink to="/curricula">
                        Curricula
                    </NavLink>

                    <NavLink to="/models">
                        Models
                    </NavLink>

                    <NavLink to="/evaluations">
                        Evaluations
                    </NavLink>
                </nav>
            </aside>

            <main className="main-content">
                <Outlet />
            </main>

        </div>
    );
}

export default Layout;