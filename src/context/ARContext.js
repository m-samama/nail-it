import React, {createContext, useState, useRef} from 'react';

export const ARContext = createContext();

export const ARProvider = ({children}) => {
  const [isOnARScreen, setIsOnARScreen] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const pauseCallbackRef = useRef(null);
  const resumeCallbackRef = useRef(null);

  const requestPause = () => {
    if (pauseCallbackRef.current) pauseCallbackRef.current();
  };

  const requestResume = () => {
    if (resumeCallbackRef.current) resumeCallbackRef.current();
  };

  return (
    <ARContext.Provider
      value={{
        isOnARScreen,
        setIsOnARScreen,
        isPaused,
        setIsPaused,
        requestPause,
        requestResume,
        pauseCallbackRef,
        resumeCallbackRef,
      }}>
      {children}
    </ARContext.Provider>
  );
};
