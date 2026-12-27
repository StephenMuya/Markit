import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import CommandHeader from "./CommandHeader";
import PropertyDossierDrawer from "./PropertyDossierDrawer";

export default function DashboardLayout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [selectedBorough, setSelectedBorough] = useState("");
  const [activeFilters, setActiveFilters] = useState({});
  const [inspectedProperty, setInspectedProperty] = useState(null);
  const [isNewDealModalOpen, setIsNewDealModalOpen] = useState(false);
  const navigate = useNavigate();

  const handleBoroughSelect = (code) => {
    setSelectedBorough(code);
    navigate("/dashboard/explorer");
  };

  const handleApplyPreset = (filters) => {
    setActiveFilters(filters);
    navigate("/dashboard/explorer");
  };

  const handleSelectProperty = (property) => {
    setInspectedProperty(property);
  };

  return (
    <div className="flex min-h-screen bg-[#040816] font-sans antialiased text-white selection:bg-sky-400 selection:text-zinc-950">
      {/* Collapsible Institutional Sidebar */}
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
      />

      {/* Main App Workspace */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Command Bar */}
        <CommandHeader
          selectedBorough={selectedBorough}
          onBoroughSelect={handleBoroughSelect}
          onSelectProperty={handleSelectProperty}
          onOpenNewDealModal={() => {
            navigate("/dashboard/pipeline");
            setIsNewDealModalOpen(true);
          }}
        />

        {/* Dynamic Route Content */}
        <main className="flex-1 overflow-y-auto px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Outlet
              key={`${selectedBorough}-${JSON.stringify(activeFilters)}`}
              context={{
                selectedBorough,
                setSelectedBorough: handleBoroughSelect,
                activeFilters,
                setActiveFilters: handleApplyPreset,
                onSelectProperty: handleSelectProperty,
                isNewDealModalOpen,
                onCloseNewDealModal: () => setIsNewDealModalOpen(false),
              }}
            />
          </div>
        </main>
      </div>

      {/* Slide-Over Property Dossier Drawer */}
      <PropertyDossierDrawer
        property={inspectedProperty}
        onClose={() => setInspectedProperty(null)}
      />
    </div>
  );
}
