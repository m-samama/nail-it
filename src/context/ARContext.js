// context/ARContext.js
import React, {createContext, useState} from 'react';

export const ARContext = createContext();

export const ARProvider = ({children}) => {
  const [isOnARScreen, setIsOnARScreen] = useState(false);
  return (
    <ARContext.Provider value={{isOnARScreen, setIsOnARScreen}}>
      {children}
    </ARContext.Provider>
  );
};
