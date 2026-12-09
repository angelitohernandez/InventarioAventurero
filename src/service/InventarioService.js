import { Router } from "express"; //para crear un conjunto de servicios

const InventarioRouter = Router();

//lista que simula ser la base de datos
const inventario = [
    {
        id: 1,
        nombre: "Poción de vida",
        tipo: "CONSUMIBLE",
        cantidad: 5,
        valor: 50
    },
    {
        id: 2,
        nombre: "Espada de hierro",
        tipo: "ARMA",
        cantidad: 1,
        valor: 250
    },
    {
        id: 3,
        nombre: "Escudo de madera",
        tipo: "ARMADURA",
        cantidad: 1,
        valor: 100
    }
];

//contador para generar los ids de los nuevos objetos
//solo avanza, nunca baja, asi un id eliminado no se vuelve a usar
let siguienteId = 4

const TIPOS_VALIDOS = ["ARMA", "ARMADURA", "CONSUMIBLE"]

//funcion para validar que el id de la url sea un numero entero positivo
const idValido = (id) => /^[1-9]\d*$/.test(id)


//1.- registrar un objeto en el inventario
InventarioRouter.post("/", (req, res) => {
    //informacion que viene en el body
    const { nombre, tipo, cantidad, valor } = req.body ?? {}

    if (typeof nombre !== "string" || nombre.trim() === "") {
        return res.status(400).json({ message: "el nombre es obligatorio y debe ser un texto que no este vacio" })
    }
    if (!TIPOS_VALIDOS.includes(tipo)) {
        return res.status(400).json({ message: "el tipo debe ser ARMA, ARMADURA o CONSUMIBLE" })
    }
    if (typeof cantidad !== "number" || !Number.isInteger(cantidad) || cantidad <= 0) {
        return res.status(400).json({ message: "la cantidad debe ser un numero entero mayor a cero" })
    }
    if (typeof valor !== "number" || !Number.isFinite(valor) || valor < 0) {
        return res.status(400).json({ message: "el valor debe ser un numero que no sea negativo" })
    }

    const nuevoObjeto = {
        id: siguienteId++, //se asigna el id y despues se incrementa el contador
        nombre: nombre.trim(),
        tipo: tipo,
        cantidad: cantidad,
        valor: valor
    }

    inventario.push(nuevoObjeto)

    res.status(201).json(nuevoObjeto)
});

//2.- consultar todos los objetos
InventarioRouter.get("/", (req, res) => {
    res.status(200).json(inventario)
});

//3.- usar un objeto (resta una unidad)
InventarioRouter.patch("/:id/usar", (req, res) => {
    //infomacion que viene en la ruta
    const id = req.params.id

    if (!idValido(id)) {
        return res.status(400).json({ message: "el id debe ser un numero entero positivo" })
    }

    const objeto = inventario.find(objeto => objeto.id === parseInt(id));

    if (!objeto) {
        return res.status(404).json({ message: "Objeto no encontrado" })
    }

    //no permitir usar objetos con cantidad igual a cero
    if (objeto.cantidad <= 0) {
        return res.status(400).json({ message: "No se puede usar un objeto con cantidad cero" })
    }

    //restar una unidad
    objeto.cantidad--

    //si la cantidad llega a cero se elimina del inventario
    if (objeto.cantidad === 0) {
        const posicion = inventario.findIndex(o => o.id === objeto.id)
        inventario.splice(posicion, 1)
        return res.status(200).json({ message: "Se uso el ultimo " + objeto.nombre + ", el objeto fue eliminado del inventario", objeto: objeto })
    }

    res.status(200).json({ message: "Se uso " + objeto.nombre, objeto: objeto })
})

//para ocupar en otros archivos
export default InventarioRouter;
