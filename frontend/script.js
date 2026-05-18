const API_URL = "http://127.0.0.1:8000"; //Hacemos refreencia a la direccion de la api para luego usarla

const btnCargar = document.getElementById("btnCargar"); // se busca el boton a traves de la id, document hace referencia al html
const tablaProductos = document.getElementById("tablaProductos"); // Lo mismo
btnCargar.addEventListener("click", cargarProductos); /* Escucha cuando se le da click al boton
                                                        y carga o ejecuta la funcion cargarProductos*/
const bodaFormulario = document.getElementById("bodaFormulario");
const respuestaBoda = document.getElementById("respuestaBoda");
bodaFormulario.addEventListener("submit", enviarBoda);

const formularioBuscar = document.getElementById("buscProdNombre");
const inputNombreProducto = document.getElementById("nombreProducto");
const prodEncontrado = document.getElementById("prodEncontrado");
formularioBuscar.addEventListener("submit", buscarProducto);

const eliminarFormulario = document.getElementById("eliminarFormulario");
const inputIdProducto = document.getElementById("inputIdProd");
const prodEliminado = document.getElementById("prodEliminado");
eliminarFormulario.addEventListener("submit", eliminarProd);

async function eliminarProd(evento) {
    //Evita que la pagina se recargue para manejar con fetch
    evento.preventDefault();
    // declaramos el id que nos pide la consulta
    const id_producto = Number(inputIdProducto.value); //Parseamos a numerico el valor .value devuelve el valor

    // Inicia el cuerpo de funcion
    try {
        //Lama a la api con fetch, especifica el metodo, sino por default entienede que es "GET"
        const respuesta = await fetch(`${API_URL}/eliminar_prod/${id_producto}`, //await, espera la consulta
            { method: "DELETE" }
        );
        //Transforma la respuesta a json, archivo usable en js
        const dato = await respuesta.json();
        if (!respuesta.ok) { //si la respuesta de la api es negativa tira error y salta directo al catch
            throw new Error("Error al encontrar producto");
        }
        //aca creamos una variable temporal donde guardamos el objeto que nos manda la api
        const producto = dato.producto_Eliminado; //hace referencia a la salida de la api

        prodEliminado.innerHTML = ""; //vaciamos la tabla porsiacaso

        const fila = document.createElement("tr"); //creamos la fila donde insteraremos la respuesta

        fila.innerHTML = `
            <td>${producto.id}</td>
            <td>${producto.nombre}</td>  
            <td>${producto.precio}</td>
            <td>${producto.cantidad}</td>
        `;//Como solo se ejecuta una vez, osea no hay que recorrer una lista, pues no usamos for each

        prodEliminado.appendChild(fila); //y lo agregamos a la lista
    } catch (error) {
        console.error(error);
        alert("No se pudo eliminar producto")
    }
}

//Formulario para subir los productos
const agregarProducto = document.getElementById("agregarProducto");
//aca recibimos los imputs y los guardamos en estas cosntantes
const nombreProd = document.getElementById("nombreProd");
const precioProd = document.getElementById("precioProd");
const cantidadProd = document.getElementById("cantidadProd");
//esta es la respuesta que enviaremos al html
const respuestaJS = document.getElementById("respuestaJS");
agregarProducto.addEventListener("submit", addProduct); //Escucha al boton y activa la funcion

async function addProduct(evento) { //inicia la funcion
    evento.preventDefault(); // evita que el formulario recargue la pagina
    const nuevoProducto = { //Este es el prod que enviaremos, lo iniciamos como objeto js (dic en python)
        nombre: nombreProd.value,
        precio: Number(precioProd.value),
        cantidad: Number(cantidadProd.value) //Basicamente esto es lo que enviamos al backemd
    }; // Recibimos del front y lo enviamos al backend

    try {//Inicia el proceso
        const respuesta = await fetch(`${API_URL}/crear_prod`, //Comunicamos con la api y la funcion
            {
                method: "POST", headers: { //tenemos que dejarle en claro el metodo que enviamos
                    "Content-Type": "application/json"  //tambien el tipo de contenido que enviamos
                }, body: JSON.stringify(nuevoProducto) //Este seria el cuerpo que recibe el backend
            });                                     /*stringify convierte el obj en JSON para qe el back
                                                    lo lea */


        const datos = await respuesta.json(); //Convertimos la respuesta en un obj javascript
        const producto = datos["producto registrado"]; /*esta variable guarda los datos enviados de la api
                                                        entre llaves hace referencia a la respuesta en el 
                                                        return de la funcion*/

        //.textContent, envia texto a respuestaJS para imprimirlo en el html. Hacemos referencia con producto                                                   
        respuestaJS.textContent = `Producto agregado: ${producto.nombre}, Precio: ${producto.precio}, Cantidad: ${producto.cantidad}`;
        //Esto diria que deberia estar arriba cuando hacemos el llamado a la api    
        if (!respuesta.ok) {
            throw new Error("No se pudo agregar");
        }

        agregarProducto.reset();


    } catch (error) {
        console.error(error);
        respuestaJS.textContent = "Error: no se pudo agregar el producto";
    }
}

