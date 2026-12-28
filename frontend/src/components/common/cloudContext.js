import { createContext, useContext } from 'react';

export const CloudContext = createContext({ start: () => {}, prepare: () => {}, notifyReady: () => {} });

export const useCloudTransition = () => useContext(CloudContext);
