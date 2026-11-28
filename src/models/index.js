const Role = require('./Role');
const User = require('./User');
const Category = require('./Category');
const Product = require('./Product');

// Un rol tiene muchos usuarios; cada usuario tiene un rol (columna RoleId)
Role.hasMany(User);
User.belongsTo(Role);

// Una categoría tiene muchos productos; cada producto tiene una categoría (columna CategoryId)
Category.hasMany(Product);
Product.belongsTo(Category);

module.exports = { Role, User, Category, Product };
