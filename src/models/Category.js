const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Category = sequelize.define('Category', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING(80),
    allowNull: false,
    validate: { notEmpty: true }
  }
}, {
  tableName: 'categories',
  timestamps: false,
  indexes: [{ unique: true, fields: ['nombre'], name: 'categories_nombre_unique' }]
});

module.exports = Category;
