import { createContext, useEffect } from "react";
import { useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export const AppContext = createContext();

const AppContextProvider = (props) => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  const navigate = useNavigate();
  console.log(backendUrl);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [credit, setCredit] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  //BACKEND
  const loadCreditData = async () => {
    try {
      // console.log(backendUrl);
      const { data } = await axios.get(backendUrl + "/api/user/credits", {
        headers: { token },
      });
      console.log(data);
      if (data.success) {
        setCredit(data.credits);
        console.log(data.credits);
        setUser(data.user);
      }
    } catch (err) {
      console.log(err);
      toast.error(err.message);
    }
  };

  const generateImage = async (prompt) => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/image/generate-image",
        { prompt },
        { headers: { token } }
      );
      if (data.success) {
        loadCreditData();
        return data.resultImage;
      } else {
        toast.error(data.message);
        loadCreditData();
        if (data.creditBalance === 0) {
          navigate("/buy");
        }
      }
    } catch (err) {
      toast.error(err.message);
    }
  };
  useEffect(() => {
    if (token) {
      loadCreditData();
    }
  }, [token]);

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setUser(null);
  };
  //This value will be passed in the contextProvider
  const value = {
    logout,
    loadCreditData,
    user,
    backendUrl,
    setUser,
    showLogin,
    setShowLogin,
    token,
    setToken,
    credit,
    setCredit,
    generateImage,
  };
  return (
    //that means the value hold the value and it is passed to all the child present inside the AppContextProvider
    //It allows AppContextProvider to act as a wrapper that provides shared state (user and setUser) to all its child components.
    <AppContext.Provider value={value}>{props.children}</AppContext.Provider>
  );
};

export default AppContextProvider;
