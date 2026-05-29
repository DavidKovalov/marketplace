import {
  createContext,
  useState
} from "react";

export const CarsContext =
createContext();

export default function CarsProvider({ children }) {

  const [cars, setCars] = useState([]);

  const setAllCars = (data) => {
    setCars(data);
  };

  return (
    <CarsContext.Provider
      value={{
        cars,
        setCars,
        setAllCars
      }}
    >
      {children}
    </CarsContext.Provider>
  );
}