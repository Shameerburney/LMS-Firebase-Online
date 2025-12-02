import {
    collection,
    doc,
    addDoc,
    setDoc,
    getDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    query,
    where,
    writeBatch
} from 'firebase/firestore';
import { db } from './firebase';

// Generic CRUD operations using Firestore
export const dbService = {
    // Initialize DB is handled by firebase.js, keeping for compatibility
    async initDB() {
        return db;
    },

    async add(collectionName, data) {
        try {
            const colRef = collection(db, collectionName);
            let docRef;

            if (data.id) {
                // If ID is provided, use it
                docRef = doc(db, collectionName, data.id);
                await setDoc(docRef, data);
            } else {
                // Otherwise auto-generate ID
                docRef = await addDoc(colRef, data);
                // Update the doc with its own ID if needed by app logic
                await updateDoc(docRef, { id: docRef.id });
                data.id = docRef.id;
            }

            return data.id;
        } catch (error) {
            console.error(`[dbService] Error adding to ${collectionName}:`, error);
            throw error;
        }
    },

    async get(collectionName, id) {
        try {
            const docRef = doc(db, collectionName, id);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                return { id: docSnap.id, ...docSnap.data() };
            } else {
                return null;
            }
        } catch (error) {
            console.error(`[dbService] Error getting from ${collectionName}:`, error);
            throw error;
        }
    },

    async getAll(collectionName) {
        try {
            const colRef = collection(db, collectionName);
            const querySnapshot = await getDocs(colRef);
            return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            console.error(`[dbService] Error getting all from ${collectionName}:`, error);
            throw error;
        }
    },

    async getAllByIndex(collectionName, field, value) {
        try {
            const colRef = collection(db, collectionName);
            const q = query(colRef, where(field, '==', value));
            const querySnapshot = await getDocs(q);
            return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            console.error(`[dbService] Error querying ${collectionName}:`, error);
            throw error;
        }
    },

    async update(collectionName, data) {
        if (!data.id) throw new Error('Document ID is required for update');
        try {
            const docRef = doc(db, collectionName, data.id);
            await setDoc(docRef, data, { merge: true });
            return data.id;
        } catch (error) {
            console.error(`[dbService] Error updating ${collectionName}:`, error);
            throw error;
        }
    },

    async updatePartial(collectionName, id, updates) {
        try {
            const docRef = doc(db, collectionName, id);
            await updateDoc(docRef, updates);
            return id;
        } catch (error) {
            console.error(`[dbService] Error partial update ${collectionName}:`, error);
            throw error;
        }
    },

    async delete(collectionName, id) {
        try {
            const docRef = doc(db, collectionName, id);
            await deleteDoc(docRef);
            return true;
        } catch (error) {
            console.error(`[dbService] Error deleting from ${collectionName}:`, error);
            throw error;
        }
    },

    async clear(collectionName) {
        try {
            // Firestore doesn't support deleting collections directly from client
            // We have to delete documents one by one (batching is better)
            const colRef = collection(db, collectionName);
            const snapshot = await getDocs(colRef);

            const batch = writeBatch(db);
            snapshot.docs.forEach((doc) => {
                batch.delete(doc.ref);
            });

            await batch.commit();
            return true;
        } catch (error) {
            console.error(`[dbService] Error clearing ${collectionName}:`, error);
            throw error;
        }
    },
};

export const initDB = dbService.initDB;

export default dbService;
