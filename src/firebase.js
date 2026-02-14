import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCB5MAAopJN2sEl0MiQ5fkZxRUXTcYi2LM",
  authDomain: "whois-d5a55.firebaseapp.com",
  databaseURL: "https://whois-d5a55-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "whois-d5a55",
  storageBucket: "whois-d5a55.firebasestorage.app",
  messagingSenderId: "885545801824",
  appId: "1:885545801824:web:d396128ac237adad660b05"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);