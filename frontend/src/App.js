import "./App.css";
import AppFooter from "./Components/AppFooter/AppFooter";
import AppHeader from "./Components/AppHeader/AppHeader";
import PageContent from "./Components/PageContent/PageContent";
import SideMenu from "./Components/SideMenu/SideMenu";
import { useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";

function App() {
  const location = useLocation(); // Access current location
  const isHomePage =
    location.pathname === "/" ||
    location.pathname === "/login" ||
    location.pathname === "/register" ||
    location.pathname === "/register-user-home" ||
    location.pathname === "/my-requests" ||
    location.pathname === "/user-profile" ||
    location.pathname === "/clientServiceForm";

  return (
    <div className="App">
      {!isHomePage && <AppHeader />} {/* Show header if not on the home page */}
      <div className="MainContent">
        {!isHomePage && <SideMenu className="SideMenu" />}{" "}
        {/* Show side menu if not on the home page */}
        <PageContent className="PageContent" />
      </div>
      {!isHomePage && <AppFooter />}
      {/* Add ToastContainer here */}
      <ToastContainer position="top-center" />
    </div>
  );
}

export default App;
