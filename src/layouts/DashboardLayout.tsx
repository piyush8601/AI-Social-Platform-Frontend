import { Outlet } from "react-router-dom";
import { Sidebar } from "../components/layout/Sidebar";
import { Header } from "../components/layout/Header";

export function DashboardLayout() {
    return (
        <div className="app-shell">
        <Sidebar />
        <div className="main-shell">
            <Header />
            <main className="page-content">
            <Outlet />
            </main>
        </div>
        </div>
    );
}
