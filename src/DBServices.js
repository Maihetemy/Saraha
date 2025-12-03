

export const findOne = async (model, filter = {}, populate = []) => {
    return await model.findOne(filter).populate(populate);
}
export const findById = async (model, id, populate = []) => {
    return await model.findById(id).populate(populate);
}
export const find = async (model, filter = {}, populate = []) => {
    return await model.find(filter).populate(populate);
}
export const create = async (model, data = {}) => {
    return await model.create(data);
}
export const findOneAndUpdate = async (model, filter = {}, data = {}, options = { new: true }) => {
    return await model.findOneAndUpdate(filter, data, options);
}
export const findByIdAndUpdate = async (model, id, data = {}, options = { new: true }) => {
    return await model.findByIdAndUpdate(id, data, options);
}
export const findOneAndDelete = async (model, filter = {}) => {
    return await model.findOneAndDelete(filter);
}
export const findByIdAndDelete = async (model, id) => {
    return await model.findByIdAndDelete(id);
}
