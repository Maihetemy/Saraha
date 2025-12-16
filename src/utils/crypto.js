import CryptoJS from 'crypto-js';

export const encryption = (text) => {
    return CryptoJS.AES.encrypt(text, process.env.CRYPTO_KEY).toString();
}

export const decryption = (cipherText) => {
    return CryptoJS.AES.decrypt(cipherText, process.env.CRYPTO_KEY).toString(CryptoJS.enc.Utf8);
}
export const compare = (plainPassword, encryptedPassword) => {
    const decryptedPassword = decryption(encryptedPassword);
    return plainPassword === decryptedPassword;
}