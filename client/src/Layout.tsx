import { useState } from "react";
import { Routes, Route, NavLink, Navigate, useLocation } from "react-router";
import { TransportationList } from "./TransportationList";
import { Transportation } from "./Transportation";
import { VehicleTypeList } from "./VehicleTypeList";
import { VehicleType } from "./VehicleType";
import { MaterialList } from "./MaterialList";
import { Material } from "./Material";
import { ShipmentList } from "./ShipmentList";
import { Shipment } from "./Shipment";

interface MenuItem {
  id: string;
  label: string;
  path: string;
}

const menuItems: MenuItem[] = [
  { id: "transportation", label: "Transportations", path: "/transportation" },
  { id: "vehicle-type", label: "Vehicle Types", path: "/vehicle-type" },
  { id: "material", label: "Materials", path: "/material" },
  { id: "shipment", label: "Shipments", path: "/shipment" },
];

const Layout: React.FC = () => {
  const [isSidebarOpen] = useState<boolean>(true);
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes("/new")) {
      const base = path.replace("/new", "");
      const item = menuItems.find((m) => m.path === base);
      return item ? `Add ${item.label}` : "";
    }
    if (path.includes("/edit")) {
      const base = path.replace(/\/edit\/\d+$/, "");
      const item = menuItems.find((m) => m.path === base);
      return item ? `Edit ${item.label}` : "";
    }
    const item = menuItems.find((m) => m.path === path);
    return item?.label || "";
  };

  return (
    <div className="flex w-screen h-screen overflow-hidden">
      <aside
        className={`bg-[#1e293b] text-white transition-all duration-300 ease-in-out flex flex-col ${
          isSidebarOpen ? "w-64" : "w-20"
        }`}
      >
        <div className="p-6 border-b border-gray-700">
          <h2 className="text-2xl font-bold text-white">
            {isSidebarOpen ? "Shipment Management" : "MA"}
          </h2>
        </div>

        <nav className="flex-1 py-6 overflow-y-auto">
          {menuItems.map((item) => (
            <NavLink
              key={item.id}
              to={item.path}
              className={({ isActive }) =>
                `w-full px-6 py-4 flex items-center gap-4 text-left transition-all duration-200 ${
                  isActive
                    ? "bg-[#334155] text-white font-medium"
                    : "text-gray-300 hover:bg-[#334155] hover:text-white"
                }`
              }
            >
              {isSidebarOpen && <span className="text-base">{item.label}</span>}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white px-6 py-4 flex items-center gap-5">
          <h3 className="text-2xl font-semibold text-gray-800">
            {getPageTitle()}
          </h3>
        </header>

        <main className="flex-1 p-8 overflow-y-auto bg-gray-50">
          <Routes>
            <Route
              path="/"
              element={<Navigate to="/transportation" replace />}
            />
            <Route path="/transportation" element={<TransportationList />} />
            <Route path="/transportation/new" element={<Transportation />} />
            <Route
              path="/transportation/edit/:id"
              element={<Transportation />}
            />
            <Route path="/vehicle-type" element={<VehicleTypeList />} />
            <Route path="/vehicle-type/new" element={<VehicleType />} />
            <Route path="/vehicle-type/edit/:id" element={<VehicleType />} />
            <Route path="/material" element={<MaterialList />} />
            <Route path="/material/new" element={<Material />} />
            <Route path="/material/edit/:id" element={<Material />} />
            <Route path="/shipment" element={<ShipmentList />} />
            <Route path="/shipment/new" element={<Shipment />} />
            <Route path="/shipment/edit/:id" element={<Shipment />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default Layout;
