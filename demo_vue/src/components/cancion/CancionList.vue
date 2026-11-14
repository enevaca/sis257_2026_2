<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import http from '@/plugins/axios'
import { Button, Dialog, InputGroup, InputGroupAddon, InputText, Paginator } from 'primevue'
import type { PageState } from 'primevue/paginator'
import type { Cancion } from '@/models/cancion'
import VideoModal from '../VideoModal.vue'

const ENDPOINT = 'canciones'
const canciones = ref<Cancion[]>([])
const busqueda = ref<string>('')
const cancionDelete = ref<Cancion | null>(null)
const mostrarConfirmDialog = ref<boolean>(false)
const videoAbierto = ref<boolean>(false)
const videoUrl = ref<string>('')
const emit = defineEmits(['edit'])

// Estados de paginación
const paginaActual = ref<number>(1)
const limite = ref<number>(10)
const totalRegistros = ref<number>(0)

async function obtenerLista() {
  const response = await http.get(ENDPOINT, {
    params: {
      page: paginaActual.value,
      limit: limite.value,
      search: busqueda.value.trim() || undefined,
    },
  })
  canciones.value = response.data.data
  totalRegistros.value = response.data.total
}

// Evento cuando el usuario cambia de página o de cantidad por página
function onPageChange(event: PageState) {
  paginaActual.value = event.page + 1 // PrimeVue empieza en índice 0
  limite.value = event.rows
  obtenerLista()
}

// Debounce manual para no saturar el backend mientras escribe
let searchTimeout: ReturnType<typeof setTimeout>
watch(busqueda, () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    paginaActual.value = 1 // Reiniciar a la página 1 al buscar
    obtenerLista()
  }, 400)
})

function emitirEdicion(cancion: Cancion) {
  emit('edit', cancion)
}

function mostrarEliminarConfirm(cancion: Cancion) {
  cancionDelete.value = cancion
  mostrarConfirmDialog.value = true
}

async function eliminar() {
  await http.delete(`${ENDPOINT}/${cancionDelete.value?.id}`)
  if (canciones.value.length === 1 && paginaActual.value > 1) {
    paginaActual.value--
  }
  await obtenerLista()
  mostrarConfirmDialog.value = false
}

function abrirVideo(url: string) {
  videoUrl.value = url
  videoAbierto.value = true
}

onMounted(() => {
  obtenerLista()
})
defineExpose({ obtenerLista })
</script>

<template>
  <div>
    <InputGroup class="mb-3">
      <InputGroupAddon><i class="pi pi-search"></i></InputGroupAddon>
      <InputText
        v-model="busqueda"
        type="text"
        placeholder="Buscar por titulo, artista, album o género"
      />
    </InputGroup>

    <table>
      <thead>
        <tr>
          <th>Nro.</th>
          <th>Nombre</th>
          <th>Fotografía</th>
          <th>Artista</th>
          <th>Album</th>
          <th>Género</th>
          <th>Duración</th>
          <th>Tags</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(cancion, index) in canciones" :key="cancion.id">
          <!-- Numeración continua según la página -->
          <td>{{ (paginaActual - 1) * limite + index + 1 }}</td>
          <td>{{ cancion.nombre }}</td>
          <td><img :src="cancion.album.artista.fotografia" alt="foto" width="90" height="90" /></td>
          <td>{{ cancion.album.artista.nombre }}</td>
          <td>{{ cancion.album.nombre }}</td>
          <td>{{ cancion.genero.descripcion }}</td>
          <td>{{ cancion.duracion }}</td>
          <td>{{ cancion.tags }}</td>
          <td class="acciones">
            <Button
              icon="pi pi-youtube"
              aria-label="Enlace"
              text
              as="a"
              @click.prevent="abrirVideo(cancion.url)"
            />
            <Button icon="pi pi-pencil" aria-label="Editar" text @click="emitirEdicion(cancion)" />
            <Button
              icon="pi pi-trash"
              aria-label="Eliminar"
              text
              @click="mostrarEliminarConfirm(cancion)"
            />
          </td>
        </tr>
        <tr v-if="canciones.length === 0">
          <td colspan="9">No se encontraron resultados</td>
        </tr>
      </tbody>
    </table>

    <!-- Componente Paginador de PrimeVue -->
    <Paginator
      :rows="limite"
      :totalRecords="totalRegistros"
      :rowsPerPageOptions="[2, 10, 20, 50]"
      :first="(paginaActual - 1) * limite"
      @page="onPageChange"
      class="mt-3"
    />

    <VideoModal v-model="videoAbierto" :url="videoUrl" titulo="Power HTML Template" />
    <Dialog
      v-model:visible="mostrarConfirmDialog"
      header="Confirmar Eliminación"
      :style="{ width: '25rem' }"
    >
      <p>¿Estás seguro de que deseas eliminar este registro?</p>
      <div class="flex justify-end gap-2">
        <Button
          type="button"
          label="Cancelar"
          severity="secondary"
          @click="mostrarConfirmDialog = false"
        />
        <Button type="button" label="Eliminar" @click="eliminar" />
      </div>
    </Dialog>
  </div>
</template>

<style scoped>
.acciones > button,
.acciones a {
  width: 20px;
  margin-inline: 2px;
}
</style>