/*
async function buscarProducto(evento){
    evento.preventDefault();
    const nombre = inputNombreProducto.value;

    try{
        const respuesta = await fetch(`${API_URL}/buscar_prod?nombre=${encodeURIComponent(nombre)}`);

        if(!respuesta.ok) {
            throw new Error("Error al Buscar productos")
        }
        const datos = await respuesta.json();

        cargarProductos.innerHTML = "";

        datos.resultado.forEach(producto => {
            const fila = document.createElement("tr");

            fila.innerHTML = `
            <td>${producto.id}</td>
            <td>${producto.nombre}</td>
            <td>${producto.precio}</td>
            <td>${producto.cantidad}</td>         
            `;
            prodEncontrado.appendChild(fila)
        });


    } catch (error){
        console.error(error);
        alert("No se pudo encontrar el producto");
    }
}
    */

async function buscarProducto(evento) {
    evento.preventDefault();

    const nombre = inputNombreProducto.value;

    try {
        const respuesta = await fetch(`${API_URL}/buscar_prod?nombre=${encodeURIComponent(nombre)}`);

        if (!respuesta.ok) {
            throw new Error("Error al buscar productos");
        }

        const datos = await respuesta.json();

        prodEncontrado.innerHTML = "";

        datos.resultado.forEach(producto => {
            const fila = document.createElement("tr");

            fila.innerHTML = `
                <td>${producto.id}</td>
                <td>${producto.nombre}</td>
                <td>${producto.precio}</td>
                <td>${producto.cantidad}</td>
            `;

            prodEncontrado.appendChild(fila);
        });

    } catch (error) {
        console.error(error);
        alert("No se pudo encontrar el producto");
    }
}


async function cargarProductos() { // Funcion para cargar los proc
    try { // Try and cathc, manejar errores, intenta esto y si falla manejalo de esta forma
        const respuesta = await fetch(`${API_URL}/listar_prod`); /*Aca se comunica con la api atravez de fetch
                                                                , await dice "Espera hasta qe la api responda" */

        if (!respuesta.ok) { //Respues.ok "respuesta de la api bien, pero si le agregas el !, se vuelve negacion"
            throw new Error("Error al cargar los productos");
        }

        const datos = await respuesta.json(); //Convertimos los datos a JSON para que js los peuda trabajar

        tablaProductos.innerHTML = ""; //InnerHtml limpia la tabla antes de llenarla

        datos.productos.forEach(producto => { // Por cada producto
            const fila = document.createElement("tr"); // Crea la variable de la fila y hace referencia a la columna

            fila.innerHTML = `
                <td>${producto.id}</td>
                <td>${producto.nombre}</td>
                <td>${producto.precio}</td>
                <td>${producto.cantidad}</td>
            `;

            tablaProductos.appendChild(fila);
        });

    } catch (error) {
        console.error(error);
        alert("No se pudieron cargar los productos");
    }
}

async function enviarBoda(evento) {
    evento.preventDefault();
    const esposo = document.getElementById("nombreEsposo").value;
    const esposa = document.getElementById("nombreEsposa").value;
    const amor = document.getElementById("amor").checked;

    const datosBoda = {
        esposo: esposo,
        esposa: esposa,
        amor: amor
    };

    try {
        const respuesta = await fetch(`${API_URL}/boda`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datosBoda)
        });
        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error("Error al enviar la boda");
        }

        respuestaBoda.textContent = datos.Mensaje || datos.mensaje;
        console.log(datos);
    } catch (error) {
        console.error(error);
        respuestaBoda.textContent = "No se pudo registrar la boda"
    }

}

const actuFormulario = document.getElementById("actuFormulario");
const inputIdProdActua = document.getElementById("prodIDActu"); //id Prod Buscar
const nombreProdActu = document.getElementById("nombreProdActu"); //Producto Actualizado
const precioProdActu = document.getElementById("precioProdActu");
const cantidadProdActu = document.getElementById("cantidadProdActu");
const respProdActu = document.getElementById("productoActualizadoMS");
actuFormulario.addEventListener("submit", actuProd);

async function actuProd(evento) {
    evento.preventDefault();
    const idProdActu = Number(inputIdProdActua.value);
    const datosActu = {
        nombre: nombreProdActu.value,
        cantidad: Number(cantidadProdActu.value),
        precio: Number(precioProdActu.value)
    }

    try{
        const respuesta = await fetch(`${API_URL}/actualizar_prod/${idProdActu}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datosActu)
        } );

        if (!respuesta.ok){
            throw new Error("Error al encontrar Producto");
        }

        respProdActu.textContent = "Producto ACTUALIZADO correctamente" 
    }catch(error){
        console.error(error);
        respProdActu.textContent = "Producto NO ACTUALIZADO correctamente";
    }
}
