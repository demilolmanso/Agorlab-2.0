importScripts("https://www.gstatic.com/firebasejs/13.4.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyDXgpRC8FMYX158hL4o-HKbl-rtw2Iu9qg",
  authDomain: "nanamision.firebaseapp.com",
  projectId: "nanamision",
  storageBucket: "nanamision.firebasestorage.app",
  messagingSenderId: "394696699075",
  appId: "1:394696699075:web:4fb9aa69d3d5fcab57c676"
});
firebase.messaging(); // muestra los avisos con la web cerrada
