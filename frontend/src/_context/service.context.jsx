import React, { createContext, useEffect, useMemo, useState, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import useService from "../_hooks/service.hooks.js";
import Services from "../_services/index.js";
import actions from "../_actions/index.js";
import helpers from "../_helpers/index.js";
import { useTranslation } from "react-i18next";
import io from 'socket.io-client';

export const ServiceContext = createContext();

export const ServiceContextProvider = (props) => {
  const session = useSelector((state) => state?.session);
  const dispatch = useDispatch();
  const history = useNavigate();
  const location = useLocation();
  const [services, setServices] = useState(null);
  const { user: userAction } = actions;
  const [socket, setSocket] = useState(null)
  const [title, setTitle] = useState(null)
  const { i18n } = useTranslation();
  const [lang1, setlg1] = useState(i18n.options.lng || "en");

  useEffect(() => {
    i18n.changeLanguage(lang1);
    if (lang1 === "ko") {
      setTitle(process.env.REACT_APP_NAME_KO)
    } else {
      setTitle(process.env.REACT_APP_NAME_EN)
    }
  }, [i18n, lang1])

  useEffect(() => {
    if (session) {
      let newService = new Services(
        {
          token: session?.user?.accessToken || "",
          baseURL: process.env.REACT_APP_BACK_URL + "/api",
          timeout: 50000,
          lang: lang1
        },
        () => dispatch(userAction.logout())
      );
      setServices(newService);

      // const newSocket = io(`${process.env.REACT_APP_BACK_URL}`, {
      //   extraHeaders: {
      //     authorization: session?.user?.accessToken
      //   },
      // });

      // newSocket.on('connect', () => {
      //   console.log('Socket.IO connected');
      //   setSocket(newSocket);
      // });

      // newSocket.on('disconnect', (reason) => {
      //   // newSocket.reconnect()
      //   console.log('Socket.IO disconnected:', reason);
      //   setSocket(null);
      // });
    }

    return () => {
      if (socket?.connected) {
        socket.disconnect()
      }
    }
  }, [session, dispatch, userAction]);

  const changeLanguageHandler = useCallback((lng) => {
    localStorage.setItem(`${process.env.REACT_APP_NAME}_lang`, lng);
    setlg1(lng);
    if (lng === "ko") {
      setTitle(process.env.REACT_APP_NAME_KO);
    } else {
      setTitle(process.env.REACT_APP_NAME_EN);
    }
  }, []);

  const ServiceContextValue = useMemo(() => ({
    services: services,
    session: session,
    location: location,
    history: history,
    actions: actions,
    helpers: helpers,
    useService: useService,
    appName: process.env.REACT_APP_NAME,
    changelanguage: changeLanguageHandler,
    socket,
    lang: lang1,
    title: title
  }), [services, session, location, history, socket, lang1, title]);

  // if (!socket)
  //   return <CircularProgress color="primary" />

  return (
    <ServiceContext.Provider value={ServiceContextValue} >
      {props.children}
    </ServiceContext.Provider>
  )
}
