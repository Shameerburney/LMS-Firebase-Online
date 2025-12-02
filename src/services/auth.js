import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    updateProfile as updateFirebaseProfile,
    updatePassword
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { ROLES } from '../utils/constants';

export const authService = {
    async register(email, password, name, role = ROLES.STUDENT) {
        try {
            // 1. Create user in Firebase Auth
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const firebaseUser = userCredential.user;

            // 2. Update display name in Auth
            await updateFirebaseProfile(firebaseUser, {
                displayName: name
            });

            // 3. Create user profile in Firestore
            const userProfile = {
                id: firebaseUser.uid,
                email,
                role,
                profile: {
                    name,
                    avatar: null,
                    bio: '',
                    joinedDate: Date.now(),
                },
                gamification: {
                    xp: 0,
                    level: 1,
                    badges: [],
                    streak: 0,
                },
                preferences: {
                    theme: 'light',
                    notifications: true,
                    language: 'en',
                },
                createdAt: Date.now(),
                updatedAt: Date.now(),
                suspended: false
            };

            await setDoc(doc(db, 'users', firebaseUser.uid), userProfile);

            // 4. Save to local storage for app compatibility
            this.setCurrentUser(userProfile);

            return userProfile;
        } catch (error) {
            console.error('[authService] Registration error:', error);
            throw this._handleAuthError(error);
        }
    },

    async login(email, password) {
        try {
            // 1. Sign in with Firebase Auth
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const firebaseUser = userCredential.user;

            // 2. Get user profile from Firestore
            const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));

            if (!userDoc.exists()) {
                throw new Error('User profile not found');
            }

            const userProfile = userDoc.data();

            // 3. Check suspension
            if (userProfile.suspended) {
                await signOut(auth);
                throw new Error('Your account has been suspended. Please contact the administrator.');
            }

            // 4. Save to local storage
            this.setCurrentUser(userProfile);

            return userProfile;
        } catch (error) {
            console.error('[authService] Login error:', error);
            throw this._handleAuthError(error);
        }
    },

    async getCurrentUser() {
        // Keep using localStorage for synchronous-like access in components
        // But verify with Firebase Auth state if needed
        const userJson = localStorage.getItem('currentUser');
        return userJson ? JSON.parse(userJson) : null;
    },

    async setCurrentUser(user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
    },

    async logout() {
        try {
            await signOut(auth);
            localStorage.removeItem('currentUser');
        } catch (error) {
            console.error('[authService] Logout error:', error);
        }
    },

    async updateProfile(userId, updates) {
        try {
            const userRef = doc(db, 'users', userId);

            // Get current user data to merge
            const userDoc = await getDoc(userRef);
            if (!userDoc.exists()) throw new Error('User not found');

            const currentUser = userDoc.data();

            const updatedProfile = {
                ...currentUser.profile,
                ...updates
            };

            await updateDoc(userRef, {
                profile: updatedProfile,
                updatedAt: Date.now()
            });

            // Update local storage
            const updatedUser = { ...currentUser, profile: updatedProfile };
            this.setCurrentUser(updatedUser);

            return updatedUser;
        } catch (error) {
            throw this._handleAuthError(error);
        }
    },

    async changePassword(userId, oldPassword, newPassword) {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('No user logged in');

            // Re-authenticate might be required here for security
            // For now, we'll try to update directly
            await updatePassword(user, newPassword);
            return true;
        } catch (error) {
            throw this._handleAuthError(error);
        }
    },

    _handleAuthError(error) {
        let message = error.message;
        if (error.code === 'auth/email-already-in-use') {
            message = 'Email is already registered';
        } else if (error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
            message = 'Invalid email or password';
        } else if (error.code === 'auth/weak-password') {
            message = 'Password should be at least 6 characters';
        }
        return new Error(message);
    }
};

export default authService;
