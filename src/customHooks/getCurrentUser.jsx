import axios from "axios";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setAuthChecked, setUserData } from "../Redux/userSlice";

let API_URL = import.meta.env.VITE_API_URL;

const GetCurrentUser = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const result = await axios.get(
          `${API_URL}/api/user/current`,
          {
            withCredentials: true,
          }
        );

        dispatch(setUserData(result.data.user));

      } catch (error) {
        // 401 just means "not logged in"; the routes send the user to /login
        if (error.response?.status !== 401) {
          console.error("Error fetching current user:", error);
        }
      } finally {
        dispatch(setAuthChecked(true));
      }
    };

    fetchCurrentUser();
  }, []);

  return null;
};

export default GetCurrentUser;