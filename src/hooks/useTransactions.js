import { useCallback, useEffect, useState } from "react";
import {
  addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, updateDoc
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "../firebase/firebase";
import { starterTransactions } from "../data/demo";

const DEMO_KEY = "fintrackr-demo-transactions";

function readDemoTransactions() {
  try {
    const saved = localStorage.getItem(DEMO_KEY);
    return saved ? JSON.parse(saved) : starterTransactions;
  } catch {
    return starterTransactions;
  }
}

export function useTransactions(user) {
  const [transactions, setTransactions] = useState(readDemoTransactions);
  const [loading, setLoading] = useState(Boolean(user && isFirebaseConfigured));
  const demoMode = !user || !isFirebaseConfigured;

  useEffect(() => {
    if (!user || !isFirebaseConfigured) {
      setTransactions(readDemoTransactions());
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    const transactionsRef = collection(db, "users", user.uid, "transactions");
    const q = query(transactionsRef, orderBy("date", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTransactions(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
      setLoading(false);
    }, () => setLoading(false));
    return unsubscribe;
  }, [user]);

  useEffect(() => {
    if (demoMode) localStorage.setItem(DEMO_KEY, JSON.stringify(transactions));
  }, [transactions, demoMode]);

  const addTransaction = useCallback(async (values) => {
    if (user && isFirebaseConfigured) {
      await addDoc(collection(db, "users", user.uid, "transactions"), values);
    } else {
      setTransactions((current) => [{ ...values, id: crypto.randomUUID() }, ...current]);
    }
  }, [user]);

  const editTransaction = useCallback(async (id, values) => {
    if (user && isFirebaseConfigured) {
      await updateDoc(doc(db, "users", user.uid, "transactions", id), values);
    } else {
      setTransactions((current) => current.map((item) => item.id === id ? { ...item, ...values } : item));
    }
  }, [user]);

  const removeTransaction = useCallback(async (id) => {
    if (user && isFirebaseConfigured) {
      await deleteDoc(doc(db, "users", user.uid, "transactions", id));
    } else {
      setTransactions((current) => current.filter((item) => item.id !== id));
    }
  }, [user]);

  const importTransactions = useCallback(async (items) => {
    if (user && isFirebaseConfigured) {
      await Promise.all(items.map((item) =>
        addDoc(collection(db, "users", user.uid, "transactions"), item)
      ));
    } else {
      setTransactions((current) => [
        ...items.map((item) => ({ ...item, id: crypto.randomUUID() })),
        ...current
      ]);
    }
  }, [user]);

  return { transactions, loading, addTransaction, editTransaction, removeTransaction, importTransactions, demoMode };
}