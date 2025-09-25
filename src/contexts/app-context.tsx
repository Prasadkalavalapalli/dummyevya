import React, {
  createContext,
  useContext,
  useEffect,
  useId,
  useState,
} from 'react';
import {getValue} from '../helpers/common-functions';
import {ID, onBoard} from '../constants/dimensions';

interface AppContextType {
  contextState: {
    isAuthenticated: boolean;
    onBoarded: boolean;
    userId: string | undefined;
    vehicles: any;
    userdetails: any;
  };
  setContextState: React.Dispatch<React.SetStateAction<any>>;
  onboard: () => Promise<void>;
  login: (user: string) => Promise<void>;
  logout: () => void;
  saveUserAndVehicles: (vehicles: any, userdetails: any ) => void;
  contextLoaded: boolean;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({children}: any) => {
  const [contextState, setContextState] = useState({
    isAuthenticated: false,
    onBoarded: false,
    userId: '',
    vehicles: [],
    userdetails: {},
  });
  const [contextLoaded, setContextLoaded] = useState(false);

  useEffect(() => {
    checkUserAndOnboarded();
  }, []);

  const checkUserAndOnboarded = async () => {
    const [userid, on] = await Promise.all([getValue(ID), getValue(onBoard)]);

    console.log('User ID:', userid);
    console.log('OnBoarded:', on);

    setContextState(prev => ({
      ...prev,
      isAuthenticated: !!userid,
      onBoarded: !!on,
      userId: userid ? userid : '',
    }));
    setContextLoaded(true);
  };

  const saveUserAndVehicles = (vehicles: any, userdetails: any) => {
  setContextState(prev => ({
    ...prev,
    vehicles,
    userdetails,
  }));
};

  const onboard = async () => {
    setContextState({...contextState, onBoarded: true});
  };

  const login = async (user: string) => {
    setContextState({...contextState, isAuthenticated: true, userId: user});
  };

  const logout = async () => {
  setContextState({
    ...contextState,
    isAuthenticated: false,
    userId: '',
    vehicles: [],
    userdetails: {},
  });

};

  return (
    <AppContext.Provider
      value={{
        contextState,
        setContextState,
        login,
        logout,
        onboard,
        saveUserAndVehicles,
        contextLoaded,
      }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
