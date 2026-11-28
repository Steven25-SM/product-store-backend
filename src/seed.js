
const bcrypt = require('bcryptjs');
const { Role, User, Category, Product } = require('./models');

// Categorías iniciales y reglas para clasificar productos
const CATEGORIAS = ['Computo', 'Monitores', 'Perifericos', 'Audio', 'Wearables'];

const REGLAS = [
  { palabra: 'laptop', categoria: 'Computo' },
  { palabra: 'monitor', categoria: 'Monitores' },
  { palabra: 'mouse', categoria: 'Perifericos' },
  { palabra: 'smartwatch', categoria: 'Wearables' },
  { palabra: 'mi band', categoria: 'Wearables' },
  { palabra: 'teclado', categoria: 'Perifericos' },
  { palabra: 'audifonos', categoria: 'Audio' },
  { palabra: 'audífonos', categoria: 'Audio' }
];

const normalizar = (texto) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const imagenPorProducto = (nombre) => {
  const n = normalizar(nombre);

  if (n.includes('ideapad 3') || n.includes('lenovo'))
    return 'https://www.lenovo-online.co.za/cdn/shop/files/82H802SUSA_1.jpg?v=1732889448&width=1250';

  if (n.includes('m280') || n.includes('logitech'))
    return 'https://www.staples.ca/cdn/shop/files/4c2069336da8226600a27fcd6e206051050121c3_square3123977_1_1000x.jpg?v=1769308115';

  if (n.includes('mi band 8 pro') || n.includes('smartwatch xiaomi'))
    return 'https://images-na.ssl-images-amazon.com/images/I/71iBrsQzbqL.jpg';

  if (n.includes('kumara') || n.includes('k552'))
    return 'https://vivadigital.com.co/img/products/Teclado_Mecnico_KUMARA_K552_Redragon_Black/Teclado_Mecnico_KUMARA_K552_Redragon_Black16504021321.jpg';

  if (n.includes('wh-ch510') || n.includes('sony'))
    return 'https://media.ldlc.com/r1600/ld/products/00/05/48/82/LD0005488235_2.jpg';

  if (n.includes('zeus') || n.includes('redragon'))
    return 'https://static.wixstatic.com/media/71a6c2_fe6d12e49de440cc83e64a4dcaba4871~mv2.png';

  return null;
};

const runSeed = async () => {
  // 1) Crear roles
  for (const nombre of ['CUSTOMER', 'ADMIN']) {
    await Role.findOrCreate({ where: { nombre } });
  }

  // 2) Crear o actualizar usuario ADMIN
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  console.log('ADMIN_EMAIL configurado:', !!adminEmail);
  console.log('ADMIN_PASSWORD configurado:', !!adminPassword);
  console.log('ADMIN_PASSWORD longitud:', adminPassword?.length);

  if (!adminEmail || !adminPassword) {
    console.warn('ADVERTENCIA: No se configuraron las credenciales ADMIN en Render.');
  } else {
    const adminRole = await Role.findOne({
      where: { nombre: 'ADMIN' }
    });

    const existe = await User.findOne({
      where: { email: adminEmail }
    });

    if (!existe) {
      await User.create({
        nombre: 'Administrador',
        email: adminEmail,
        password: await bcrypt.hash(adminPassword, 10),
        RoleId: adminRole.id
      });

      console.log('Usuario ADMIN creado:', adminEmail);
    } else {
      const passwordCorrecta = await bcrypt.compare(
        adminPassword,
        existe.password
      );

      await existe.update({
        ...(passwordCorrecta
          ? {}
          : { password: await bcrypt.hash(adminPassword, 10) }),
        RoleId: adminRole.id
      });

      console.log(
        passwordCorrecta
          ? 'ADMIN verificado correctamente'
          : 'Contraseña ADMIN actualizada'
      );
    }
  }

  // 3) Crear categorías
  for (const nombre of CATEGORIAS) {
    await Category.findOrCreate({ where: { nombre } });
  }

  // 4) Asignar categorías e imágenes a productos
  const products = await Product.findAll();

  for (const product of products) {
    const cambios = {};

    if (!product.CategoryId) {
      const nombreNormalizado = normalizar(product.nombre);

      const regla = REGLAS.find((r) =>
        nombreNormalizado.includes(normalizar(r.palabra))
      );

      if (regla) {
        const categoria = await Category.findOne({
          where: { nombre: regla.categoria }
        });

        if (categoria) {
          cambios.CategoryId = categoria.id;
        }
      }
    }

    const imagenCatalogo = imagenPorProducto(product.nombre);

    const imagenEsDemo =
      !product.ImageUrl ||
      /picsum\.photos|placehold|placeholder|vatanbilgisayar/i.test(product.ImageUrl);

    if (imagenCatalogo && imagenEsDemo) {
      cambios.ImageUrl = imagenCatalogo;
    }

    if (Object.keys(cambios).length) {
      await product.update(cambios);
    }
  }

  console.log('Seed ejecutado correctamente');
};

module.exports = runSeed;
