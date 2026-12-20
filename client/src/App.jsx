import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Footer from "./components/Footer";
import Header from "./components/Header";
import { NotFound } from "./components/Status";
import Account from "./pages/Account";
import Feed from "./pages/Feed";
import Liked from "./pages/Liked";
import Memory from "./pages/Memory";
import { EditMemory, NewMemory } from "./pages/MemoryForm";
import Person from "./pages/Person";
import { useSession } from "./session";

/* Pages for members. Others log in first, and then come back. */
const Private = ({ children }) => {
  const { user } = useSession();
  const { pathname } = useLocation();
  return user ? (
    children
  ) : (
    <Navigate to="/login" state={{ from: pathname }} replace />
  );
};

const App = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Header />
      <main className="page">
        <Routes>
          <Route path="/" element={<Feed />} />
          <Route path="/posts" element={<Navigate to="/" replace />} />
          <Route path="/posts/search" element={<Navigate to="/" replace />} />
          <Route path="/posts/:id" element={<Memory />} />
          <Route
            path="/posts/new"
            element={
              <Private>
                <NewMemory />
              </Private>
            }
          />
          <Route
            path="/posts/:id/edit"
            element={
              <Private>
                <EditMemory />
              </Private>
            }
          />
          <Route path="/people/:id" element={<Person />} />
          <Route
            path="/liked"
            element={
              <Private>
                <Liked />
              </Private>
            }
          />
          <Route path="/login" element={<Account key="login" />} />
          <Route path="/register" element={<Account key="new" isNew />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
};

export default App;
