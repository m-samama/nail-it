import React, {createContext, useState, useRef} from 'react';

export const ARContext = createContext();

export const ARProvider = ({children}) => {
  const [isOnARScreen, setIsOnARScreen] = useState(false);
  const cameraRef = useRef(null); // 🔥 Add this bad boy

  return (
    <ARContext.Provider value={{isOnARScreen, setIsOnARScreen, cameraRef}}>
      {children}
    </ARContext.Provider>
  );
};
