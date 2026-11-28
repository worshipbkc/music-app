(() => {
  const config = window.SELAH_CONFIG;
  if (!window.firebase || !config?.firebase) {
    console.warn('Firebase is unavailable; continuing with the saved or sample library.');
    return;
  }

  if (!firebase.apps.length) firebase.initializeApp(config.firebase);

  const auth = firebase.auth();
  const db = firebase.firestore();
  db.enablePersistence({ synchronizeTabs: true }).catch((error) => {
    console.warn('Firestore offline persistence is unavailable:', error);
  });

  window.SELAH_FIREBASE = {
    auth,
    db,
    async signInWithGoogle() {
      const provider = new firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      return auth.signInWithPopup(provider);
    },
  };
  window.SELAH_DATA = {
    async loadCollection(name) {
      const snapshot = await db.collection(name).get();
      return snapshot.docs.map((document) => ({ ...document.data(), id: document.id }));
    },

    async saveAlbum(id, data) {
      const reference = id ? db.collection('albums').doc(id) : db.collection('albums').doc();
      await reference.set(
        { ...data, updatedAt: firebase.firestore.FieldValue.serverTimestamp() },
        { merge: true },
      );
      return reference.id;
    },

    async saveSong(id, data) {
      const reference = id ? db.collection('songs').doc(id) : db.collection('songs').doc();
      await reference.set(
        { ...data, updatedAt: firebase.firestore.FieldValue.serverTimestamp() },
        { merge: true },
      );
      return reference.id;
    },

    async deleteSong(id) {
      await db.collection('songs').doc(id).delete();
    },

    async deleteAlbum(id) {
      const songs = await db.collection('songs').where('album', '==', id).limit(1).get();
      if (!songs.empty) throw new Error('Remove or reassign this album’s songs before deleting it.');
      await db.collection('albums').doc(id).delete();
    },

    async uploadCover(file) {
      const form = new FormData();
      form.append('file', file);
      form.append('upload_preset', config.unsignedPreset);

      const response = await fetch(config.cloudinaryUploadUrl, { method: 'POST', body: form });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error?.message || `Cloudinary upload failed (${response.status}).`);
      }
      if (!result.secure_url) throw new Error('Cloudinary returned no secure image URL.');
      return result.secure_url;
    },
  };
})();
