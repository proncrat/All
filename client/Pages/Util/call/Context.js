import { createContext, useContext } from 'react'

// 1. Create the Context
export const NthParentContext = createContext(null)

// Custom hook for easier consumption by the child
export const useNthParent = () => useContext(NthParentContext)

/**
 * State + controls of the current call, provided by CallingStuffs (Util/Calls.tsx)
 * @typedef {{
 *   inCall: boolean,
 *   otherID: string,
 *   otherName: string,
 *   connectionStatus: string,
 *   otherLeft: boolean,
 *   camOn: boolean,
 *   screenOn: boolean,
 *   toggleCam: () => void,
 *   toggleScreen: () => void,
 *   localCam: MediaStream | null,
 *   localScreen: MediaStream | null,
 *   remoteCam: MediaStream | null,
 *   remoteScreen: MediaStream | null,
 *   micOn: boolean,
 *   soundOn: boolean,
 *   toggleMute: () => void,
 *   toggleDeafen: () => void,
 *   hangUp: () => void,
 * }} ActiveCall
 */

/** @type {import('react').Context<ActiveCall | null>} */
export const ActiveCallContext = createContext(null)

export const useActiveCall = () => useContext(ActiveCallContext)
