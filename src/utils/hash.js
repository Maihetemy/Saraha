import bcrypt from 'bcrypt';

export const hashAnyData = async (data) => {
    const saltRounds = 10;
    return await bcrypt.hash(String(data), saltRounds);
};
export const compareHashedData = async (plainData, hashedData) => {
    return await bcrypt.compare(String(plainData), hashedData);
};
