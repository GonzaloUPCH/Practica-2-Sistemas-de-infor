const SUPABASE_URL = "https://uczfwdiqhithaesnvohb.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_0iKT4ea36V-EaKNYv2Nngw_VH5dQTl4";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const form = document.getElementById("formMascota");
const mensaje = document.getElementById("mensaje");
const especieSelect = document.getElementById("especie");
const razaSelect = document.getElementById("raza");
const tipoAtencionSelect = document.getElementById("tipo_atencion");
const condicionMedicaSelect = document.getElementById("condicion_medica");

const regexSoloLetras = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/;
const regexDni = /^\d{8}$/;
const regexCelular = /^\d{9}$/;
const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mostrarMensaje(texto, tipo) {
  mensaje.textContent = texto;
  mensaje.className = `mensaje ${tipo}`;
}

function textoValidoSoloLetras(texto) {
  return regexSoloLetras.test(texto.trim());
}

async function cargarCatalogo(nombreTabla, selectElemento, textoDefault) {
  const { data, error } = await supabaseClient
    .from(nombreTabla)
    .select("id, nombre")
    .eq("activo", true)
    .order("id", { ascending: true });

  if (error) {
    console.error(`Error al cargar ${nombreTabla}:`, error);
    selectElemento.innerHTML = `<option value="">No se pudo cargar</option>`;
    return;
  }

  selectElemento.innerHTML = `<option value="">${textoDefault}</option>`;
  data.forEach(item => {
    selectElemento.innerHTML += `<option value="${item.id}">${item.nombre}</option>`;
  });
}

function validarFormulario(datos) {
  if (
    !datos.nombre_mascota ||
    !datos.nombre_dueno ||
    !datos.apellido_dueno ||
    !datos.dni_dueno ||
    !datos.celular ||
    !datos.correo ||
    !datos.especie_id ||
    !datos.raza_id ||
    !datos.tipo_atencion_id ||
    !datos.condicion_medica_id
  ) {
    mostrarMensaje("Mascota registrada incorrectamente", "error");
    return false;
  }

  if (!textoValidoSoloLetras(datos.nombre_mascota)) {
    mostrarMensaje("Mascota registrada incorrectamente", "error");
    return false;
  }

  if (!textoValidoSoloLetras(datos.nombre_dueno)) {
    mostrarMensaje("Mascota registrada incorrectamente", "error");
    return false;
  }

  if (!textoValidoSoloLetras(datos.apellido_dueno)) {
    mostrarMensaje("Mascota registrada incorrectamente", "error");
    return false;
  }

  if (!regexDni.test(datos.dni_dueno)) {
    mostrarMensaje("Mascota registrada incorrectamente", "error");
    return false;
  }

  if (!regexCelular.test(datos.celular)) {
    mostrarMensaje("Mascota registrada incorrectamente", "error");
    return false;
  }

  if (!regexCorreo.test(datos.correo)) {
    mostrarMensaje("Mascota registrada incorrectamente", "error");
    return false;
  }

  if (datos.edad !== null && datos.edad < 0) {
    mostrarMensaje("Mascota registrada incorrectamente", "error");
    return false;
  }

  if (datos.peso !== null && datos.peso <= 0) {
    mostrarMensaje("Mascota registrada incorrectamente", "error");
    return false;
  }

  return true;
}

async function registrarMascota(datos) {
  const { error } = await supabaseClient
    .from("mascotas")
    .insert([datos]);

  return error;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const datos = {
    nombre_mascota: document.getElementById("nombre_mascota").value.trim(),
    edad: document.getElementById("edad").value === "" ? null : parseInt(document.getElementById("edad").value),
    peso: document.getElementById("peso").value === "" ? null : parseFloat(document.getElementById("peso").value),
    nombre_dueno: document.getElementById("nombre_dueno").value.trim(),
    apellido_dueno: document.getElementById("apellido_dueno").value.trim(),
    dni_dueno: document.getElementById("dni_dueno").value.trim(),
    celular: document.getElementById("celular").value.trim(),
    correo: document.getElementById("correo").value.trim(),
    especie_id: parseInt(especieSelect.value) || null,
    raza_id: parseInt(razaSelect.value) || null,
    tipo_atencion_id: parseInt(tipoAtencionSelect.value) || null,
    condicion_medica_id: parseInt(condicionMedicaSelect.value) || null,
    observaciones: document.getElementById("observaciones").value.trim()
  };

  if (!validarFormulario(datos)) {
    return;
  }

  const error = await registrarMascota(datos);

  if (error) {
    console.error("Error al registrar mascota:", error);
    mostrarMensaje("Mascota registrada incorrectamente", "error");
  } else {
    mostrarMensaje("Mascota registrada correctamente", "exito");
    form.reset();
  }
});

async function iniciarAplicacion() {
  await cargarCatalogo("especies", especieSelect, "Seleccione una especie");
  await cargarCatalogo("razas", razaSelect, "Seleccione una raza");
  await cargarCatalogo("tipos_atencion", tipoAtencionSelect, "Seleccione un tipo de atención");
  await cargarCatalogo("condiciones_medicas", condicionMedicaSelect, "Seleccione una condición médica");
}

iniciarAplicacion();