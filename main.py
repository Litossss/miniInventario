from fastapi import FastAPI, Query, Path, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Annotated
app = FastAPI() 

inv_productos = [
    {
        "id": 1,
        "nombre": "jabonFab",
        "precio": 12.0,
        "cantidad": 100
    },
    {
        "id": 2,
        "nombre":"detergenteRoma",
        "precio":25.5,
        "cantidad":80
    },
    {
        "id": 3,
        "nombre": "arrozIntegral",
        "precio": 18.9,
        "cantidad": 50
    },
    {
        "id": 4,
        "nombre": "aceiteVegetal",
        "precio": 45.0,
        "cantidad": 30
    },
    {
        "id": 5,
        "nombre": "lecheEntera",
        "precio": 22.5,
        "cantidad": 120
    }
]
app.add_middleware(
    CORSMiddleware, allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class matrimonio(BaseModel):
    esposo:str = Field(min_length=2, description="Esposo a casar")
    esposa:str = Field(min_length=2, description="Esposo a casar")
    amor:bool = Field(description="Se aman o no")

class Productos(BaseModel):
    nombre:str = Field(min_length=2, description= "Nombre producto")
    precio:float = Field(gt= 0, default=0, description= "Nombre producto")
    cantidad:int = Field(ge=0 , description= "Nombre producto")

#Crear o añadir productos al inventario
@app.post("/crear_prod")
def agregar_prod(prod:Productos):
    nueva_id = max([producto["id"] for producto in inv_productos], default=0) + 1
    
    nuevo_prod = {
        "id" : nueva_id,
        "nombre" : prod.nombre,
        "precio" : prod.precio,
        "cantidad" : prod.cantidad
    }
    inv_productos.append(nuevo_prod)
    return {
        "mensaje": "Producto registrado con exito",
        "producto registrado": nuevo_prod
    }
    

#Listar Productos del Inventario
@app.get("/listar_prod")
def lista_prod():
    return{
        "productos": inv_productos
    }

#Buscar producto
@app.get("/buscar_prod")
def buscar_nombre(
    nombre: Annotated[str | None, Query(min_length=2, max_length=20)] = None
    ):
    resultados = []

    for producto in inv_productos:
        if nombre is None or nombre.lower() in producto["nombre"].lower():
            resultados.append(producto)
    return {
        "filtro": nombre
        ,"resultado": resultados
    }

#Buscar producto pero por ID
@app.get("/buscar_prod/{id_producto}")
def buscar_id(id_producto: Annotated[int, Path(gt=0, description="Id producto")]):
    for producto in inv_productos:
        if producto["id"] == id_producto:           
            return {
                        "mensaje": "producto encontrado",
                        "producto": producto
                    }
    raise HTTPException(status_code= 404, detail="id de producto no encontrado")   

@app.post("/boda")
def reg_boda(boda:matrimonio):
    if boda.amor == True:
        return {
            "amor": boda.amor,
            "Mensaje": f"{boda.esposo} ama a {boda.esposa} se van a casar"
        }
    else:
        return{
            "mensaje": "se casan igualmente"
        }


#Eliminar Productos

@app.delete("/eliminar_prod/{id_producto}")
def eliminar_prod(id_producto: Annotated[int, Path(gt=0)]):
    i = 0
    for producto in inv_productos:      
        if producto["id"] == id_producto:
            producto_eliminado = inv_productos.pop(i)
            return {
                "mensaje": "Producto eliminado con exito",
                "producto_Eliminado": producto_eliminado
            } 
        i= i+1
    raise HTTPException(status_code=404, detail="Prod no Encontrado")

#Actualizar Producto
@app.put("/actualizar_prod/{id_producto}")
def actu_prod(id_producto: Annotated[int, Path(gt=0, description="Id Prod")],
              prod_actu: Productos):
    for producto in inv_productos:
        if producto["id"] == id_producto:
            producto["nombre"] = prod_actu.nombre
            producto["precio"] = prod_actu.precio
            producto["cantidad"] = prod_actu.cantidad
            return {
                "mensaje": "Producto Acutalizado con exito",
                "prod_Nuevo": prod_actu
            }
    raise HTTPException(status_code=404, detail="Producto no encontrado")