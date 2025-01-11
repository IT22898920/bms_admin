import "./App.css";
import AppFooter from "./Components/AppFooter/AppFooter";
import AppHeader from "./Components/AppHeader/AppHeader";
import PageContent from "./Components/PageContent/PageContent";
import SideMenu from "./Components/SideMenu/SideMenu";
import { useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";

function App() {
  const location = useLocation(); // Access current location
  const noHeaderAndMenuRoutes = [
    "/",
    "/login",
    "/register",
    "/register-user-home",
    "/notificationsClient",
    "/my-requests",
    "/user-profile",
    "/clientServiceForm",
  ];

  // Check if the current route matches a path that should not display header and menu
  const isNoHeaderAndMenu =
    noHeaderAndMenuRoutes.includes(location.pathname) ||
    location.pathname.startsWith("/correction-form/"); // Match dynamic path

  return (
    <div className="App">
      {!isNoHeaderAndMenu && <AppHeader />}{" "}
      {/* Show header only for allowed routes */}
      <div className="MainContent">
        {!isNoHeaderAndMenu && <SideMenu className="SideMenu" />}{" "}
        {/* Show side menu only for allowed routes */}
        <PageContent className="PageContent" />
      </div>
      {!isNoHeaderAndMenu && <AppFooter />}{" "}
      {/* Show footer only for allowed routes */}
      <ToastContainer position="top-center" />
    </div>
  );
}

export default App;
