const _cfg = {
  apiKey: "AIzaSyA5FcfZEKWw6O23hMRZLV6tdRoo_1U7nIA",
  authDomain: "my-new-vip-toolkit.firebaseapp.com",
  projectId: "my-new-vip-toolkit",
  storageBucket: "my-new-vip-toolkit.firebasestorage.app",
  messagingSenderId: "597439517422",
  appId: "1:597439517422:web:b6b105ac48984d949d19ff"
};

firebase.initializeApp(_cfg);

const auth = firebase.auth();
const db = firebase.firestore();