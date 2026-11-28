import { createContext, useContext, useState, useMemo } from 'react';
const UserContext = createContext();

export function UserProvider({ children }) {
  const [filter, setFilter] = useState(null); // You can initialize it with your user data

  const ServicevarContextValue = useMemo(() => ({
    filter: filter,
    setFilter: setFilter
  }), [filter,setFilter]);

  return (
    <UserContext.Provider value={ServicevarContextValue}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}