const BASE_URL = "http://localhost:3000";

async function manejarRespuesta(response) {
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  return {
    ok: response.ok,
    status: response.status,
    data,
  };
}

export async function obtenerRegistros(coleccion) {
  const response = await fetch(`${BASE_URL}/${coleccion}`);
  return manejarRespuesta(response);
}

export async function consultarPorId(coleccion, id) {
  const response = await fetch(`${BASE_URL}/${coleccion}/${id}`);
  return manejarRespuesta(response);
}

export async function crearRegistro(coleccion, datos) {
  const response = await fetch(`${BASE_URL}/${coleccion}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
  return manejarRespuesta(response);
}

export async function actualizarRegistro(coleccion, id, datos) {
  const response = await fetch(`${BASE_URL}/${coleccion}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
  return manejarRespuesta(response);
}

export async function eliminarRegistro(coleccion, id) {
  const response = await fetch(`${BASE_URL}/${coleccion}/${id}`, {
    method: "DELETE",
  });
  return manejarRespuesta(response);
}