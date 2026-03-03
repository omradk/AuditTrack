import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc, deleteDoc, onSnapshot, query } from "firebase/firestore";
import { getAuth, signInAnonymously, signOut, onAuthStateChanged, User, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { Company } from "../types";

// ------------------------------------------------------------------
// FIREBASE AYARLARI
// ------------------------------------------------------------------
const firebaseConfig = {
  apiKey: "AIzaSyC6D0iqyWfq_IaYtY_sBTr_BbucDCAOGOc",
  authDomain: "audittrackv1.firebaseapp.com",
  projectId: "audittrackv1",
  storageBucket: "audittrackv1.firebasestorage.app",
  messagingSenderId: "15702293382",
  appId: "1:15702293382:web:69819c56f8c1f07b794a07"
};

// Uygulamayı başlat
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Auth Exportları
export { auth, signInAnonymously, signOut, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword };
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
        sampleDate: toDate(company.sampleDate),
        reportDate: toDate(company.reportDate),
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

// --- Clean Data (Remove undefined for Firebase) ---
const cleanData = (obj: any): any => {
    if (obj === undefined) return undefined;
    if (obj === null) return null;
    if (obj instanceof Date) return obj;
    if (Array.isArray(obj)) return obj.map(cleanData).filter(v => v !== undefined);
    if (typeof obj === 'object') {
        const newObj: any = {};
        Object.keys(obj).forEach(key => {
            const val = cleanData(obj[key]);
            if (val !== undefined) {
                newObj[key] = val;
            }
        });
        return newObj;
    }
    return obj;
};

// --- Save ---
export const saveCompanyToFirebase = async (company: Company) => {
    try {
        const cleaned = cleanData(company);
        await setDoc(doc(db, COLLECTION_NAME, company.id), cleaned);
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