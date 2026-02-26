<script type="module">
  // Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  const firebaseConfig = {
    apiKey: "AIzaSyC6D0iqyWfq_IaYtY_sBTr_BbucDCAOGOc",
    authDomain: "audittrackv1.firebaseapp.com",
    projectId: "audittrackv1",
    storageBucket: "audittrackv1.firebasestorage.app",
    messagingSenderId: "15702293382",
    appId: "1:15702293382:web:69819c56f8c1f07b794a07"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
</script>
  
import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc, deleteDoc, onSnapshot, query } from "firebase/firestore";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, User } from "firebase/auth";
import { Company } from "../types";

// ------------------------------------------------------------------
// FIREBASE AYARLARI
// ------------------------------------------------------------------
const firebaseConfig = {
  apiKey: "AIzaSyDdBR7I5xBRwrfzXSvNBBWDJIRq624jLXU",
  authDomain: "audittrack-824bc.firebaseapp.com",
  projectId: "audittrack-824bc",
  storageBucket: "audittrack-824bc.firebasestorage.app",
  messagingSenderId: "59731772079",
  appId: "1:59731772079:web:1c15600e5b65f31da34a5a"
};

// Uygulamayı başlat
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Auth Exportları
export { auth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged };
export type { User };

const COLLECTION_NAME = "companies";

// --- Date Helper ---
const parseDates = (company: Company): Company => {
    const toDate = (val: any) => {
        if (!val) return undefined;
        if (val && typeof val === 'object' && 'seconds' in val) return new Date(val.seconds * 1000);
        const d = new Date(val);
        return isNaN(d.getTime()) ? undefined : d;
    };

    return {
        ...company,
        auditOpeningDate: toDate(company.auditOpeningDate) || new Date(),
        deadlineDate: toDate(company.deadlineDate),
        auditClosingDate: toDate(company.auditClosingDate),
        lastUpdated: toDate(company.lastUpdated) || new Date(),
    };
};

// --- Subscribe ---
export const subscribeToCompanies = (onUpdate: (companies: Company[]) => void) => {
    const q = query(collection(db, COLLECTION_NAME));
    return onSnapshot(q, (snapshot) => {
        const companies = snapshot.docs.map(doc => parseDates(doc.data() as Company));
        companies.sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());
        onUpdate(companies);
    }, (err) => {
        console.error("Firebase okuma hatası:", err);
    });
};

// --- Save ---
export const saveCompanyToFirebase = async (company: Company) => {
    try {
        // Tarihleri Firestore'un anlayacağı formata çevirmek gerekebilir ama JS SDK genelde Date objesini Timestamp'e çevirir.
        await setDoc(doc(db, COLLECTION_NAME, company.id), company);
    } catch (e: any) {
        console.error("Firebase kayıt hatası:", e);
        throw e;
    }
};

// --- Delete ---
export const deleteCompanyFromFirebase = async (companyId: string) => {
    try {
        await deleteDoc(doc(db, COLLECTION_NAME, companyId));
    } catch (e) {
        console.error("Silme hatası:", e);
        throw e;
    }
};
